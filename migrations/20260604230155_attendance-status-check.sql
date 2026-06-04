-- F1.2: Add CHECK constraint on attendance.status
--
-- Restricts the status column to {'Presente', 'Ausente'} (or NULL, to keep
-- the column nullable in future migrations). The column is currently NOT NULL
-- with no default, so the IS NULL OR ... form is a no-op today and matches
-- the spec verbatim.

ALTER TABLE attendance
  ADD CONSTRAINT attendance_status_check
  CHECK (status IS NULL OR status IN ('Presente', 'Ausente'));
