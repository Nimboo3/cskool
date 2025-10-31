-- Minimal multi-tenant baseline WITHOUT touching the auth schema
-- Safe to run multiple times.

BEGIN;

-- 0) Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Role enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('superadmin', 'school_admin', 'teacher', 'parent');
  END IF;
END $$;

-- 2) Tenants
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subdomain TEXT UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- update trigger for schools
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'set_updated_at_schools') THEN
    CREATE OR REPLACE FUNCTION public.set_updated_at_schools()
    RETURNS TRIGGER LANGUAGE plpgsql AS $fn$
    BEGIN
      NEW.updated_at := NOW();
      RETURN NEW;
    END;
    $fn$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_updated_at_schools') THEN
    CREATE TRIGGER trg_set_updated_at_schools
      BEFORE UPDATE ON public.schools
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_schools();
  END IF;
END $$;

-- 3) Profiles (linked to auth.users)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) THEN
    CREATE TABLE public.profiles (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      full_name TEXT,
      role public.user_role NOT NULL DEFAULT 'parent',
      school_id UUID REFERENCES public.schools(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN role public.user_role NOT NULL DEFAULT 'parent';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'school_id'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN school_id UUID REFERENCES public.schools(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN full_name TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;
END $$;

-- update trigger for profiles
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'set_updated_at_profiles') THEN
    CREATE OR REPLACE FUNCTION public.set_updated_at_profiles()
    RETURNS TRIGGER LANGUAGE plpgsql AS $fn$
    BEGIN
      NEW.updated_at := NOW();
      RETURN NEW;
    END;
    $fn$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_updated_at_profiles') THEN
    CREATE TRIGGER trg_set_updated_at_profiles
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_profiles();
  END IF;
END $$;

-- 4) Backfill profiles for existing users (safe if already present)
INSERT INTO public.profiles (id, full_name)
SELECT u.id, COALESCE(u.raw_user_meta_data->>'full_name', '')
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL;

-- 5) Helper functions (no auth schema writes)
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_school_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id FROM public.profiles WHERE id = auth.uid();
$$;

-- 6) RPC: ensure_profile() so clients can create their own profile row post-login
CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name text;
BEGIN
  SELECT COALESCE(u.raw_user_meta_data->>'full_name', '')
  INTO v_full_name
  FROM auth.users u
  WHERE u.id = auth.uid();

  INSERT INTO public.profiles (id, full_name)
  VALUES (auth.uid(), COALESCE(v_full_name, ''))
  ON CONFLICT (id) DO NOTHING;

  RETURN (SELECT p FROM public.profiles p WHERE p.id = auth.uid());
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_profile() TO authenticated;

-- 7) RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Profiles
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_select_self_or_superadmin'
  ) THEN
    CREATE POLICY profiles_select_self_or_superadmin
      ON public.profiles
      FOR SELECT
      USING (id = auth.uid() OR public.is_superadmin());
  END IF;

  -- Block direct inserts from clients (use ensure_profile())
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_insert_block'
  ) THEN
    CREATE POLICY profiles_insert_block
      ON public.profiles
      FOR INSERT
      WITH CHECK (false);
  END IF;

  -- Updates restricted to superadmin (prevents role escalation)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_update_superadmin_only'
  ) THEN
    CREATE POLICY profiles_update_superadmin_only
      ON public.profiles
      FOR UPDATE
      USING (public.is_superadmin())
      WITH CHECK (public.is_superadmin());
  END IF;

  -- Deletes restricted to superadmin
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_delete_superadmin_only'
  ) THEN
    CREATE POLICY profiles_delete_superadmin_only
      ON public.profiles
      FOR DELETE
      USING (public.is_superadmin());
  END IF;

  -- Schools
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='schools' AND policyname='schools_superadmin_all'
  ) THEN
    CREATE POLICY schools_superadmin_all
      ON public.schools
      FOR ALL
      USING (public.is_superadmin())
      WITH CHECK (public.is_superadmin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='schools' AND policyname='schools_members_read_own'
  ) THEN
    CREATE POLICY schools_members_read_own
      ON public.schools
      FOR SELECT
      USING (id = public.current_school_id());
  END IF;
END $$;

COMMIT;

-- Optional helpers for quick testing:
-- Create a school
-- INSERT INTO public.schools (name, subdomain) VALUES ('Pilot High School', 'pilot');
-- Promote yourself to superadmin
-- UPDATE public.profiles SET role = 'superadmin', school_id = NULL
-- WHERE id = (SELECT id FROM auth.users WHERE email ILIKE 'you@yourdomain.com' LIMIT 1);
-- Assign a school_admin to a school
-- UPDATE public.profiles
-- SET role = 'school_admin', school_id = (SELECT id FROM public.schools WHERE subdomain = 'pilot')
-- WHERE id = (SELECT id FROM auth.users WHERE email ILIKE 'admin@school.com' LIMIT 1);