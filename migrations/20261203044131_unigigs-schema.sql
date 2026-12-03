-- ============================================================================
-- UNIGIGS INSFORGE COMPLETE SCHEMA, RLS, TRIGGERS, REALTIME & SEED TAXONOMY
-- ============================================================================

-- 1. CATEGORIES & SKILLS (Public Taxonomy)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  icon TEXT DEFAULT 'Code',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'General',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. USER PROFILES (App Metadata linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'freelancer' CHECK (role IN ('freelancer', 'client', 'admin')),
  avatar_url TEXT DEFAULT '',
  avatar_key TEXT DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Safe public projection view (never leaks private email or phone to anon)
CREATE OR REPLACE VIEW public.public_user_profiles AS
SELECT id, full_name, role, avatar_url, is_verified, status, created_at
FROM public.profiles;

-- 3. FREELANCER & CLIENT PROFILES
CREATE TABLE IF NOT EXISTS public.freelancer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  headline TEXT DEFAULT 'Student Freelancer & Emerging Professional',
  about_me TEXT DEFAULT '',
  college TEXT DEFAULT 'University Campus',
  degree TEXT DEFAULT 'Bachelor of Science / Technology',
  graduation_year INT DEFAULT 2026,
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 20.00,
  experience_level TEXT NOT NULL DEFAULT 'beginner' CHECK (experience_level IN ('beginner', 'intermediate', 'expert')),
  resume_url TEXT DEFAULT '',
  resume_key TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  website_url TEXT DEFAULT '',
  languages TEXT DEFAULT 'English',
  completed_projects_count INT NOT NULL DEFAULT 0,
  total_earnings NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  average_rating NUMERIC(3, 2) NOT NULL DEFAULT 5.00,
  total_reviews_count INT NOT NULL DEFAULT 0,
  profile_completion_percentage INT NOT NULL DEFAULT 40,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fp_user_id ON public.freelancer_profiles(user_id);

CREATE TABLE IF NOT EXISTS public.freelancer_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  proficiency_level TEXT NOT NULL DEFAULT 'intermediate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(freelancer_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_fs_freelancer_id ON public.freelancer_skills(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_fs_skill_id ON public.freelancer_skills(skill_id);

CREATE TABLE IF NOT EXISTS public.client_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name TEXT DEFAULT '',
  company_website TEXT DEFAULT '',
  industry TEXT DEFAULT 'Technology & Digital Services',
  company_size TEXT DEFAULT '1-10 employees',
  about_company TEXT DEFAULT '',
  total_spent NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  posted_projects_count INT NOT NULL DEFAULT 0,
  hired_freelancers_count INT NOT NULL DEFAULT 0,
  average_rating NUMERIC(3, 2) NOT NULL DEFAULT 5.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cp_user_id ON public.client_profiles(user_id);

-- 4. PROJECTS & PROJECT SKILLS
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY DEFAULT ('proj-' || gen_random_uuid()::text),
  client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_display_name TEXT NOT NULL DEFAULT 'UniGigs Partner',
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  budget NUMERIC(12, 2) NOT NULL CHECK (budget >= 0),
  payment_type TEXT NOT NULL DEFAULT 'fixed' CHECK (payment_type IN ('fixed', 'hourly')),
  project_duration TEXT DEFAULT '2 weeks',
  deadline TIMESTAMPTZ,
  application_deadline TIMESTAMPTZ,
  experience_level TEXT NOT NULL DEFAULT 'beginner' CHECK (experience_level IN ('beginner', 'intermediate', 'expert')),
  work_location TEXT DEFAULT 'Remote',
  is_remote BOOLEAN NOT NULL DEFAULT TRUE,
  freelancers_needed INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Completed', 'Cancelled')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  views_count INT NOT NULL DEFAULT 0,
  proposals_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_client_id ON public.projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_category_id ON public.projects(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);

CREATE TABLE IF NOT EXISTS public.project_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_ps_project_id ON public.project_skills(project_id);
CREATE INDEX IF NOT EXISTS idx_ps_skill_id ON public.project_skills(skill_id);

-- 5. APPLICATIONS
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cover_letter TEXT NOT NULL,
  bid_amount NUMERIC(12, 2) NOT NULL CHECK (bid_amount >= 0),
  estimated_duration TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, freelancer_id)
);

CREATE INDEX IF NOT EXISTS idx_apps_project_id ON public.applications(project_id);
CREATE INDEX IF NOT EXISTS idx_apps_freelancer_id ON public.applications(freelancer_id);

