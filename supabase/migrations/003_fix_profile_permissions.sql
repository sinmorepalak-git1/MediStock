-- MediStock Corrective Migration: Fix Authenticated Permissions on public.profiles (and Schema Grants)
-- Safe, non-destructive, idempotent migration to apply AFTER 001_initial_schema.sql and 002_security_hardening.sql.
-- Execute in Supabase SQL Editor (Project -> SQL Editor -> New Query).

-- ============================================================================
-- 1. SCHEMA USAGE & LEAST-PRIVILEGE TABLE GRANTS FOR AUTHENTICATED ROLE
-- ============================================================================
-- Root cause addressed:
-- PostgreSQL returns "42501: permission denied for table profiles" when the
-- `authenticated` role lacks explicit SQL table SELECT privilege (or schema USAGE),
-- independent of Row Level Security policies.

GRANT USAGE ON SCHEMA public TO authenticated;
REVOKE CREATE ON SCHEMA public FROM PUBLIC, anon, authenticated;

-- Keep anonymous access strictly denied across all public tables & sequences
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;

-- public.profiles: minimum required SELECT and self-UPDATE (protected by RLS + trigger)
REVOKE ALL ON public.profiles FROM PUBLIC, anon;
REVOKE INSERT, DELETE, TRUNCATE ON public.profiles FROM authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

-- Ensure corresponding least-privilege grants for authenticated role on related tables
-- so verified retailers, wholesalers, and admins are not blocked by missing table GRANTs.
REVOKE ALL ON public.medicines FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medicines TO authenticated;

REVOKE ALL ON public.orders FROM PUBLIC, anon;
REVOKE INSERT, DELETE, TRUNCATE ON public.orders FROM authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;

REVOKE ALL ON public.order_items FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.order_items FROM authenticated;
GRANT SELECT ON public.order_items TO authenticated;

REVOKE ALL ON public.invoices FROM PUBLIC, anon;
REVOKE INSERT, DELETE, TRUNCATE ON public.invoices FROM authenticated;
GRANT SELECT, UPDATE ON public.invoices TO authenticated;

REVOKE ALL ON public.verification_requests FROM PUBLIC, anon;
REVOKE INSERT, DELETE, TRUNCATE ON public.verification_requests FROM authenticated;
GRANT SELECT, UPDATE ON public.verification_requests TO authenticated;

REVOKE ALL ON public.complaints FROM PUBLIC, anon;
REVOKE DELETE, TRUNCATE ON public.complaints FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;

REVOKE ALL ON public.notifications FROM PUBLIC, anon;
REVOKE INSERT, DELETE, TRUNCATE ON public.notifications FROM authenticated;
GRANT SELECT, UPDATE ON public.notifications TO authenticated;

REVOKE ALL ON public.audit_logs FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.audit_logs FROM authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

-- ============================================================================
-- 2. ENSURE RLS REMAINS ENABLED & POLICIES ON public.profiles ARE ACCURATE
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Re-verify helper functions exist with safe search_path and EXECUTE grant for authenticated
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_status()
RETURNS public.account_status
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT status FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_verified_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND status = 'Verified'
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

REVOKE ALL ON FUNCTION public.current_user_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_status() TO authenticated;

REVOKE ALL ON FUNCTION public.is_verified_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_verified_user() TO authenticated;

-- Own profile read policy (strictly auth.uid() = id)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Verified wholesalers discovery for active/pending retailers & wholesalers (never exposes admins or retailers)
DROP POLICY IF EXISTS "Authenticated users can view verified wholesalers" ON public.profiles;
CREATE POLICY "Authenticated users can view verified wholesalers"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    role = 'wholesaler'
    AND status = 'Verified'
    AND public.current_user_status() IN ('Verified', 'Pending')
  );

-- Admin read policy (strictly Verified admins only)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user());

-- Self-update policy (role, status, email, id, created_at remain locked by prevent_profile_privilege_escalation)
DROP POLICY IF EXISTS "Users can update own profile details" ON public.profiles;
CREATE POLICY "Users can update own profile details"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id AND status IN ('Pending', 'Verified'))
  WITH CHECK (auth.uid() = id);

-- Admin update policy
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- ============================================================================
-- 3. VERIFY SIGNUP TRIGGER & ANTI-ESCALATION TRIGGER REMAIN INTACT
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS trg_profiles_no_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_no_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();
