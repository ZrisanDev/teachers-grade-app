-- F1.3: Add RLS policy on `grade` using the project pattern (USING (true)).
--
-- The classroom table is the sole ownership gate (its RLS pins rows to the
-- current teacher via current_teacher_id()). Descendant tables — student,
-- subject, and now grade — use USING (true) WITH CHECK (true) to avoid
-- RLS evaluation loops that previous subquery-through-classroom attempts hit
-- (see migrations 20260604202103_subject-fix.sql and
-- 20260604215500_student-rls-fix.sql). Application-layer queries always
-- filter by classroom context, which is itself RLS-gated.
--
-- RLS is already enabled on `grade`; this migration only adds the policy.

DROP POLICY IF EXISTS grade_all_access ON grade;

CREATE POLICY grade_all_access ON grade
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);
