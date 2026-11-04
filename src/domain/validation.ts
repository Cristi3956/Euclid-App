/**
 * Non-throwing validation primitives shared across the Domain tier.
 * Returning structured {@link ValidationResult} values guarantees user input
 * cannot crash the application.
 */

/** Successful validation outcome carrying a normalized value. */
export interface ValidationSuccess<T> {
  /** Discriminant indicating validation succeeded. */
  readonly ok: true;
  /** Validated and normalized value. */
  readonly value: T;
}

/** Failed validation outcome carrying a human-readable reason. */
export interface ValidationFailure {
  /** Discriminant indicating validation failed. */
  readonly ok: false;
  /** Stable machine-readable error code. */
  readonly code: string;
  /** User-facing explanation of the validation error. */
  readonly message: string;
}

/** Union representing the outcome of any safe validation check. */
export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

/** Pattern matching canonical Euclidean element identifiers (e.g., `post-1`, `prop-I-1`). */
const ELEMENT_ID_PATTERN = /^[a-z]+(?:-[A-Za-z0-9]+)+$/;

/**
 * Creates a successful {@link ValidationResult}.
 *
 * @param value - Validated value to wrap.
 * @returns Success result object.
 */
export function ok<T>(value: T): ValidationSuccess<T> {
  return Object.freeze({ ok: true, value });
}

/**
 * Creates a failed {@link ValidationResult}.
 *
 * @param code - Machine-readable failure identifier.
 * @param message - Clear explanation of why validation failed.
 * @returns Failure result object.
 */
export function fail(code: string, message: string): ValidationFailure {
  return Object.freeze({ ok: false, code, message });
}

/**
 * Validates and trims a free-text search query, rejecting non-string inputs and
 * excessively long strings while allowing empty queries (meaning "show all").
 *
 * @param rawQuery - Raw user input from the master filter bar.
 * @param maxLength - Maximum permitted character length (defaults to 120).
 * @returns Normalized query string or a structured validation error.
 */
export function validateSearchQuery(
  rawQuery: unknown,
  maxLength: number = 120,
): ValidationResult<string> {
  if (typeof rawQuery !== 'string') {
    return fail('INVALID_TYPE', 'Search query must be a string.');
  }
  const trimmed = rawQuery.trim();
  if (trimmed.length > maxLength) {
    return fail(
      'QUERY_TOO_LONG',
      `Search query must not exceed ${String(maxLength)} characters.`,
    );
  }
  return ok(trimmed);
}

/**
 * Validates a canonical Euclid element identifier (for example `def-1`, `post-3`, `prop-I-47`).
 *
 * @param rawId - Candidate identifier string.
 * @returns Trimmed valid identifier or a structured validation error.
 */
export function validateElementId(rawId: unknown): ValidationResult<string> {
  if (typeof rawId !== 'string') {
    return fail('INVALID_TYPE', 'Element identifier must be a string.');
  }
  const trimmed = rawId.trim();
  if (!ELEMENT_ID_PATTERN.test(trimmed)) {
    return fail(
      'INVALID_ELEMENT_ID',
      `Invalid element identifier "${trimmed}". Expected a hyphenated token such as "post-1" or "prop-I-1".`,
    );
  }
  return ok(trimmed);
}
