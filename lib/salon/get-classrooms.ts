import { client } from '@/lib/insforge';

export interface ClassroomWithCounts {
  id: string;
  name: string;
  year: number;
  grade: string;
  section: string | null;
  is_active: boolean;
  created_at: string;
  student_count: number;
  subject_count: number;
}

/**
 * Fetch all active classrooms for a teacher, with student and subject counts.
 */
export async function getClassroomsByTeacher(
  teacherId: string,
): Promise<{ data: ClassroomWithCounts[] | null; error: string | null }> {
  // Fetch classrooms
  const { data: classrooms, error: classroomError } = await client.database
    .from('classroom')
    .select('*')
    .eq('teacher_id', teacherId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (classroomError || !classrooms) {
    return {
      data: null,
      error: classroomError?.message ?? 'No se pudieron cargar los salones.',
    };
  }

  if (classrooms.length === 0) {
    return { data: [], error: null };
  }

  // Fetch student counts
  const classroomIds = classrooms.map((c) => c.id);
  const { data: students } = await client.database
    .from('student')
    .select('classroom_id')
    .in('classroom_id', classroomIds);

  // Fetch subject counts
  const { data: subjects } = await client.database
    .from('subject')
    .select('classroom_id')
    .in('classroom_id', classroomIds);

  // Count by classroom_id
  const studentCounts = new Map<string, number>();
  for (const s of students ?? []) {
    const id = s.classroom_id as string;
    studentCounts.set(id, (studentCounts.get(id) ?? 0) + 1);
  }

  const subjectCounts = new Map<string, number>();
  for (const s of subjects ?? []) {
    const id = s.classroom_id as string;
    subjectCounts.set(id, (subjectCounts.get(id) ?? 0) + 1);
  }

  // Merge
  const result: ClassroomWithCounts[] = classrooms.map((c) => ({
    id: c.id as string,
    name: c.name as string,
    year: c.year as number,
    grade: c.grade as string,
    section: (c.section as string) ?? null,
    is_active: c.is_active as boolean,
    created_at: c.created_at as string,
    student_count: studentCounts.get(c.id as string) ?? 0,
    subject_count: subjectCounts.get(c.id as string) ?? 0,
  }));

  return { data: result, error: null };
}
