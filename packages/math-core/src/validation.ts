import { DEFAULT_EPSILON, MAX_COORDINATE_MAGNITUDE } from './constants';
import { assertFiniteNumber, MathValidationError } from './errors';

/**
 * Ensures a tolerance threshold is a positive finite number.
 *
 * @param epsilon - Tolerance threshold to check.
 * @param label - Parameter label used in error messages.
 * @returns The validated tolerance value.
 * @throws {MathValidationError} When `epsilon` is non-finite or not strictly positive.
 */
export function assertValidTolerance(
  epsilon: number = DEFAULT_EPSILON,
  label: string = 'epsilon',
): number {
  if (!Number.isFinite(epsilon) || epsilon <= 0) {
    throw new MathValidationError(
      'INVALID_TOLERANCE',
      `Expected "${label}" to be a positive finite number, received ${String(epsilon)}.`,
    );
  }
  return epsilon;
}

/**
 * Ensures a numeric coordinate is finite and within `[-maxMagnitude, maxMagnitude]`.
 *
 * @param value - Coordinate value to validate.
 * @param label - Parameter label used in error messages.
 * @param maxMagnitude - Maximum allowed absolute value (defaults to {@link MAX_COORDINATE_MAGNITUDE}).
 * @returns The validated coordinate value.
 * @throws {MathValidationError} When `value` is non-finite, `maxMagnitude` is invalid, or the bound is exceeded.
 */
export function assertCoordinate(
  value: number,
  label: string,
  maxMagnitude: number = MAX_COORDINATE_MAGNITUDE,
): number {
  assertFiniteNumber(value, label);
  assertValidTolerance(maxMagnitude, 'maxMagnitude');
  if (Math.abs(value) > maxMagnitude) {
    throw new MathValidationError(
      'OUT_OF_RANGE',
      `Expected "${label}" to satisfy |${label}| <= ${String(maxMagnitude)}, received ${String(value)}.`,
    );
  }
  return value;
}

/**
 * Ensures a numeric value is finite and strictly greater than `epsilon` (or `0`).
 *
 * @param value - Numeric value to validate.
 * @param label - Parameter label used in error messages.
 * @param minExclusive - Exclusive lower bound (defaults to `0`).
 * @returns The validated strictly positive number.
 * @throws {MathValidationError} When `value` is non-finite or `<= minExclusive`.
 */
export function assertPositiveNumber(
  value: number,
  label: string,
  minExclusive: number = 0,
): number {
  assertFiniteNumber(value, label);
  assertFiniteNumber(minExclusive, 'minExclusive');
  if (value <= minExclusive) {
    throw new MathValidationError(
      'OUT_OF_RANGE',
      `Expected "${label}" to be greater than ${String(minExclusive)}, received ${String(value)}.`,
    );
  }
  return value;
}

/**
 * Ensures a numeric value is finite and greater than or equal to zero.
 *
 * @param value - Numeric value to validate.
 * @param label - Parameter label used in error messages.
 * @returns The validated non-negative number.
 * @throws {MathValidationError} When `value` is non-finite or negative.
 */
export function assertNonNegativeNumber(value: number, label: string): number {
  assertFiniteNumber(value, label);
  if (value < 0) {
    throw new MathValidationError(
      'OUT_OF_RANGE',
      `Expected "${label}" to be non-negative, received ${String(value)}.`,
    );
  }
  return value;
}
