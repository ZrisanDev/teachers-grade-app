// Types for the Notas (grade management) feature.

/**
 * The four bimestres (school terms) the app supports.
 *
 * B1 = Jan–Feb, B2 = Mar–Apr, B3 = May–Jun, B4 = Jul–Dec.
 */
export type Period = 'B1' | 'B2' | 'B3' | 'B4';

/**
 * The list of valid Period values. Useful for `IN` filters and validation
 * without hardcoding the literal tuple in multiple places.
 */
export const PERIODS: readonly Period[] = ['B1', 'B2', 'B3', 'B4'] as const;

/**
 * A validated grade value. Always finite and in the range [0, 20] after
 * passing through `validateGradeValue`. The compiler can't enforce the range,
 * so the value of this type should come from a validated source.
 */
export type GradeValue = number;

/** Raw row shape returned by the `grade` table. */
export interface GradeRow {
  id: string;
  student_id: string;
  subject_id: string;
  value: number;
  period: Period;
  observation: string | null;
  recorded_at: string;
}

/** Payload for upserting a single grade cell. */
export interface UpsertGradeInput {
  studentId: string;
  subjectId: string;
  period: Period;
  value: GradeValue;
}
