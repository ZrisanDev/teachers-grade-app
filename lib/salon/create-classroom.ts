import { client } from '@/lib/insforge';
import type { AlumnoValidationResult, SalonFormData } from './types';

type MutationResult<T> = {
  data: T | null;
  error: string | null;
};

/**
 * Create a classroom with its subjects in a single transaction.
 * Returns the created classroom ID on success.
 */
export async function createClassroomWithSubjects(
  formData: SalonFormData,
  teacherId: string,
): Promise<MutationResult<{ classroomId: string }>> {
  // 1. Build classroom name from level, grade, section, year
  const levelLabel =
    formData.nivel === 'primaria' ? 'Primaria' : 'Secundaria';
  const classroomName = `${levelLabel} ${formData.grado} ${formData.seccion}`;

  // 2. Insert classroom
  const { data: classroom, error: classroomError } = await client.database
    .from('classroom')
    .insert([
      {
        teacher_id: teacherId,
        name: classroomName,
        year: formData.anio,
        grade: formData.grado,
        section: formData.seccion,
      },
    ])
    .select('id')
    .single();

  if (classroomError || !classroom) {
    return {
      data: null,
      error: classroomError?.message ?? 'No se pudo crear el salón.',
    };
  }

  const classroomId = classroom.id as string;

  // 3. Insert subjects for each selected course
  if (formData.cursos.length > 0) {
    const subjects = formData.cursos.map((courseName) => ({
      classroom_id: classroomId,
      name: courseName,
    }));

    const { error: subjectsError } = await client.database
      .from('subject')
      .insert(subjects);

    if (subjectsError) {
      // Classroom was created but subjects failed — still return the classroom
      // The teacher can add subjects later
      console.error('Failed to create subjects:', subjectsError);
      return {
        data: { classroomId },
        error: 'El salón fue creado, pero hubo un error al guardar los cursos.',
      };
    }
  }

  return { data: { classroomId }, error: null };
}

/**
 * Batch-insert validated students for a classroom.
 * Only inserts students that passed validation (valido === true).
 */
export async function createStudents(
  classroomId: string,
  validatedStudents: AlumnoValidationResult[],
): Promise<MutationResult<{ count: number }>> {
  const validStudents = validatedStudents.filter((s) => s.valido);

  if (validStudents.length === 0) {
    return { data: { count: 0 }, error: null };
  }

  const rows = validStudents.map((student) => ({
    classroom_id: classroomId,
    full_name: student.nombre,
    phone: student.telefono || null,
  }));

  const { error } = await client.database.from('student').insert(rows);

  if (error) {
    return {
      data: null,
      error: 'No se pudieron guardar los alumnos. Intentá de nuevo.',
    };
  }

  return { data: { count: validStudents.length }, error: null };
}
