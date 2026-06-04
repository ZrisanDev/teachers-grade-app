import type { AttendanceStatus } from './types';

/**
 * Type guard for a valid attendance status.
 *
 * Accepts:
 *   - `'Presente'`
 *   - `'Ausente'`
 *   - `null` and `undefined` (both mean "no record", which the UI
 *     renders as the default `Presente`).
 *
 * Rejects any other string (e.g. `'Tarde'`) or non-string value.
 *
 * @param value - Unknown value to test.
 * @returns `true` if `value` is a valid `AttendanceStatus`.
 */
export function validateStatus(value: unknown): value is AttendanceStatus {
  if (value === null || value === undefined) return true;
  return value === 'Presente' || value === 'Ausente';
}
