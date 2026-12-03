-- ============================================================================
-- ADD MISSING FK/RLS INDEXES & HARDEN SECURITY DEFINER FUNCTION PRIVILEGES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON public.reviews (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_submissions_milestone_id ON public.submissions (milestone_id);
CREATE INDEX IF NOT EXISTS idx_contracts_application_id ON public.contracts (application_id);
CREATE INDEX IF NOT EXISTS idx_disputes_raised_by ON public.disputes (raised_by);
CREATE INDEX IF NOT EXISTS idx_conversations_project_id ON public.conversations (project_id);

-- Revoke PUBLIC and anon EXECUTE permissions on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.accept_application(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_application(UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.complete_contract(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_contract(UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.admin_update_user_status(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_user_status(UUID, TEXT) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.admin_toggle_user_verify(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_toggle_user_verify(UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_conversation_member(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_conversation_member(UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_contract_participant(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_contract_participant(UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_project_owner(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_project_owner(TEXT) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_freelancer_profile_owner(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_freelancer_profile_owner(UUID) TO authenticated;

-- Also add missing RLS policies for Realtime chat & user notification channels
ALTER TABLE realtime.channels ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_subscribe_own_channels" ON realtime.channels;
CREATE POLICY "users_subscribe_own_channels" ON realtime.channels
  FOR SELECT TO authenticated
  USING (
    (pattern = 'user:%' AND split_part(realtime.channel_name(), ':', 2) = (SELECT auth.uid())::text)
    OR (pattern = 'chat:%' AND public.is_conversation_member(NULLIF(split_part(realtime.channel_name(), ':', 2), '')::uuid))
  );
