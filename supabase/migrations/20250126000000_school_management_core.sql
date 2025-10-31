-- ============================================================================
-- Multi-Tenant School Management Schema
-- Core tables for school, classes, sections, subjects, and enrollments
-- ============================================================================

BEGIN;

-- ============================================================================
-- SCHOOLS (Multi-tenancy root)
-- Modify existing table if it exists, or create new one
-- ============================================================================

DO $$ 
BEGIN
  -- Create schools table if it doesn't exist
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'schools') THEN
    CREATE TABLE schools (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      code text NOT NULL UNIQUE,
      address text,
      phone text,
      email text,
      logo_url text,
      status text NOT NULL DEFAULT 'active' 
        CHECK (status IN ('active', 'suspended', 'inactive')),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  END IF;

  -- Add columns if they don't exist
  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'code') THEN
    ALTER TABLE schools ADD COLUMN code text NOT NULL DEFAULT 'SCH' || floor(random() * 10000)::text;
    ALTER TABLE schools ADD CONSTRAINT schools_code_unique UNIQUE (code);
  END IF;

  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'address') THEN
    ALTER TABLE schools ADD COLUMN address text;
  END IF;

  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'phone') THEN
    ALTER TABLE schools ADD COLUMN phone text;
  END IF;

  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'email') THEN
    ALTER TABLE schools ADD COLUMN email text;
  END IF;

  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'logo_url') THEN
    ALTER TABLE schools ADD COLUMN logo_url text;
  END IF;

  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'status') THEN
    ALTER TABLE schools ADD COLUMN status text NOT NULL DEFAULT 'active' 
      CHECK (status IN ('active', 'suspended', 'inactive'));
  END IF;
END $$;

-- ============================================================================
-- ACADEMIC YEARS
-- ============================================================================

CREATE TABLE IF NOT EXISTS academic_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (start_date < end_date)
);

-- Only create the unique index if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename = 'academic_years' 
    AND indexname = 'ux_academic_years_active_one'
  ) THEN
    CREATE UNIQUE INDEX ux_academic_years_active_one 
      ON academic_years (is_active) WHERE is_active;
  END IF;
END $$;

-- ============================================================================
-- CLASSES (Grades 1-12 per school)
-- ============================================================================

CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  grade_level integer NOT NULL CHECK (grade_level >= 1 AND grade_level <= 12),
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_classes_school_grade UNIQUE (school_id, grade_level)
);

CREATE INDEX IF NOT EXISTS idx_classes_school ON classes(school_id);
CREATE INDEX IF NOT EXISTS idx_classes_grade ON classes(grade_level);

-- ============================================================================
-- SECTIONS (Class divisions: A, B, C)
-- ============================================================================

CREATE TABLE IF NOT EXISTS sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 30 CHECK (capacity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_sections_class_name UNIQUE (class_id, name)
);

CREATE INDEX IF NOT EXISTS idx_sections_class_id ON sections(class_id);

-- ============================================================================
-- SUBJECTS (Per school to avoid code conflicts)
-- ============================================================================

CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_subjects_school_code UNIQUE (school_id, code)
);

CREATE INDEX IF NOT EXISTS idx_subjects_school ON subjects(school_id);
CREATE INDEX IF NOT EXISTS idx_subjects_status ON subjects(status) WHERE status = 'active';

-- ============================================================================
-- CLASS SUBJECTS (Subjects offered to a class for an academic year)
-- Same subjects across all sections of a class
-- ============================================================================

CREATE TABLE IF NOT EXISTS class_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  is_elective boolean NOT NULL DEFAULT false,
  elective_capacity integer CHECK (elective_capacity IS NULL OR elective_capacity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_class_subjects_unique UNIQUE (class_id, subject_id, academic_year_id),
  CONSTRAINT check_elective_capacity CHECK (
    (is_elective = false AND elective_capacity IS NULL) OR
    (is_elective = true)
  )
);

