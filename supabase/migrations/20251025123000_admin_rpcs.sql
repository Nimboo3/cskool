-- Admin RPCs and supporting helpers
-- Date: 2025-10-25
-- Safe, idempotent additions for superadmin-driven mutations

-- 1) Helper: require_superadmin() – aborts if caller isn’t superadmin
CREATE OR REPLACE FUNCTION public.require_superadmin()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'superadmin'
  ) THEN
    RAISE EXCEPTION 'forbidden: superadmin only';
  END IF;
END;
$$;

-- 2) Generic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply (idempotent) to schools and profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_schools_set_updated_at'
  ) THEN
    CREATE TRIGGER trg_schools_set_updated_at
    BEFORE UPDATE ON public.schools
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_profiles_set_updated_at'
  ) THEN
    CREATE TRIGGER trg_profiles_set_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END$$;

-- 3) Subdomain quality improvements
-- Case-insensitive uniqueness for non-null subdomains
CREATE UNIQUE INDEX IF NOT EXISTS idx_schools_subdomain_ci
ON public.schools (LOWER(subdomain))
WHERE subdomain IS NOT NULL;

-- Format constraint: lowercase alnum + hyphen, no leading/trailing hyphen
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'schools_subdomain_format_chk'
  ) THEN
    ALTER TABLE public.schools
    ADD CONSTRAINT schools_subdomain_format_chk
    CHECK (
      subdomain IS NULL OR
      subdomain ~ '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
    );
  END IF;
END$$;

-- ============================
-- Admin RPCs (all SECURITY DEFINER)
-- ============================

-- Create a school
CREATE OR REPLACE FUNCTION public.admin_create_school(
  p_name text,
  p_subdomain text DEFAULT NULL
)
RETURNS public.schools
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.schools;
  v_sub text;
BEGIN
  PERFORM public.require_superadmin();

  -- Normalize subdomain
  v_sub := CASE WHEN p_subdomain IS NULL OR btrim(p_subdomain) = '' THEN NULL
                ELSE LOWER(btrim(p_subdomain)) END;

  INSERT INTO public.schools (name, subdomain)
  VALUES (btrim(p_name), v_sub)
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

-- Activate/deactivate a school
CREATE OR REPLACE FUNCTION public.admin_set_school_active(
  p_school_id uuid,
  p_is_active boolean
)
RETURNS public.schools
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.schools;
BEGIN
  PERFORM public.require_superadmin();

  UPDATE public.schools
  SET is_active = COALESCE(p_is_active, false)
  WHERE id = p_school_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'school not found';
  END IF;

  RETURN v_row;
END;
$$;

-- Update a user's role
CREATE OR REPLACE FUNCTION public.admin_update_profile_role(
  p_user_id uuid,
  p_new_role public.user_role
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.profiles;
BEGIN
  PERFORM public.require_superadmin();

  UPDATE public.profiles
  SET role = p_new_role
  WHERE id = p_user_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'profile not found';
  END IF;

  RETURN v_row;
END;
$$;

-- Assign or clear user's school
CREATE OR REPLACE FUNCTION public.admin_assign_user_school(
  p_user_id uuid,
  p_school_id uuid
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.profiles;
BEGIN
  PERFORM public.require_superadmin();

  UPDATE public.profiles
  SET school_id = p_school_id
  WHERE id = p_user_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'profile not found';
  END IF;

  RETURN v_row;
END;
$$;

-- ============================
-- Permissions
-- ============================
REVOKE ALL ON FUNCTION
  public.admin_create_school(text, text),
  public.admin_set_school_active(uuid, boolean),
  public.admin_update_profile_role(uuid, public.user_role),
  public.admin_assign_user_school(uuid, uuid)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION
  public.admin_create_school(text, text),
  public.admin_set_school_active(uuid, boolean),
  public.admin_update_profile_role(uuid, public.user_role),
  public.admin_assign_user_school(uuid, uuid)
TO authenticated;
