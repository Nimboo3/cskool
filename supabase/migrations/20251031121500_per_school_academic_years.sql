-- Per-school academic years migration
BEGIN;

-- 1) Add school_id to academic_years (nullable for existing rows)
ALTER TABLE academic_years
  ADD COLUMN IF NOT EXISTS school_id uuid REFERENCES schools(id) ON DELETE CASCADE;

-- 2) Create per-school unique active constraint (drop global unique index if exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND tablename = 'academic_years' AND indexname = 'ux_academic_years_active_one'
  ) THEN
    DROP INDEX ux_academic_years_active_one;
  END IF;
END $$;

-- Allow only one active academic year per school (school-scoped)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND tablename = 'academic_years' AND indexname = 'ux_academic_years_active_one_per_school'
  ) THEN
    CREATE UNIQUE INDEX ux_academic_years_active_one_per_school 
      ON academic_years (school_id, is_active) WHERE is_active;
  END IF;
END $$;

-- Optional: ensure names are unique per school (not globally)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ux_academic_years_school_name'
  ) THEN
    ALTER TABLE academic_years
      ADD CONSTRAINT ux_academic_years_school_name UNIQUE (school_id, name);
  END IF;
END $$;

-- 3) Update RLS policies for academic_years
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "academic_years_select_all" ON academic_years;
DROP POLICY IF EXISTS "academic_years_manage_superadmin" ON academic_years;

-- Superadmin: full access
CREATE POLICY "academic_years_manage_superadmin" ON academic_years
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'superadmin'
    )
  );

-- Tenant read access: users can read AYs for their school
CREATE POLICY "academic_years_select_school" ON academic_years
  FOR SELECT USING (
    school_id IS NULL OR
    school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
  );

-- School admin manage own school's AYs
CREATE POLICY "academic_years_manage_school_admin" ON academic_years
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('school_admin')
    )
  );

-- 4) Helper function (school-scoped)
CREATE OR REPLACE FUNCTION get_current_academic_year_id(p_school_id uuid)
RETURNS uuid 
LANGUAGE sql 
STABLE 
AS $$
  SELECT id FROM academic_years
  WHERE is_active = true AND school_id = p_school_id
  LIMIT 1;
$$;

-- 5) Update dependent functions to avoid global AY assumption
-- get_student_current_section: use active AY by the class's school
CREATE OR REPLACE FUNCTION get_student_current_section(p_student_id uuid)
RETURNS TABLE (
  section_id uuid,
  section_name text,
  class_id uuid,
  class_name text,
  grade_level integer,
  school_id uuid
) 
LANGUAGE sql 
STABLE 
AS $$
  SELECT 
    s.id,
    s.name,
    c.id,
    c.name,
    c.grade_level,
    c.school_id
  FROM student_enrollments se
  JOIN sections s ON se.section_id = s.id
  JOIN classes c ON s.class_id = c.id
  WHERE se.student_id = p_student_id
    AND se.status = 'active'
    AND se.academic_year_id = (
      SELECT ay.id FROM academic_years ay
      WHERE ay.is_active = true AND ay.school_id = c.school_id
      LIMIT 1
    )
  LIMIT 1;
$$;

COMMIT;
