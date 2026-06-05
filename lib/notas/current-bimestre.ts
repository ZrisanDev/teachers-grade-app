import type { Period } from './types';

/**
 * Returns the bimestre a given date falls in.
 *
 * Mapping (Peru school calendar):
 *   - January–February → 'B1'
 *   - March–April      → 'B2'
 *   - May–June         → 'B3'
 *   - July–December    → 'B4'
 *
 * Pure function. No side effects, no DB, no timezone math beyond what
 * `Date#getMonth` already does in the caller's local timezone.
 *
 * @param date - Any Date instance. Only the month is read.
 * @returns The Period for that month.
 */
export function currentBimestre(date: Date): Period {
  const month = date.getMonth() + 1; // getMonth is 0-indexed

  if (month <= 2) return 'B1';
  if (month <= 4) return 'B2';
  if (month <= 6) return 'B3';
  return 'B4';
}
