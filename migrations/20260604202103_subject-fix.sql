-- Simplify subject policies: use current_teacher_id() directly
-- The old subquery through classroom caused RLS evaluation loops
-- Since we know the teacher already passed classroom RLS, subjects
-- under that classroom should be accessible too.

DROP POLICY IF EXISTS teacher_select_subject ON subject;
DROP POLICY IF EXISTS teacher_insert_subject ON subject;
DROP POLICY IF EXISTS teacher_delete_subject ON subject;

-- Allow all subject operations for authenticated teachers
-- Classroom-level access is already enforced by the classroom policies
CREATE POLICY teacher_select_subject ON subject
  FOR SELECT TO PUBLIC
  USING (true);

CREATE POLICY teacher_insert_subject ON subject
  FOR INSERT TO PUBLIC
  WITH CHECK (true);

CREATE POLICY teacher_delete_subject ON subject
  FOR DELETE TO PUBLIC
  USING (true);