-- 6. CONTRACTS, MILESTONES & SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  agreed_budget NUMERIC(12, 2) NOT NULL CHECK (agreed_budget >= 0),
  deadline TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'In Progress' CHECK (status IN ('In Progress', 'Submitted', 'Completed', 'Disputed', 'Cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'Unfunded' CHECK (payment_status IN ('Unfunded', 'Funded', 'Released', 'Refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contracts_client_id ON public.contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_contracts_freelancer_id ON public.contracts(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_contracts_project_id ON public.contracts(project_id);

CREATE TABLE IF NOT EXISTS public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  due_date TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Submitted', 'Approved', 'Revision Requested')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_milestones_contract_id ON public.milestones(contract_id);

CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notes TEXT NOT NULL,
  attachment_url TEXT DEFAULT '',
  attachment_key TEXT DEFAULT '',
  external_link TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Approved', 'Revision Requested')),
  feedback TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_contract_id ON public.submissions(contract_id);
CREATE INDEX IF NOT EXISTS idx_submissions_freelancer_id ON public.submissions(freelancer_id);

-- 7. PAYMENTS & REVIEWS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  platform_fee NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  freelancer_amount NUMERIC(12, 2) NOT NULL CHECK (freelancer_amount >= 0),
  payment_method TEXT DEFAULT 'card',
  status TEXT NOT NULL DEFAULT 'Paid',
  reference_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_contract_id ON public.payments(contract_id);
CREATE INDEX IF NOT EXISTS idx_payments_client_id ON public.payments(client_id);
CREATE INDEX IF NOT EXISTS idx_payments_freelancer_id ON public.payments(freelancer_id);

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  role_type TEXT NOT NULL CHECK (role_type IN ('freelancer', 'client')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(contract_id, reviewer_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON public.reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_contract_id ON public.reviews(contract_id);

-- 8. CONVERSATIONS, MESSAGES, NOTIFICATIONS, PORTFOLIO, DISPUTES, SETTINGS
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT REFERENCES public.projects(id) ON DELETE SET NULL,
  last_message TEXT DEFAULT '',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  unread_count INT NOT NULL DEFAULT 0,
  UNIQUE(conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_cm_conversation_id ON public.conversation_members(conversation_id);
CREATE INDEX IF NOT EXISTS idx_cm_user_id ON public.conversation_members(user_id);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system',
  link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  image_key TEXT DEFAULT '',
  technologies TEXT DEFAULT '',
  project_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_freelancer_id ON public.portfolio_projects(freelancer_id);

CREATE TABLE IF NOT EXISTS public.disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  raised_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Under Review', 'Resolved', 'Closed')),
  resolution TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_disputes_contract_id ON public.disputes(contract_id);

CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECURITY DEFINER HELPERS (Recursion-safe RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT role FROM public.profiles
  WHERE id = (SELECT auth.uid())
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_member(conv_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_members
    WHERE conversation_id = conv_uuid AND user_id = (SELECT auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.is_contract_participant(c_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.contracts
    WHERE id = c_uuid
      AND (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()))
  );
$$;

CREATE OR REPLACE FUNCTION public.is_project_owner(p_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects
    WHERE id = p_id AND client_id = (SELECT auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.is_freelancer_profile_owner(fp_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.freelancer_profiles
    WHERE id = fp_id AND user_id = (SELECT auth.uid())
  );
$$;

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL PUBLIC TABLES
-- ============================================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.freelancer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.freelancer_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- GRANTS & RLS POLICIES
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Categories & Skills (Public read, admin write)
GRANT SELECT ON public.categories, public.skills TO anon, authenticated;
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "categories_admin_write" ON public.categories FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "skills_public_read" ON public.skills FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "skills_admin_write" ON public.skills FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Public user projection view
GRANT SELECT ON public.public_user_profiles TO anon, authenticated;

-- Profiles (Owner + Admin read, owner insert freelancer/client only, column-restricted update)
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT, INSERT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url, avatar_key) ON public.profiles TO authenticated;

CREATE POLICY "profiles_read_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR public.is_admin() OR EXISTS (
    SELECT 1 FROM public.contracts c
    WHERE (c.client_id = (SELECT auth.uid()) AND c.freelancer_id = profiles.id)
       OR (c.freelancer_id = (SELECT auth.uid()) AND c.client_id = profiles.id)
  ));

CREATE POLICY "profiles_insert_own_non_admin" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (SELECT auth.uid()) AND role IN ('freelancer', 'client'));

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) OR public.is_admin())
  WITH CHECK (id = (SELECT auth.uid()) OR public.is_admin());

-- Freelancer Profiles
REVOKE UPDATE ON public.freelancer_profiles FROM anon, authenticated;
GRANT SELECT ON public.freelancer_profiles TO anon, authenticated;
GRANT INSERT ON public.freelancer_profiles TO authenticated;
GRANT UPDATE (headline, about_me, college, degree, graduation_year, hourly_rate, experience_level, resume_url, resume_key, github_url, linkedin_url, website_url, languages, profile_completion_percentage) ON public.freelancer_profiles TO authenticated;

CREATE POLICY "fp_public_read" ON public.freelancer_profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "fp_owner_insert" ON public.freelancer_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "fp_owner_update" ON public.freelancer_profiles FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Freelancer Skills
GRANT SELECT ON public.freelancer_skills TO anon, authenticated;
GRANT INSERT, DELETE ON public.freelancer_skills TO authenticated;
CREATE POLICY "fs_public_read" ON public.freelancer_skills FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "fs_owner_insert" ON public.freelancer_skills FOR INSERT TO authenticated WITH CHECK (public.is_freelancer_profile_owner(freelancer_id));
CREATE POLICY "fs_owner_delete" ON public.freelancer_skills FOR DELETE TO authenticated USING (public.is_freelancer_profile_owner(freelancer_id));

-- Client Profiles
REVOKE UPDATE ON public.client_profiles FROM anon, authenticated;
GRANT SELECT ON public.client_profiles TO anon, authenticated;
GRANT INSERT ON public.client_profiles TO authenticated;
GRANT UPDATE (company_name, company_website, industry, company_size, about_company) ON public.client_profiles TO authenticated;

CREATE POLICY "cp_public_read" ON public.client_profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "cp_owner_insert" ON public.client_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "cp_owner_update" ON public.client_profiles FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Projects & Project Skills
GRANT SELECT ON public.projects, public.project_skills TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.projects, public.project_skills TO authenticated;

CREATE POLICY "projects_public_read" ON public.projects FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "projects_client_insert" ON public.projects FOR INSERT TO authenticated
  WITH CHECK (client_id = (SELECT auth.uid()) AND public.current_user_role() IN ('client', 'admin'));
CREATE POLICY "projects_owner_update" ON public.projects FOR UPDATE TO authenticated
  USING (client_id = (SELECT auth.uid()) OR public.is_admin())
  WITH CHECK (client_id = (SELECT auth.uid()) OR public.is_admin());
CREATE POLICY "projects_owner_delete" ON public.projects FOR DELETE TO authenticated
  USING (client_id = (SELECT auth.uid()) OR public.is_admin());

CREATE POLICY "ps_public_read" ON public.project_skills FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "ps_owner_write" ON public.project_skills FOR INSERT TO authenticated
  WITH CHECK (public.is_project_owner(project_id) OR public.is_admin());
CREATE POLICY "ps_owner_delete" ON public.project_skills FOR DELETE TO authenticated
  USING (public.is_project_owner(project_id) OR public.is_admin());

-- Applications
GRANT SELECT, INSERT, UPDATE ON public.applications TO authenticated;
CREATE POLICY "apps_read_involved" ON public.applications FOR SELECT TO authenticated
  USING (freelancer_id = (SELECT auth.uid()) OR public.is_project_owner(project_id) OR public.is_admin());
CREATE POLICY "apps_freelancer_insert" ON public.applications FOR INSERT TO authenticated
  WITH CHECK (freelancer_id = (SELECT auth.uid()) AND public.current_user_role() = 'freelancer');
CREATE POLICY "apps_update_involved" ON public.applications FOR UPDATE TO authenticated
  USING (freelancer_id = (SELECT auth.uid()) OR public.is_project_owner(project_id) OR public.is_admin())
  WITH CHECK (freelancer_id = (SELECT auth.uid()) OR public.is_project_owner(project_id) OR public.is_admin());

-- Contracts, Milestones & Submissions
GRANT SELECT, INSERT, UPDATE ON public.contracts, public.milestones, public.submissions TO authenticated;

CREATE POLICY "contracts_read" ON public.contracts FOR SELECT TO authenticated
  USING (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()) OR public.is_admin());
CREATE POLICY "contracts_client_insert" ON public.contracts FOR INSERT TO authenticated
  WITH CHECK (client_id = (SELECT auth.uid()) OR public.is_admin());
CREATE POLICY "contracts_update" ON public.contracts FOR UPDATE TO authenticated
  USING (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()) OR public.is_admin())
  WITH CHECK (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()) OR public.is_admin());

CREATE POLICY "milestones_read" ON public.milestones FOR SELECT TO authenticated
  USING (public.is_contract_participant(contract_id) OR public.is_admin());
CREATE POLICY "milestones_write" ON public.milestones FOR ALL TO authenticated
  USING (public.is_contract_participant(contract_id) OR public.is_admin())
  WITH CHECK (public.is_contract_participant(contract_id) OR public.is_admin());

CREATE POLICY "submissions_read" ON public.submissions FOR SELECT TO authenticated
  USING (public.is_contract_participant(contract_id) OR public.is_admin());
CREATE POLICY "submissions_insert" ON public.submissions FOR INSERT TO authenticated
  WITH CHECK (freelancer_id = (SELECT auth.uid()) AND public.is_contract_participant(contract_id));
CREATE POLICY "submissions_update" ON public.submissions FOR UPDATE TO authenticated
  USING (public.is_contract_participant(contract_id) OR public.is_admin())
  WITH CHECK (public.is_contract_participant(contract_id) OR public.is_admin());

-- Payments (Append-only for participants, admin full read)
REVOKE UPDATE, DELETE ON public.payments FROM anon, authenticated;
GRANT SELECT, INSERT ON public.payments TO authenticated;
CREATE POLICY "payments_read" ON public.payments FOR SELECT TO authenticated
  USING (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()) OR public.is_admin());
