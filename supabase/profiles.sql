-- ============================================================
-- profiles table setup
-- Paste into: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.
-- ============================================================
--
-- One row per auth user. Stores role for admin access control.
-- role values: 'user' (default) | 'admin'
--
-- ── 1. TABLE ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id     uuid  PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email  text,
  role   text  NOT NULL DEFAULT 'user'
               CHECK (role IN ('user', 'admin'))
);

-- ── 2. ROW LEVEL SECURITY ─────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ── 3. POLICIES ───────────────────────────────────────────────
-- Drop first so the script is safe to re-run.

DROP POLICY IF EXISTS "profiles: select own" ON public.profiles;

-- Users can read only their own profile row.
-- The admin_write_* policies in schema.sql rely on this table being
-- readable by authenticated users (via auth.uid() = id lookup).
CREATE POLICY "profiles: select own"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- ── 4. AUTO-CREATE PROFILE ON SIGNUP (trigger) ────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ── 5. BACKFILL EXISTING USERS (run once if users already exist) ─

INSERT INTO public.profiles (id, email, role)
SELECT id, email, 'user'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ── 6. GRANT ADMIN TO A USER ─────────────────────────────────
-- Replace the email below and run this separately after setup.
--
-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE email = 'your-admin-email@example.com';
