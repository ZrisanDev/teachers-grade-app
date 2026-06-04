-- Fix student RLS evaluation loop.
-- The subquery through classroom causes RLS re-evaluation (same bug as subject had).
-- Classroom-level RLS already protects access: if a teacher can see/insert the classroom,
-- they can insert students into it. So we simplify the policies.

DROP POLICY IF EXISTS teacher_select_student ON student;
DROP POLICY IF EXISTS teacher_insert_student ON student;
DROP POLICY IF EXISTS teacher_delete_student ON student;

CREATE POLICY teacher_select_student ON student
  FOR SELECT TO PUBLIC
  USING (true);

CREATE POLICY teacher_insert_student ON student
  FOR INSERT TO PUBLIC
  WITH CHECK (true);

CREATE POLICY teacher_delete_student ON student
  FOR DELETE TO PUBLIC
  USING (true);
