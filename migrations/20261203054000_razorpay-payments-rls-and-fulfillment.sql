-- Razorpay Test/Live Payments RLS & Escrow Fulfillment

-- 1. Enable RLS on payments.razorpay_orders for client-scoped order creation/reading
ALTER TABLE payments.razorpay_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_insert_own_razorpay_orders" ON payments.razorpay_orders;
CREATE POLICY "users_insert_own_razorpay_orders"
ON payments.razorpay_orders
FOR INSERT
TO authenticated
WITH CHECK (
  subject_type = 'user'
  AND subject_id = (SELECT auth.uid())::text
);

DROP POLICY IF EXISTS "users_select_own_razorpay_orders" ON payments.razorpay_orders;
CREATE POLICY "users_select_own_razorpay_orders"
ON payments.razorpay_orders
FOR SELECT
TO authenticated
USING (
  subject_type = 'user'
  AND subject_id = (SELECT auth.uid())::text
);

-- 2. Track Razorpay order & payment IDs cleanly on public.payments
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS environment TEXT DEFAULT 'test';

CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_unique_razorpay_payment_id
  ON public.payments(razorpay_payment_id)
  WHERE razorpay_payment_id <> '';

-- 3. Secure RPC called after insforge.payments.razorpay.verifyOrder() validates signature
CREATE OR REPLACE FUNCTION public.record_verified_razorpay_payment(
  p_contract_id UUID,
  p_order_id TEXT,
  p_payment_id TEXT,
  p_environment TEXT DEFAULT 'test'
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, payments, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_contract public.contracts%ROWTYPE;
  v_order payments.razorpay_orders%ROWTYPE;
  v_existing public.payments%ROWTYPE;
  v_fee_pct NUMERIC := 5;
  v_fee NUMERIC(12, 2);
  v_net NUMERIC(12, 2);
  v_inserted public.payments%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_contract
  FROM public.contracts
  WHERE id = p_contract_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;

  IF v_contract.client_id <> v_uid AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only the contract client can fund escrow';
  END IF;

  SELECT * INTO v_order
  FROM payments.razorpay_orders
  WHERE order_id = p_order_id
    AND verified_payment_id = p_payment_id
    AND subject_type = 'user'
    AND subject_id = v_contract.client_id::text
  ORDER BY created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Verified Razorpay order not found for this payment';
  END IF;

  SELECT * INTO v_existing
  FROM public.payments
  WHERE razorpay_payment_id = p_payment_id
  LIMIT 1;

  IF FOUND THEN
    UPDATE public.contracts
    SET payment_status = 'Funded'
    WHERE id = p_contract_id
      AND payment_status = 'Unfunded';
    RETURN v_existing;
  END IF;

  SELECT COALESCE(NULLIF(value, '')::NUMERIC, 5)
  INTO v_fee_pct
  FROM public.platform_settings
  WHERE key = 'platform_fee_percent'
  LIMIT 1;

  v_fee := ROUND(v_contract.agreed_budget * (COALESCE(v_fee_pct, 5) / 100.0), 2);
  v_net := GREATEST(v_contract.agreed_budget - v_fee, 0);

  INSERT INTO public.payments (
    contract_id,
    client_id,
    freelancer_id,
    amount,
    platform_fee,
    freelancer_amount,
    payment_method,
    status,
    reference_id,
    razorpay_order_id,
    razorpay_payment_id,
    environment
  )
  VALUES (
    v_contract.id,
    v_contract.client_id,
    v_contract.freelancer_id,
    v_contract.agreed_budget,
    v_fee,
    v_net,
    'razorpay_' || COALESCE(NULLIF(p_environment, ''), 'test'),
    'Paid',
    p_payment_id,
    p_order_id,
    p_payment_id,
    COALESCE(NULLIF(p_environment, ''), 'test')
  )
  ON CONFLICT (razorpay_payment_id) WHERE razorpay_payment_id <> '' DO NOTHING
  RETURNING * INTO v_inserted;

  IF v_inserted.id IS NULL THEN
    SELECT * INTO v_inserted
    FROM public.payments
    WHERE razorpay_payment_id = p_payment_id
    LIMIT 1;
  END IF;

  UPDATE public.contracts
  SET payment_status = 'Funded'
  WHERE id = p_contract_id
    AND payment_status = 'Unfunded';

  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (
    v_contract.freelancer_id,
    'payment_funded',
    'Escrow funded via Razorpay',
    'Client funded escrow ($' || v_contract.agreed_budget || ') for "' || v_contract.title || '".',
    '/freelancer/contracts/' || v_contract.id::text
  );

  RETURN v_inserted;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.record_verified_razorpay_payment(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_verified_razorpay_payment(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- 4. Durable webhook fulfillment trigger on payments.webhook_events
CREATE OR REPLACE FUNCTION public.fulfill_razorpay_contract_escrow()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, payments, pg_temp
AS $$
DECLARE
  v_contract_id TEXT;
  v_order_id TEXT;
  v_payment_id TEXT;
  v_contract public.contracts%ROWTYPE;
  v_fee_pct NUMERIC := 5;
  v_fee NUMERIC(12, 2);
  v_net NUMERIC(12, 2);
BEGIN
  IF NEW.provider <> 'razorpay'
     OR NEW.processing_status <> 'processed'
     OR NEW.event_type NOT IN ('payment.captured', 'order.paid') THEN
    RETURN NEW;
  END IF;

  v_contract_id := COALESCE(
    NEW.payload -> 'payload' -> 'payment' -> 'entity' -> 'notes' ->> 'contract_id',
    NEW.payload -> 'payload' -> 'order' -> 'entity' -> 'notes' ->> 'contract_id'
  );
  v_order_id := COALESCE(
    NEW.payload -> 'payload' -> 'payment' -> 'entity' ->> 'order_id',
    NEW.payload -> 'payload' -> 'order' -> 'entity' ->> 'id',
    ''
  );
  v_payment_id := COALESCE(
    NEW.payload -> 'payload' -> 'payment' -> 'entity' ->> 'id',
    NEW.object_id,
    ''
  );

  IF v_contract_id IS NULL OR v_contract_id = '' OR v_payment_id = '' THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_contract
  FROM public.contracts
  WHERE id::text = v_contract_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(NULLIF(value, '')::NUMERIC, 5)
  INTO v_fee_pct
  FROM public.platform_settings
  WHERE key = 'platform_fee_percent'
  LIMIT 1;

  v_fee := ROUND(v_contract.agreed_budget * (COALESCE(v_fee_pct, 5) / 100.0), 2);
  v_net := GREATEST(v_contract.agreed_budget - v_fee, 0);

  INSERT INTO public.payments (
    contract_id,
    client_id,
    freelancer_id,
    amount,
    platform_fee,
    freelancer_amount,
    payment_method,
    status,
    reference_id,
    razorpay_order_id,
    razorpay_payment_id,
    environment
  )
  VALUES (
    v_contract.id,
    v_contract.client_id,
    v_contract.freelancer_id,
    v_contract.agreed_budget,
    v_fee,
    v_net,
    'razorpay_' || COALESCE(NULLIF(NEW.environment, ''), 'test'),
    'Paid',
    v_payment_id,
    v_order_id,
    v_payment_id,
    COALESCE(NULLIF(NEW.environment, ''), 'test')
  )
  ON CONFLICT (razorpay_payment_id) WHERE razorpay_payment_id <> '' DO NOTHING;

  UPDATE public.contracts
  SET payment_status = 'Funded'
  WHERE id = v_contract.id
    AND payment_status = 'Unfunded';

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.fulfill_razorpay_contract_escrow() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS fulfill_razorpay_contract_escrow_from_webhook ON payments.webhook_events;
CREATE TRIGGER fulfill_razorpay_contract_escrow_from_webhook
  AFTER INSERT OR UPDATE ON payments.webhook_events
  FOR EACH ROW
  EXECUTE FUNCTION public.fulfill_razorpay_contract_escrow();
