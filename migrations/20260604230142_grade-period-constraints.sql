-- F1.1: Add `period` column DEFAULT + CHECK + UNIQUE(student_id, subject_id, period)
--
-- The `period` column already exists on the `grade` table (varchar, NOT NULL,
-- no default). This migration tightens it:
--   1. De-dup existing rows that share (student_id, subject_id, period) so
--      the new UNIQUE constraint can be created.
--   2. Set DEFAULT 'B1' for new rows.
--   3. Add a CHECK constraint limiting values to the four bimestres.
--   4. Add UNIQUE (student_id, subject_id, period) to back the upsert
--      conflict target used by `lib/notas/upsert-grade.ts`.

-- 1. De-dup: keep the most recent row per (student_id, subject_id, period).
DELETE FROM grade a
USING grade b
WHERE a.student_id = b.student_id
  AND a.subject_id = b.subject_id
  AND a.period = b.period
  AND a.recorded_at < b.recorded_at;

-- 2. Default for future inserts.
ALTER TABLE grade
  ALTER COLUMN period SET DEFAULT 'B1';

-- 3. CHECK on allowed period values.
ALTER TABLE grade
  ADD CONSTRAINT grade_period_check
  CHECK (period IN ('B1', 'B2', 'B3', 'B4'));

-- 4. UNIQUE on (student_id, subject_id, period) — the upsert conflict key.
ALTER TABLE grade
  ADD CONSTRAINT grade_student_subject_period_unique
  UNIQUE (student_id, subject_id, period);