CREATE POLICY "payments_client_insert" ON public.payments FOR INSERT TO authenticated
  WITH CHECK (client_id = (SELECT auth.uid()) OR public.is_admin());

-- Reviews
REVOKE UPDATE, DELETE ON public.reviews FROM anon, authenticated;
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT ON public.reviews TO authenticated;
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "reviews_participant_insert" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (reviewer_id = (SELECT auth.uid()) AND public.is_contract_participant(contract_id));

-- Conversations & Messages
GRANT SELECT, INSERT, UPDATE ON public.conversations, public.conversation_members TO authenticated;
GRANT SELECT, INSERT ON public.messages TO authenticated;

CREATE POLICY "convs_read" ON public.conversations FOR SELECT TO authenticated
  USING (public.is_conversation_member(id) OR public.is_admin());
CREATE POLICY "convs_insert" ON public.conversations FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "cm_read" ON public.conversation_members FOR SELECT TO authenticated
  USING (public.is_conversation_member(conversation_id) OR public.is_admin());
CREATE POLICY "cm_insert" ON public.conversation_members FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);
CREATE POLICY "cm_update" ON public.conversation_members FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "messages_read" ON public.messages FOR SELECT TO authenticated
  USING (public.is_conversation_member(conversation_id) OR public.is_admin());
