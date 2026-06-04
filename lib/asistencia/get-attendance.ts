import { client } from '@/lib/insforge';
import type { AttendanceRow } from './types';

type QueryResult<T> = {
  data: T | null;
  error: string | null;
};

/**
 * Fetch the attendance rows for a classroom on a specific date.
 *
 * Filters by `classroom_id` (the `attendance` table carries it directly,
 * unlike `grade` which is keyed by `student_id`). Returns all rows for
 * that date; the caller is expected to fold them into a
 * `Map<studentId, AttendanceStatus>` so absent students default to
 * `Presente`.
 *
 * @param classroomId - The classroom to scope the query to.
 * @param date - ISO date string 'YYYY-MM-DD'.
 * @returns The matching rows (possibly empty) or an error string.
 */
export async function getAttendanceForDate(
  classroomId: string,
  date: string,
): Promise<QueryResult<AttendanceRow[]>> {
  const { data, error } = await client.database
    .from('attendance')
    .select('*')
    .eq('classroom_id', classroomId)
    .eq('date', date);

  if (error) {
    return {
      data: null,
      error: error.message ?? 'No se pudo cargar la asistencia.',
    };
  }

  return { data: (data ?? []) as unknown as AttendanceRow[], error: null };
}