CREATE INDEX IF NOT EXISTS idx_class_subjects_class ON class_subjects(class_id);
CREATE INDEX IF NOT EXISTS idx_class_subjects_subject ON class_subjects(subject_id);
CREATE INDEX IF NOT EXISTS idx_class_subjects_ay ON class_subjects(academic_year_id);
CREATE INDEX IF NOT EXISTS idx_class_subjects_elective ON class_subjects(is_elective) WHERE is_elective = true;

-- ============================================================================
-- SECTION SUBJECTS (Teacher assignment per section)
-- Different teachers can teach the same subject in different sections
-- ============================================================================

CREATE TABLE IF NOT EXISTS section_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  class_subject_id uuid NOT NULL REFERENCES class_subjects(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_section_subjects_unique UNIQUE (section_id, class_subject_id)
);

CREATE INDEX IF NOT EXISTS idx_section_subjects_section ON section_subjects(section_id);
CREATE INDEX IF NOT EXISTS idx_section_subjects_class_subject ON section_subjects(class_subject_id);
CREATE INDEX IF NOT EXISTS idx_section_subjects_teacher ON section_subjects(teacher_id);

-- ============================================================================
-- STUDENT ENROLLMENTS (Student -> Section for an academic year)
-- ============================================================================

CREATE TABLE IF NOT EXISTS student_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  section_id uuid NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  enrollment_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'transferred', 'withdrawn', 'graduated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_student_enrollment_year UNIQUE (student_id, academic_year_id)
);

CREATE INDEX IF NOT EXISTS idx_student_enrollments_student ON student_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_section ON student_enrollments(section_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_ay ON student_enrollments(academic_year_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_status ON student_enrollments(status) WHERE status = 'active';

-- ============================================================================
-- STUDENT SUBJECT ENROLLMENTS (For electives or explicit tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS student_subject_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_subject_id uuid NOT NULL REFERENCES class_subjects(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'dropped', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_student_subject_enrollment UNIQUE (student_id, class_subject_id, academic_year_id)
);

CREATE INDEX IF NOT EXISTS idx_sse_student ON student_subject_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_sse_class_subject ON student_subject_enrollments(class_subject_id);
CREATE INDEX IF NOT EXISTS idx_sse_ay ON student_subject_enrollments(academic_year_id);
CREATE INDEX IF NOT EXISTS idx_sse_status ON student_subject_enrollments(status) WHERE status = 'active';

-- ============================================================================
-- CREATE ALL INDEXES AFTER TABLE CREATION
-- ============================================================================

DO $$
BEGIN
  -- Create index on schools.status if it doesn't exist
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'status') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_indexes 
      WHERE schemaname = 'public' 
      AND tablename = 'schools' 
      AND indexname = 'idx_schools_status'
    ) THEN
      CREATE INDEX idx_schools_status ON schools(status) WHERE status = 'active';
    END IF;
  END IF;
END $$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Multi-tenancy enforcement
-- ============================================================================

ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE section_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_subject_enrollments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "schools_select_policy" ON schools;
DROP POLICY IF EXISTS "schools_manage_superadmin" ON schools;
DROP POLICY IF EXISTS "academic_years_select_all" ON academic_years;
DROP POLICY IF EXISTS "academic_years_manage_superadmin" ON academic_years;
DROP POLICY IF EXISTS "classes_select_policy" ON classes;
DROP POLICY IF EXISTS "classes_manage_policy" ON classes;
DROP POLICY IF EXISTS "sections_select_policy" ON sections;
DROP POLICY IF EXISTS "sections_manage_policy" ON sections;
DROP POLICY IF EXISTS "subjects_select_policy" ON subjects;
DROP POLICY IF EXISTS "subjects_manage_policy" ON subjects;
DROP POLICY IF EXISTS "class_subjects_select_policy" ON class_subjects;
DROP POLICY IF EXISTS "class_subjects_manage_policy" ON class_subjects;
DROP POLICY IF EXISTS "section_subjects_select_policy" ON section_subjects;
DROP POLICY IF EXISTS "section_subjects_manage_policy" ON section_subjects;
DROP POLICY IF EXISTS "student_enrollments_select_policy" ON student_enrollments;
DROP POLICY IF EXISTS "student_enrollments_manage_policy" ON student_enrollments;
DROP POLICY IF EXISTS "student_subject_enrollments_select_policy" ON student_subject_enrollments;
DROP POLICY IF EXISTS "student_subject_enrollments_manage_policy" ON student_subject_enrollments;

-- Schools policies
CREATE POLICY "schools_select_policy" ON schools
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND (role = 'superadmin' OR school_id = schools.id)
    )
  );

