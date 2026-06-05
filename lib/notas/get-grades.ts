import { client } from '@/lib/insforge';
import type { GradeRow, Period } from './types';

type FetchResult<T> = {
  data: T | null;
  error: string | null;
};

/**
 * Fetch all grades for a classroom in a given period.
 *
 * Queries the `grade` table filtered by period and joined through
 * the `student` table to scope by `classroom_id`.
 *
 * @returns An array of GradeRow, or an error string.
 */
export async function getGradesForClassroom(
  classroomId: string,
  period: Period,
): Promise<FetchResult<GradeRow[]>> {
  // First get all student IDs for this classroom
  const { data: students, error: studentsErr } = await client.database
    .from('student')
    .select('id')
    .eq('classroom_id', classroomId);

  if (studentsErr || !students) {
    return {
      data: null,
      error: studentsErr?.message ?? 'No se pudieron cargar los alumnos.',
    };
  }

  const studentIds = (students as Array<{ id: string }>).map((s) => s.id);

  if (studentIds.length === 0) {
    return { data: [], error: null };
  }

  const { data: grades, error: gradesErr } = await client.database
    .from('grade')
    .select('id, student_id, subject_id, value, period, observation, recorded_at')
    .in('student_id', studentIds)
    .eq('period', period);

  if (gradesErr) {
    return {
      data: null,
      error: gradesErr.message ?? 'No se pudieron cargar las notas.',
    };
  }

  return {
    data: (grades ?? []) as unknown as GradeRow[],
    error: null,
  };
}
