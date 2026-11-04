import { DEFAULT_EPSILON } from './constants';

/**
 * Error codes emitted when numerical or geometric inputs violate preconditions.
 */
export type MathErrorCode =
  | 'INVALID_NUMBER'
  | 'OUT_OF_RANGE'
  | 'INVALID_TOLERANCE'
  | 'DEGENERATE_GEOMETRY'
  | 'SINGULAR_MATRIX'
  | 'NO_INTERSECTION';

/**
 * Structured error thrown by `@euclid/math-core` functions when input validation
 * or geometric preconditions fail.
 */
export class MathValidationError extends Error {
  /** Machine-readable category of the validation failure. */
  public readonly code: MathErrorCode;

  /**
   * Creates a new `MathValidationError`.
   *
   * @param code - Machine-readable failure category.
   * @param message - Human-readable explanation of what failed validation.
   */
  public constructor(code: MathErrorCode, message: string) {
    super(message);
    this.name = 'MathValidationError';
    this.code = code;
    Object.setPrototypeOf(this, MathValidationError.prototype);
  }
}

/**
 * Ensures a numeric value is finite (neither `NaN`, `Infinity`, nor `-Infinity`).
 *
 * @param value - Value to validate.
 * @param label - Name of the parameter for descriptive error reporting.
 * @returns The validated finite number.
 * @throws {MathValidationError} When `value` is not a finite number.
 */
export function assertFiniteNumber(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new MathValidationError(
      'INVALID_NUMBER',
      `Expected "${label}" to be a finite number, received ${String(value)}.`,
    );
  }
  return value;
}

/**
 * Compares two finite numbers for approximate equality within a positive tolerance.
 *
 * @param a - First finite number.
 * @param b - Second finite number.
 * @param epsilon - Positive tolerance threshold (defaults to `1e-9`).
 * @returns `true` when `|a - b| <= epsilon`, otherwise `false`.
 * @throws {MathValidationError} When either value is non-finite or `epsilon` is invalid.
 */
export function nearlyEqual(a: number, b: number, epsilon: number = DEFAULT_EPSILON): boolean {
  assertFiniteNumber(a, 'a');
  assertFiniteNumber(b, 'b');
  if (!Number.isFinite(epsilon) || epsilon <= 0) {
    throw new MathValidationError(
      'INVALID_TOLERANCE',
      `Expected "epsilon" to be a positive finite number, received ${String(epsilon)}.`,
    );
  }
  return Math.abs(a - b) <= epsilon;
}
