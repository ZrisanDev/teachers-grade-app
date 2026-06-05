import { client } from '@/lib/insforge';
import type { AttendanceRow, UpsertAttendanceInput } from './types';
import { validateStatus } from './validate-status';

type MutationResult<T> = {
  data: T | null;
  error: string | null;
};

/**
 * Upsert a single attendance record for (student, date).
 *
 * The DB-level conflict target is the existing UNIQUE index
 * `attendance_student_id_date_key` on `(student_id, date)`. PostgREST
 * takes the column names comma-separated.
 *
 * Validation runs before the network call. Any status that is not
 * `'Presente'`, `'Ausente'`, `null`, or `undefined` short-circuits with
 * `{ data: null, error }` and never touches the database.
 *
 * @param input - The attendance to upsert.
 * @returns The persisted row on success, or an error string.
 */
export async function upsertAttendance(
  input: UpsertAttendanceInput,
): Promise<MutationResult<AttendanceRow>> {
  if (!validateStatus(input.status)) {
    return {
      data: null,
      error: 'Estado de asistencia inválido.',
    };
  }

  const { data, error } = await client.database
    .from('attendance')
    .upsert(
      [
        {
          student_id: input.studentId,
          classroom_id: input.classroomId,
          date: input.date,
          status: input.status,
        },
      ],
      { onConflict: 'student_id,date' },
    )
    .select()
    .single();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? 'No se pudo guardar la asistencia.',
    };
  }

  return {
    data: data as unknown as AttendanceRow,
    error: null,
  };
}
