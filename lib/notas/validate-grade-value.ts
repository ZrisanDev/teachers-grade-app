/**
 * Type guard for a valid grade value.
 *
 * A valid value is:
 *   - a `number` (not a string, not NaN, not Infinity/-Infinity)
 *   - in the inclusive range [0, 20]
 *
 * Decimals are allowed (e.g. 14.5).
 *
 * @param value - Unknown value to test.
 * @returns `true` if `value` is a finite number in [0, 20], otherwise `false`.
 */
export function validateGradeValue(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 20
  );
}