CREATE POLICY "messages_insert" ON public.messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = (SELECT auth.uid()) AND public.is_conversation_member(conversation_id));

-- Notifications
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
CREATE POLICY "notif_owner_read" ON public.notifications FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "notif_auth_insert" ON public.notifications FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);
CREATE POLICY "notif_owner_update" ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Portfolio Projects
GRANT SELECT ON public.portfolio_projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
CREATE POLICY "portfolio_public_read" ON public.portfolio_projects FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "portfolio_owner_insert" ON public.portfolio_projects FOR INSERT TO authenticated
  WITH CHECK (freelancer_id = (SELECT auth.uid()));
CREATE POLICY "portfolio_owner_update" ON public.portfolio_projects FOR UPDATE TO authenticated
  USING (freelancer_id = (SELECT auth.uid())) WITH CHECK (freelancer_id = (SELECT auth.uid()));
CREATE POLICY "portfolio_owner_delete" ON public.portfolio_projects FOR DELETE TO authenticated
  USING (freelancer_id = (SELECT auth.uid()) OR public.is_admin());

-- Disputes & Platform Settings
GRANT SELECT, INSERT, UPDATE ON public.disputes TO authenticated;
CREATE POLICY "disputes_read" ON public.disputes FOR SELECT TO authenticated
  USING (raised_by = (SELECT auth.uid()) OR public.is_contract_participant(contract_id) OR public.is_admin());
CREATE POLICY "disputes_insert" ON public.disputes FOR INSERT TO authenticated
  WITH CHECK (raised_by = (SELECT auth.uid()) AND public.is_contract_participant(contract_id));
CREATE POLICY "disputes_admin_update" ON public.disputes FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT SELECT ON public.platform_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.platform_settings TO authenticated;
CREATE POLICY "settings_read" ON public.platform_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "settings_admin_write" ON public.platform_settings FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- UPDATED_AT & DERIVED INTEGRITY TRIGGERS
-- ============================================================================

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER fp_updated_at BEFORE UPDATE ON public.freelancer_profiles FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER cp_updated_at BEFORE UPDATE ON public.client_profiles FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER apps_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER contracts_updated_at BEFORE UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER milestones_updated_at BEFORE UPDATE ON public.milestones FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER submissions_updated_at BEFORE UPDATE ON public.submissions FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER portfolio_updated_at BEFORE UPDATE ON public.portfolio_projects FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER disputes_updated_at BEFORE UPDATE ON public.disputes FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();
CREATE TRIGGER settings_updated_at BEFORE UPDATE ON public.platform_settings FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

-- Derived proposals_count trigger on applications
CREATE OR REPLACE FUNCTION public.bump_project_proposals_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  UPDATE public.projects
  SET proposals_count = proposals_count + 1
  WHERE id = NEW.project_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER apps_bump_proposals_count
AFTER INSERT ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.bump_project_proposals_count();

-- Derived posted_projects_count trigger on projects
CREATE OR REPLACE FUNCTION public.bump_client_projects_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF NEW.client_id IS NOT NULL THEN
    UPDATE public.client_profiles
    SET posted_projects_count = posted_projects_count + 1
    WHERE user_id = NEW.client_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER projects_bump_client_count
AFTER INSERT ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.bump_client_projects_count();

-- Derived review ratings trigger
CREATE OR REPLACE FUNCTION public.recalculate_review_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_avg NUMERIC(3, 2);
  v_cnt INT;
BEGIN
  SELECT ROUND(AVG(rating)::numeric, 2), COUNT(*)
  INTO v_avg, v_cnt
  FROM public.reviews
  WHERE reviewee_id = NEW.reviewee_id;

  IF NEW.role_type = 'freelancer' THEN
    UPDATE public.freelancer_profiles
    SET average_rating = COALESCE(v_avg, 5.00),
        total_reviews_count = COALESCE(v_cnt, 0)
    WHERE user_id = NEW.reviewee_id;
  ELSE
    UPDATE public.client_profiles
    SET average_rating = COALESCE(v_avg, 5.00)
    WHERE user_id = NEW.reviewee_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER reviews_recalculate_rating
