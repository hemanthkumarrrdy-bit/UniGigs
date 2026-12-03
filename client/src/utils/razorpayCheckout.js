import api from '../services/api';

function ensureRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Razorpay));
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout script.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Failed to load Razorpay Checkout script.'));
    document.body.appendChild(script);
  });
}

/**
 * Opens Razorpay Checkout.js in Test Mode for a UniGigs contract and verifies signature via InsForge.
 */
export async function openRazorpayEscrowCheckout({ contractId, onSuccess, onError, onDismiss }) {
  try {
    const RazorpayConstructor = await ensureRazorpayScript();
    if (!RazorpayConstructor) {
      throw new Error('Razorpay Checkout is unavailable in this browser.');
    }

    const { data } = await api.post('/payments/razorpay/create-order', {
      contract_id: contractId
    });

    if (!data?.success || !data?.checkoutOptions) {
      throw new Error(data?.message || 'Unable to initialize Razorpay order.');
    }

    const checkout = new RazorpayConstructor({
      ...data.checkoutOptions,
      theme: {
        color: '#A4002B',
        ...(data.checkoutOptions.theme || {})
      },
      modal: {
        ondismiss: () => {
          onDismiss?.();
        }
      },
      handler: async (response) => {
        try {
          const verifyRes = await api.post('/payments/razorpay/verify', {
            contract_id: contractId,
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature
          });
          onSuccess?.(verifyRes.data);
        } catch (verifyErr) {
          const msg = verifyErr.response?.data?.message || verifyErr.message || 'Payment signature verification failed.';
          onError?.(msg);
        }
      }
    });

    checkout.on('payment.failed', (failure) => {
      const msg = failure?.error?.description || failure?.error?.reason || 'Razorpay payment failed or was declined.';
      onError?.(msg);
    });

    checkout.open();
  } catch (err) {
    const msg = err.response?.data?.message || err.message || 'Could not launch Razorpay Checkout.';
    onError?.(msg);
  }
}
