import { client } from '@/lib/insforge';
import type { GradeRow, UpsertGradeInput } from './types';
import { validateGradeValue } from './validate-grade-value';

type MutationResult<T> = {
  data: T | null;
  error: string | null;
};

/**
 * Upsert a single grade for (student, subject, period).
 *
 * The DB-level conflict target is the UNIQUE constraint
 * `grade_student_subject_period_unique` added in migration
 * `20260604230142_grade-period-constraints.sql`. PostgREST's
 * `on_conflict` parameter takes the column names of that constraint
 * separated by commas.
 *
 * Validation runs before the network call. If the value is out of range,
 * non-finite, or not a number, the function short-circuits with
 * `{ data: null, error }` and never touches the database.
 *
 * @param input - The grade to upsert. `value` is validated against [0, 20].
 * @returns The persisted row on success, or an error string.
 */
export async function upsertGrade(
  input: UpsertGradeInput,
): Promise<MutationResult<GradeRow>> {
  if (!validateGradeValue(input.value)) {
    return {
      data: null,
      error: 'La nota debe ser un número entre 0 y 20.',
    };
  }

  const { data, error } = await client.database
    .from('grade')
    .upsert(
      [
        {
          student_id: input.studentId,
          subject_id: input.subjectId,
          period: input.period,
          value: input.value,
        },
      ],
      { onConflict: 'student_id,subject_id,period' },
    )
    .select()
    .single();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? 'No se pudo guardar la nota.',
    };
  }

  return {
    data: data as unknown as GradeRow,
    error: null,
  };
}
