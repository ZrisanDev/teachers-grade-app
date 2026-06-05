-- F1.3: Add RLS policy on `attendance` using the project pattern (USING (true)).
--
-- Same rationale as the grade RLS migration: classroom-level RLS is the
-- ownership gate, and descendant tables use USING (true) WITH CHECK (true)
-- to avoid evaluation loops. See
--   migrations/20260604202103_subject-fix.sql
--   migrations/20260604215500_student-rls-fix.sql
-- for the prior incidents that established this pattern.
--
-- RLS is already enabled on `attendance`; this migration only adds the policy.

DROP POLICY IF EXISTS attendance_all_access ON attendance;

CREATE POLICY attendance_all_access ON attendance
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);