CREATE POLICY "schools_manage_superadmin" ON schools
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'superadmin'
    )
  );

-- Academic years policies (global, not tenant-specific)
CREATE POLICY "academic_years_select_all" ON academic_years
  FOR SELECT USING (true);

CREATE POLICY "academic_years_manage_superadmin" ON academic_years
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'superadmin'
    )
  );

-- Classes policies
CREATE POLICY "classes_select_policy" ON classes
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "classes_manage_policy" ON classes
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('superadmin', 'school_admin')
    )
  );

-- Sections policies
CREATE POLICY "sections_select_policy" ON sections
  FOR SELECT USING (
    class_id IN (
      SELECT c.id FROM classes c
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "sections_manage_policy" ON sections
  FOR ALL USING (
    class_id IN (
      SELECT c.id FROM classes c
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid() 
      AND p.role IN ('superadmin', 'school_admin')
    )
  );

-- Subjects policies
CREATE POLICY "subjects_select_policy" ON subjects
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "subjects_manage_policy" ON subjects
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('superadmin', 'school_admin')
    )
  );

-- Class subjects policies
CREATE POLICY "class_subjects_select_policy" ON class_subjects
  FOR SELECT USING (
    class_id IN (
      SELECT c.id FROM classes c
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "class_subjects_manage_policy" ON class_subjects
  FOR ALL USING (
    class_id IN (
      SELECT c.id FROM classes c
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid() 
      AND p.role IN ('superadmin', 'school_admin')
    )
  );

-- Section subjects policies
CREATE POLICY "section_subjects_select_policy" ON section_subjects
  FOR SELECT USING (
    section_id IN (
      SELECT s.id FROM sections s
      JOIN classes c ON c.id = s.class_id
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "section_subjects_manage_policy" ON section_subjects
  FOR ALL USING (
    section_id IN (
      SELECT s.id FROM sections s
      JOIN classes c ON c.id = s.class_id
      JOIN profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid() 
      AND p.role IN ('superadmin', 'school_admin')
    )
  );

-- Student enrollments policies
CREATE POLICY "student_enrollments_select_policy" ON student_enrollments
  FOR SELECT USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role IN ('teacher', 'school_admin', 'superadmin')
      AND p.school_id IN (
        SELECT school_id FROM profiles WHERE id = student_enrollments.student_id
      )
    )
  );

CREATE POLICY "student_enrollments_manage_policy" ON student_enrollments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role IN ('school_admin', 'superadmin')
      AND p.school_id IN (
        SELECT school_id FROM profiles WHERE id = student_enrollments.student_id
      )
    )
  );

-- Student subject enrollments policies
CREATE POLICY "student_subject_enrollments_select_policy" ON student_subject_enrollments
  FOR SELECT USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role IN ('teacher', 'school_admin', 'superadmin')
      AND p.school_id IN (
        SELECT school_id FROM profiles WHERE id = student_subject_enrollments.student_id
      )
    )
  );

CREATE POLICY "student_subject_enrollments_manage_policy" ON student_subject_enrollments
  FOR ALL USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.role IN ('school_admin', 'superadmin')
      AND p.school_id IN (
        SELECT school_id FROM profiles WHERE id = student_subject_enrollments.student_id
      )
    )
  );

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Get current active academic year
CREATE OR REPLACE FUNCTION get_current_academic_year_id()
RETURNS uuid 
LANGUAGE sql 
STABLE 
AS $$
  SELECT id FROM academic_years
  WHERE is_active = true
  LIMIT 1;
