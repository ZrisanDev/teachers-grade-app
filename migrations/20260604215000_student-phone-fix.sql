-- Fix student.phone column: drop and re-create so PostgREST picks it up in schema cache.
-- The column existed but PostgREST's cached schema did not include it (PGRST204).
-- Re-adding with explicit grants ensures the column is visible to the API.

ALTER TABLE student DROP COLUMN IF EXISTS phone;
ALTER TABLE student ADD COLUMN phone text;

-- Grant column-level permissions for anon and authenticated roles
GRANT SELECT (phone), INSERT (phone), UPDATE (phone) ON student TO anon, authenticated;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
