-- Helper view for class subjects in current academic year (per school)
BEGIN;

-- View to get class subjects for current academic year, simplifying client queries
-- Defaults to current active AY per school
CREATE OR REPLACE VIEW class_subjects_current_ay AS
SELECT 
  cs.id,
  cs.class_id,
  cs.subject_id,
  cs.academic_year_id,
  cs.is_elective,
  cs.elective_capacity,
  cs.created_at,
  cs.updated_at,
  c.school_id,
  c.name as class_name,
  c.grade_level,
  s.name as subject_name,
  s.code as subject_code,
  ay.name as academic_year_name
FROM class_subjects cs
JOIN classes c ON cs.class_id = c.id
JOIN subjects s ON cs.subject_id = s.id
JOIN academic_years ay ON cs.academic_year_id = ay.id
WHERE ay.is_active = true
  AND ay.school_id = c.school_id;

-- Grant access to authenticated users
GRANT SELECT ON class_subjects_current_ay TO authenticated;

-- Helper function: Get class subjects for a specific class in current AY
CREATE OR REPLACE FUNCTION get_class_subjects_current_ay(p_class_id uuid)
RETURNS TABLE (
  id uuid,
  class_id uuid,
  subject_id uuid,
  subject_name text,
  subject_code text,
  is_elective boolean,
  elective_capacity integer,
  academic_year_id uuid,
  academic_year_name text
)
LANGUAGE sql
STABLE
AS $$
  SELECT 
    cs.id,
    cs.class_id,
    cs.subject_id,
    cs.subject_name,
    cs.subject_code,
    cs.is_elective,
    cs.elective_capacity,
    cs.academic_year_id,
    cs.academic_year_name
  FROM class_subjects_current_ay cs
  WHERE cs.class_id = p_class_id
  ORDER BY cs.subject_name;
$$;

COMMIT;
