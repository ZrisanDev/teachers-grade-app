-- 1. Create helper function: resolves auth.uid() -> teacher.id
CREATE OR REPLACE FUNCTION public.current_teacher_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT id FROM teacher WHERE auth_user_id = auth.uid();
$$;

-- 2. Classroom RLS policies: teachers can only CRUD their own classrooms

-- Drop existing policies if any
DROP POLICY IF EXISTS teacher_select_classroom ON classroom;
DROP POLICY IF EXISTS teacher_insert_classroom ON classroom;
DROP POLICY IF EXISTS teacher_update_classroom ON classroom;
DROP POLICY IF EXISTS teacher_delete_classroom ON classroom;
DROP POLICY IF EXISTS classroom_all ON classroom;
DROP POLICY IF EXISTS classroom_authenticated_all ON classroom;
DROP POLICY IF EXISTS classroom_anon_all ON classroom;
DROP POLICY IF EXISTS classroom_authenticated ON classroom;

-- Create proper policies
CREATE POLICY teacher_select_classroom ON classroom
  FOR SELECT TO PUBLIC
  USING (teacher_id = current_teacher_id());

CREATE POLICY teacher_insert_classroom ON classroom
  FOR INSERT TO PUBLIC
  WITH CHECK (teacher_id = current_teacher_id());

CREATE POLICY teacher_update_classroom ON classroom
  FOR UPDATE TO PUBLIC
  USING (teacher_id = current_teacher_id());

CREATE POLICY teacher_delete_classroom ON classroom
  FOR DELETE TO PUBLIC
  USING (teacher_id = current_teacher_id());

-- 3. Restore foreign key if it was dropped
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'classroom_teacher_id_fkey'
  ) THEN
    ALTER TABLE classroom
      ADD CONSTRAINT classroom_teacher_id_fkey
      FOREIGN KEY (teacher_id) REFERENCES teacher(id) ON DELETE RESTRICT;
  END IF;
END $$;
