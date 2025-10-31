-- Sprint 3 integrity constraints and validations
BEGIN;

-- 1) Prevent overlapping academic years per school ONLY for active years
CREATE OR REPLACE FUNCTION check_academic_year_overlap()
RETURNS TRIGGER AS $$
DECLARE
  v_exists boolean;
BEGIN
  -- Skip if school_id is null (legacy/global rows) or dates are null
  IF NEW.school_id IS NULL OR NEW.start_date IS NULL OR NEW.end_date IS NULL THEN
    RETURN NEW;
  END IF;

  -- Validate start < end
  IF NEW.start_date >= NEW.end_date THEN
    RAISE EXCEPTION 'start_date must be before end_date';
  END IF;

  -- Only check for overlap if the academic year is active
  IF NEW.is_active THEN
    -- Check for overlap with other active years in the same school (inclusive bounds)
    SELECT EXISTS (
      SELECT 1 FROM academic_years ay
      WHERE ay.school_id = NEW.school_id
        AND ay.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
        AND ay.is_active = true
        AND daterange(ay.start_date, ay.end_date, '[]') && daterange(NEW.start_date, NEW.end_date, '[]')
    ) INTO v_exists;

    IF v_exists THEN
      RAISE EXCEPTION 'Active academic year dates overlap with another active year for this school';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_ay_overlap_insupd ON academic_years;
CREATE TRIGGER trg_check_ay_overlap_insupd
BEFORE INSERT OR UPDATE ON academic_years
FOR EACH ROW EXECUTE FUNCTION check_academic_year_overlap();

-- 2) Validate section_subjects.teacher_id refers to a teacher in the same school as the section
CREATE OR REPLACE FUNCTION validate_section_subject_teacher()
RETURNS TRIGGER AS $$
DECLARE
  v_teacher_school uuid;
  v_teacher_role text;
  v_section_school uuid;
BEGIN
  -- Allow unassigned teacher (nullable)
  IF NEW.teacher_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Fetch teacher role and school
  SELECT p.school_id, p.role INTO v_teacher_school, v_teacher_role
  FROM profiles p
  WHERE p.id = NEW.teacher_id;

  IF v_teacher_role IS NULL THEN
    RAISE EXCEPTION 'Teacher profile not found';
  END IF;
  IF v_teacher_role <> 'teacher' THEN
    RAISE EXCEPTION 'Assigned user must have role=teacher';
  END IF;

  -- Fetch section's school via class
  SELECT c.school_id INTO v_section_school
  FROM sections s
  JOIN classes c ON c.id = s.class_id
  WHERE s.id = NEW.section_id;

  IF v_section_school IS NULL THEN
    RAISE EXCEPTION 'Section not found or class has no school';
  END IF;

  IF v_teacher_school IS DISTINCT FROM v_section_school THEN
    RAISE EXCEPTION 'Teacher must belong to the same school as the section';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_section_subject_teacher ON section_subjects;
CREATE TRIGGER trg_validate_section_subject_teacher
BEFORE INSERT OR UPDATE OF teacher_id, section_id ON section_subjects
FOR EACH ROW EXECUTE FUNCTION validate_section_subject_teacher();

COMMIT;
