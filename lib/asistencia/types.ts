// Types for the Asistencia (attendance) feature.

/**
 * The two possible attendance statuses plus a "no record" sentinel.
 *
 * `null` represents a student who has no row in the `attendance` table
 * for the queried date; the UI treats that as a default `Presente` that
 * gets persisted on the first toggle.
 */
export type AttendanceStatus = 'Presente' | 'Ausente' | null;

/** Raw row shape returned by the `attendance` table. */
export interface AttendanceRow {
  id: string;
  student_id: string;
  classroom_id: string;
  date: string; // ISO date 'YYYY-MM-DD'
  status: 'Presente' | 'Ausente';
  recorded_at: string;
}

/** Payload for upserting a single attendance record. */
export interface UpsertAttendanceInput {
  studentId: string;
  classroomId: string;
  date: string; // ISO date 'YYYY-MM-DD'
  status: 'Presente' | 'Ausente';
}