$$;

-- Get available seats for an elective (computed to avoid drift)
CREATE OR REPLACE FUNCTION get_elective_seats_available(p_class_subject_id uuid)
RETURNS integer 
LANGUAGE sql 
STABLE 
AS $$
  SELECT 
    CASE 
      WHEN cs.elective_capacity IS NULL THEN NULL
      ELSE cs.elective_capacity - COALESCE(COUNT(sse.id)::integer, 0)
    END
  FROM class_subjects cs
  LEFT JOIN student_subject_enrollments sse 
    ON sse.class_subject_id = cs.id 
    AND sse.status = 'active'
  WHERE cs.id = p_class_subject_id
  GROUP BY cs.id, cs.elective_capacity;
$$;

-- Get student's current section info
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
    AND se.academic_year_id = get_current_academic_year_id()
  LIMIT 1;
$$;

-- Get teacher's assigned sections and subjects
CREATE OR REPLACE FUNCTION get_teacher_assignments(p_teacher_id uuid)
RETURNS TABLE (
  section_id uuid,
  section_name text,
  class_id uuid,
  class_name text,
  grade_level integer,
  subject_id uuid,
  subject_name text,
  subject_code text,
  is_elective boolean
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
    sub.id,
    sub.name,
    sub.code,
    cs.is_elective
  FROM section_subjects ss
  JOIN sections s ON ss.section_id = s.id
  JOIN classes c ON s.class_id = c.id
  JOIN class_subjects cs ON ss.class_subject_id = cs.id
  JOIN subjects sub ON cs.subject_id = sub.id
  WHERE ss.teacher_id = p_teacher_id
  ORDER BY c.grade_level, s.name, sub.name;
$$;

-- Get all subjects for a section (with teacher info)
CREATE OR REPLACE FUNCTION get_section_subjects_with_teachers(p_section_id uuid)
RETURNS TABLE (
  subject_id uuid,
  subject_name text,
  subject_code text,
  is_elective boolean,
  teacher_id uuid,
  teacher_name text,
  teacher_email text
) 
LANGUAGE sql 
STABLE 
AS $$
  SELECT 
    sub.id,
    sub.name,
    sub.code,
    cs.is_elective,
    p.id,
    p.full_name,
    u.email
  FROM section_subjects ss
  JOIN class_subjects cs ON ss.class_subject_id = cs.id
  JOIN subjects sub ON cs.subject_id = sub.id
  LEFT JOIN profiles p ON ss.teacher_id = p.id
  LEFT JOIN auth.users u ON p.id = u.id
  WHERE ss.section_id = p_section_id
  ORDER BY sub.name;
$$;

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger only if the table has updated_at column
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'updated_at') THEN
    DROP TRIGGER IF EXISTS update_schools_updated_at ON schools;
    CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_academic_years_updated_at ON academic_years;
CREATE TRIGGER update_academic_years_updated_at BEFORE UPDATE ON academic_years
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_classes_updated_at ON classes;
CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sections_updated_at ON sections;
CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_subjects_updated_at ON subjects;
CREATE TRIGGER update_subjects_updated_at BEFORE UPDATE ON subjects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_class_subjects_updated_at ON class_subjects;
CREATE TRIGGER update_class_subjects_updated_at BEFORE UPDATE ON class_subjects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_section_subjects_updated_at ON section_subjects;
CREATE TRIGGER update_section_subjects_updated_at BEFORE UPDATE ON section_subjects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_student_enrollments_updated_at ON student_enrollments;
CREATE TRIGGER update_student_enrollments_updated_at BEFORE UPDATE ON student_enrollments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_student_subject_enrollments_updated_at ON student_subject_enrollments;
CREATE TRIGGER update_student_subject_enrollments_updated_at BEFORE UPDATE ON student_subject_enrollments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;