AFTER INSERT ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.recalculate_review_rating();

-- Derived conversation update + Realtime publish on messages & notifications
INSERT INTO realtime.channels (pattern, description, enabled)
VALUES
  ('chat:%', 'Conversation chat messages', true),
  ('user:%', 'User personal notifications and alerts', true)
ON CONFLICT (pattern) DO UPDATE
SET description = EXCLUDED.description, enabled = EXCLUDED.enabled;

CREATE OR REPLACE FUNCTION public.handle_new_message_realtime()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  UPDATE public.conversations
  SET last_message = NEW.message, last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;

  PERFORM realtime.publish(
    'chat:' || NEW.conversation_id::text,
    'new_message',
    jsonb_build_object(
      'id', NEW.id,
      'conversation_id', NEW.conversation_id,
      'sender_id', NEW.sender_id,
      'message', NEW.message,
      'created_at', NEW.created_at
    )
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER messages_realtime_publish
AFTER INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.handle_new_message_realtime();

CREATE OR REPLACE FUNCTION public.handle_new_notification_realtime()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  PERFORM realtime.publish(
    'user:' || NEW.user_id::text,
    'new_notification',
    jsonb_build_object(
      'id', NEW.id,
      'user_id', NEW.user_id,
      'title', NEW.title,
      'message', NEW.message,
      'type', NEW.type,
      'link', NEW.link,
      'is_read', NEW.is_read,
      'created_at', NEW.created_at
    )
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER notifications_realtime_publish
AFTER INSERT ON public.notifications
FOR EACH ROW EXECUTE FUNCTION public.handle_new_notification_realtime();

-- ============================================================================
-- ATOMIC BUSINESS WORKFLOW RPCs
-- ============================================================================

CREATE OR REPLACE FUNCTION public.accept_application(p_application_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_app public.applications%ROWTYPE;
  v_proj public.projects%ROWTYPE;
  v_contract public.contracts%ROWTYPE;
  v_conv_id UUID;
BEGIN
  SELECT * INTO v_app FROM public.applications WHERE id = p_application_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  SELECT * INTO v_proj FROM public.projects WHERE id = v_app.project_id;
  IF v_proj.client_id IS DISTINCT FROM (SELECT auth.uid()) AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized to accept this application';
  END IF;

  UPDATE public.applications SET status = 'Accepted' WHERE id = p_application_id;
  UPDATE public.projects SET status = 'In Progress' WHERE id = v_proj.id;

  INSERT INTO public.contracts (project_id, application_id, client_id, freelancer_id, title, agreed_budget, deadline, status, payment_status)
  VALUES (v_proj.id, v_app.id, v_proj.client_id, v_app.freelancer_id, v_proj.title, v_app.bid_amount, v_proj.deadline, 'In Progress', 'Funded')
  RETURNING * INTO v_contract;

  INSERT INTO public.milestones (contract_id, title, description, amount, due_date, status)
  VALUES (v_contract.id, 'Project Milestone 1: Deliverable Completion', 'Complete deliverables as agreed in proposal.', v_app.bid_amount, v_proj.deadline, 'In Progress');

  UPDATE public.client_profiles SET hired_freelancers_count = hired_freelancers_count + 1 WHERE user_id = v_proj.client_id;

  SELECT id INTO v_conv_id FROM public.conversations WHERE project_id = v_proj.id LIMIT 1;
  IF v_conv_id IS NULL THEN
    INSERT INTO public.conversations (project_id, last_message)
    VALUES (v_proj.id, 'Contract started: ' || v_proj.title)
    RETURNING id INTO v_conv_id;

    INSERT INTO public.conversation_members (conversation_id, user_id)
    VALUES (v_conv_id, v_proj.client_id), (v_conv_id, v_app.freelancer_id)
    ON CONFLICT DO NOTHING;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (v_app.freelancer_id, 'Proposal Accepted!', 'Your proposal for "' || v_proj.title || '" was accepted.', 'contract', '/freelancer/contracts/' || v_contract.id::text);

  RETURN to_jsonb(v_contract);
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_contract(p_contract_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_contract public.contracts%ROWTYPE;
  v_fee NUMERIC(12, 2);
  v_net NUMERIC(12, 2);
BEGIN
  SELECT * INTO v_contract FROM public.contracts WHERE id = p_contract_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;

  IF v_contract.client_id IS DISTINCT FROM (SELECT auth.uid()) AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized to complete this contract';
  END IF;

  UPDATE public.contracts SET status = 'Completed', payment_status = 'Released' WHERE id = p_contract_id RETURNING * INTO v_contract;
  UPDATE public.projects SET status = 'Completed' WHERE id = v_contract.project_id;
  UPDATE public.milestones SET status = 'Approved' WHERE contract_id = p_contract_id;

  v_fee := ROUND(v_contract.agreed_budget * 0.05, 2);
  v_net := v_contract.agreed_budget - v_fee;

  IF NOT EXISTS (SELECT 1 FROM public.payments WHERE contract_id = p_contract_id) THEN
    INSERT INTO public.payments (contract_id, client_id, freelancer_id, amount, platform_fee, freelancer_amount, payment_method, status)
    VALUES (p_contract_id, v_contract.client_id, v_contract.freelancer_id, v_contract.agreed_budget, v_fee, v_net, 'escrow_release', 'Paid');
  END IF;

  UPDATE public.freelancer_profiles
  SET completed_projects_count = completed_projects_count + 1,
      total_earnings = total_earnings + v_net
  WHERE user_id = v_contract.freelancer_id;

  UPDATE public.client_profiles
  SET total_spent = total_spent + v_contract.agreed_budget
  WHERE user_id = v_contract.client_id;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (v_contract.freelancer_id, 'Contract Completed & Paid', 'Earnings of $' || v_net::text || ' released for "' || v_contract.title || '".', 'payment', '/freelancer/earnings');

  RETURN to_jsonb(v_contract);
END;
$$;

-- Admin user management RPCs
CREATE OR REPLACE FUNCTION public.admin_update_user_status(p_user_id UUID, p_status TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;
  UPDATE public.profiles SET status = p_status WHERE id = p_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_toggle_user_verify(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_next BOOLEAN;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;
  UPDATE public.profiles SET is_verified = NOT is_verified WHERE id = p_user_id RETURNING is_verified INTO v_next;
  RETURN v_next;
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_application(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_contract(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_user_status(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_toggle_user_verify(UUID) TO authenticated;

-- ============================================================================
-- SEED 18 CATEGORIES, 30 SKILLS, 18 OPEN GIGS & PLATFORM SETTINGS
-- ============================================================================

INSERT INTO public.categories (id, name, slug, description, icon) VALUES
  ('cat-1', 'Web Development', 'web-development', 'Full-stack, frontend, and backend web applications with React, Node.js & modern tools.', 'Code'),
  ('cat-2', 'App Development', 'app-development', 'Cross-platform iOS and Android mobile apps with Flutter, React Native, and Swift.', 'Smartphone'),
  ('cat-3', 'UI/UX Design', 'ui-ux-design', 'User-centered Figma mockups, interactive prototypes, and modern design systems.', 'Layout'),
  ('cat-4', 'Graphic Design', 'graphic-design', 'Brand identities, vector illustrations, promotional banners, and social assets.', 'Palette'),
  ('cat-5', 'Artificial Intelligence', 'artificial-intelligence', 'LLM integrations, AI agents, OpenAI API apps, and prompt engineering.', 'Bot'),
  ('cat-6', 'Machine Learning', 'machine-learning', 'Predictive models, computer vision, PyTorch, scikit-learn, and neural networks.', 'Cpu'),
  ('cat-7', 'Data Science', 'data-science', 'Exploratory data analysis, statistical modeling, pandas, and data pipelines.', 'Database'),
  ('cat-8', 'Data Analytics', 'data-analytics', 'Business dashboards, SQL querying, PowerBI, Tableau, and revenue metric tracking.', 'BarChart2'),
  ('cat-9', 'Digital Marketing', 'digital-marketing', 'SEO growth strategies, social media campaigns, Google Ads, and outreach.', 'TrendingUp'),
  ('cat-10', 'Content Writing', 'content-writing', 'Technical documentation, blog articles, SEO copywriting, and newsletters.', 'Feather'),
  ('cat-11', 'Video Editing', 'video-editing', 'YouTube video production, TikTok/Reels motion effects, and sound design.', 'Video'),
  ('cat-12', 'Software Development', 'software-development', 'Desktop utilities, automation scripts, CLI tools, and system integrations.', 'Terminal'),
  ('cat-13', 'Java Development', 'java-development', 'Enterprise Spring Boot microservices, backend APIs, and object-oriented architectures.', 'Coffee'),
  ('cat-14', 'Python Development', 'python-development', 'Django, FastAPI, web scrapers, data processing scripts, and automation bots.', 'Binary'),
  ('cat-15', 'Cloud Computing', 'cloud-computing', 'AWS, Google Cloud, Docker containerization, Kubernetes, and serverless hosting.', 'Cloud'),
  ('cat-16', 'Cybersecurity', 'cybersecurity', 'Vulnerability assessments, code audits, penetration testing, and security hardening.', 'Shield'),
  ('cat-17', 'Business Services', 'business-services', 'Investor pitch decks, financial models, market validation, and business plans.', 'Briefcase'),
  ('cat-18', 'Photography', 'photography', 'Product photography, photo retouching, campus events, and visual styling.', 'Camera')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug, description = EXCLUDED.description, icon = EXCLUDED.icon;

INSERT INTO public.skills (id, name, category) VALUES
  ('sk-1', 'React.js', 'Frontend'),
  ('sk-2', 'Node.js', 'Backend'),
  ('sk-3', 'JavaScript', 'Programming'),
  ('sk-4', 'TypeScript', 'Programming'),
  ('sk-5', 'Python', 'Programming'),
  ('sk-6', 'Tailwind CSS', 'Frontend'),
  ('sk-7', 'Figma', 'Design'),
  ('sk-8', 'UI/UX Design', 'Design'),
  ('sk-9', 'Flutter', 'Mobile'),
  ('sk-10', 'React Native', 'Mobile'),
  ('sk-11', 'PostgreSQL', 'Database'),
  ('sk-12', 'MongoDB', 'Database'),
  ('sk-13', 'Machine Learning', 'AI'),
  ('sk-14', 'Data Analysis', 'Data'),
  ('sk-15', 'Content Writing', 'Content'),
  ('sk-16', 'SEO Strategy', 'Marketing'),
  ('sk-17', 'Video Editing', 'Media'),
  ('sk-18', 'Docker', 'DevOps'),
  ('sk-19', 'Next.js', 'Frontend'),
  ('sk-20', 'Graphic Design', 'Design'),
  ('sk-21', 'Java', 'Programming'),
  ('sk-22', 'Spring Boot', 'Backend'),
  ('sk-23', 'OpenAI API', 'AI'),
  ('sk-24', 'PyTorch', 'AI'),
  ('sk-25', 'PowerBI', 'Data'),
  ('sk-26', 'AWS Cloud', 'Cloud'),
  ('sk-27', 'Penetration Testing', 'Security'),
  ('sk-28', 'Financial Modeling', 'Business'),
  ('sk-29', 'Photo Editing', 'Media'),
  ('sk-30', 'FastAPI', 'Backend')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (id, client_id, client_display_name, category_id, title, description, budget, payment_type, project_duration, deadline, experience_level, status, featured) VALUES
  ('proj-1', NULL, 'UniGigs Partner Network', 'cat-1', 'Modern E-Commerce Dashboard with React & Tailwind CSS', 'Build a responsive analytics dashboard for a retail marketplace with sales charts, order management tables, and dark mode support.', 650.00, 'fixed', '2-3 weeks', NOW() + INTERVAL '21 days', 'intermediate', 'Open', true),
  ('proj-2', NULL, 'UniGigs Partner Network', 'cat-2', 'Cross-Platform Student Planner Mobile App in Flutter', 'Build an intuitive Android and iOS planner app for students to manage class schedules, assignment deadlines, and study timers.', 850.00, 'fixed', '3-4 weeks', NOW() + INTERVAL '28 days', 'intermediate', 'Open', true),
  ('proj-3', NULL, 'UniGigs Partner Network', 'cat-3', 'Mobile App UI/UX Redesign & Interactive Figma Prototype', 'Revamp our campus social marketplace app with modern visual hierarchy, Figma component library, and interactive user flows.', 450.00, 'fixed', '1-2 weeks', NOW() + INTERVAL '14 days', 'beginner', 'Open', true),
  ('proj-4', NULL, 'UniGigs Partner Network', 'cat-4', 'Startup Brand Identity Kit, Logo & Social Media Assets', 'Create a complete visual brand package including minimal vector logos, typography palette, brand guidelines PDF, and 10 promotional banners.', 350.00, 'fixed', '1 week', NOW() + INTERVAL '10 days', 'beginner', 'Open', false),
  ('proj-5', NULL, 'UniGigs Partner Network', 'cat-5', 'AI Customer Support Chatbot & Knowledge Base Agent', 'Develop an AI assistant powered by OpenAI GPT-4o and vector embeddings capable of answering student onboarding questions accurately.', 750.00, 'fixed', '2 weeks', NOW() + INTERVAL '18 days', 'intermediate', 'Open', true),
  ('proj-6', NULL, 'UniGigs Partner Network', 'cat-6', 'Computer Vision Image Classification Model in PyTorch', 'Train and evaluate a custom convolutional neural network to classify defect patterns in industrial manufacturing photos with 92%+ accuracy.', 900.00, 'fixed', '3 weeks', NOW() + INTERVAL '25 days', 'expert', 'Open', true),
  ('proj-7', NULL, 'UniGigs Partner Network', 'cat-7', 'Customer Churn Prediction & Data Cleaning Pipeline', 'Perform exploratory data analysis in Python (pandas, scikit-learn) on 50,000+ historical subscription logs and output visual churn insight reports.', 550.00, 'fixed', '2 weeks', NOW() + INTERVAL '16 days', 'intermediate', 'Open', false),
  ('proj-8', NULL, 'UniGigs Partner Network', 'cat-8', 'Interactive Sales & Revenue PowerBI Dashboard with SQL', 'Connect PostgreSQL tables to a multi-tab PowerBI executive dashboard displaying regional revenue trends, KPIs, and cohort retention.', 480.00, 'fixed', '1-2 weeks', NOW() + INTERVAL '14 days', 'beginner', 'Open', false),
  ('proj-9', NULL, 'UniGigs Partner Network', 'cat-9', 'SaaS Product Launch SEO Audit & Social Growth Plan', 'Conduct a full technical SEO audit, research 50 high-intent keywords, and design a 30-day multi-channel organic social media content calendar.', 400.00, 'fixed', '2 weeks', NOW() + INTERVAL '15 days', 'beginner', 'Open', false),
  ('proj-10', NULL, 'UniGigs Partner Network', 'cat-10', 'Technical Blog Series & Developer Documentation Copy', 'Write 5 long-form technical tutorials (1,200+ words each) covering React performance tuning, cloud APIs, and modern developer tooling.', 320.00, 'fixed', '2 weeks', NOW() + INTERVAL '14 days', 'beginner', 'Open', false),
  ('proj-11', NULL, 'UniGigs Partner Network', 'cat-11', 'YouTube Product Launch Promo & Short-Form Reels Editing', 'Edit a high-energy 2-minute product launch trailer plus 4 vertical TikTok/Instagram Reels with kinetic captions and sound effects.', 380.00, 'fixed', '1 week', NOW() + INTERVAL '10 days', 'intermediate', 'Open', false),
  ('proj-12', NULL, 'UniGigs Partner Network', 'cat-12', 'Cross-Platform Desktop File Organizer & Sync Utility', 'Create a lightweight CLI/Electron utility for Windows and macOS that automates folder backup synchronization and logs transfer hashes.', 600.00, 'fixed', '2-3 weeks', NOW() + INTERVAL '20 days', 'intermediate', 'Open', false),
  ('proj-13', NULL, 'UniGigs Partner Network', 'cat-13', 'Enterprise Inventory REST Microservice in Spring Boot', 'Develop a production-ready Java Spring Boot microservice with JWT authentication, JPA/Hibernate persistence, and Swagger OpenAPI specs.', 800.00, 'fixed', '3 weeks', NOW() + INTERVAL '22 days', 'intermediate', 'Open', true),
  ('proj-14', NULL, 'UniGigs Partner Network', 'cat-14', 'FastAPI Async Scraper & Automated Price Tracker', 'Build a robust Python FastAPI microservice with asynchronous web scraping workers that track daily competitor pricing and export JSON/CSV feeds.', 520.00, 'fixed', '2 weeks', NOW() + INTERVAL '16 days', 'intermediate', 'Open', false),
  ('proj-15', NULL, 'UniGigs Partner Network', 'cat-15', 'AWS ECS Docker Deployment & CI/CD Pipeline Setup', 'Containerize our Node.js and React microservices with multi-stage Dockerfiles and configure an automated GitHub Actions pipeline to AWS.', 750.00, 'fixed', '2 weeks', NOW() + INTERVAL '18 days', 'expert', 'Open', false),
  ('proj-16', NULL, 'UniGigs Partner Network', 'cat-16', 'Web Application Vulnerability Assessment & Security Audit', 'Conduct a thorough penetration test and OWASP Top 10 security review on our staging environment and provide an actionable remediation report.', 700.00, 'fixed', '2 weeks', NOW() + INTERVAL '20 days', 'expert', 'Open', true),
  ('proj-17', NULL, 'UniGigs Partner Network', 'cat-17', 'Seed-Round Investor Pitch Deck & 3-Year Financial Model', 'Review our university startup pitch deck and construct a 3-year revenue and expense forecast model in Excel/Google Sheets.', 500.00, 'fixed', '2 weeks', NOW() + INTERVAL '18 days', 'intermediate', 'Open', false),
  ('proj-18', NULL, 'UniGigs Partner Network', 'cat-18', 'E-Commerce Product Showcase & Photo Retouching', 'Professional color grading, background removal, and high-resolution retouching for 25 lifestyle merchandise photos.', 280.00, 'fixed', '1 week', NOW() + INTERVAL '12 days', 'beginner', 'Open', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.project_skills (project_id, skill_id) VALUES
  ('proj-1', 'sk-1'), ('proj-1', 'sk-6'), ('proj-1', 'sk-3'),
  ('proj-2', 'sk-9'), ('proj-2', 'sk-10'),
  ('proj-3', 'sk-7'), ('proj-3', 'sk-8'),
  ('proj-4', 'sk-20'), ('proj-4', 'sk-7'),
  ('proj-5', 'sk-23'), ('proj-5', 'sk-5'),
  ('proj-6', 'sk-24'), ('proj-6', 'sk-13'),
  ('proj-7', 'sk-14'), ('proj-7', 'sk-5'),
  ('proj-8', 'sk-25'), ('proj-8', 'sk-11'),
  ('proj-9', 'sk-16'),
  ('proj-10', 'sk-15'),
  ('proj-11', 'sk-17'),
  ('proj-12', 'sk-3'),
  ('proj-13', 'sk-21'), ('proj-13', 'sk-22'),
  ('proj-14', 'sk-5'), ('proj-14', 'sk-30'),
  ('proj-15', 'sk-18'), ('proj-15', 'sk-26'),
  ('proj-16', 'sk-27'),
  ('proj-17', 'sk-28'),
  ('proj-18', 'sk-29')
ON CONFLICT DO NOTHING;

INSERT INTO public.platform_settings (key, value, description) VALUES
  ('platform_fee_percent', '5', 'Student platform fee percentage (5%)'),
  ('min_project_budget', '25', 'Minimum allowed project budget in USD ($25)'),
  ('enable_ai_recommendations', 'true', 'Enable intelligent AI gig matching'),
  ('maintenance_mode', 'false', 'Platform maintenance mode toggle')
ON CONFLICT (key) DO NOTHING;
