import type { ElementKind, EuclidElement } from '../data';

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

/** Filter value accepted by the master catalog view. */
export type KindFilter = 'all' | ElementKind;

/** Pattern matching canonical Euclidean element identifiers (e.g., `post-1`, `prop-I-1`). */
const ELEMENT_ID_PATTERN = /^[a-z]+(?:-[A-Za-z0-9]+)+$/;

/** Set of valid {@link ElementKind} literals. */
const VALID_KINDS: ReadonlySet<string> = new Set<ElementKind>([
  'definition',
  'postulate',
  'common-notion',
  'proposition',
]);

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

/**
 * Validates a category filter literal (`'all'` or an {@link ElementKind}).
 *
 * @param rawFilter - Candidate filter value from UI or external input.
 * @returns Validated {@link KindFilter} or a structured failure.
 */
export function validateKindFilter(rawFilter: unknown): ValidationResult<KindFilter> {
  if (typeof rawFilter !== 'string') {
    return fail('INVALID_TYPE', 'Kind filter must be a string.');
  }
  if (rawFilter === 'all' || VALID_KINDS.has(rawFilter)) {
    return ok(rawFilter as KindFilter);
  }
  return fail(
    'INVALID_KIND_FILTER',
    `Unsupported kind filter "${rawFilter}". Expected "all", "definition", "postulate", "common-notion", or "proposition".`,
  );
}

/**
 * Performs comprehensive integrity validation on a list of catalog elements:
 * valid IDs, unique IDs, positive integer `book`/`number`, known `kind`,
 * non-empty `code`/`title`/`statement`/`explanation`, no self-dependencies,
 * no duplicate dependencies, and no dangling dependency references.
 *
 * @param elements - Candidate catalog entries.
 * @returns Validated frozen array of elements or the first structural error encountered.
 */
export function validateCatalogElements(
  elements: readonly EuclidElement[],
): ValidationResult<readonly EuclidElement[]> {
  const seenIds = new Set<string>();

  for (const element of elements) {
    const idCheck = validateElementId(element.id);
    if (!idCheck.ok) {
      return idCheck;
    }
    if (seenIds.has(element.id)) {
      return fail('DUPLICATE_ID', `Duplicate element identifier "${element.id}".`);
    }
    if (!VALID_KINDS.has(element.kind)) {
      return fail(
        'INVALID_KIND',
        `Element "${element.id}" has invalid kind "${String(element.kind)}".`,
      );
    }
    if (!Number.isInteger(element.book) || element.book < 1) {
      return fail(
        'INVALID_BOOK',
        `Element "${element.id}" must have a positive integer book number.`,
      );
    }
    if (!Number.isInteger(element.number) || element.number < 1) {
      return fail(
        'INVALID_NUMBER',
        `Element "${element.id}" must have a positive integer entry number.`,
      );
    }
    if (element.code.trim().length === 0 || element.title.trim().length === 0) {
      return fail(
        'EMPTY_METADATA',
        `Element "${element.id}" must have a non-empty code and title.`,
      );
    }
    if (element.statement.trim().length === 0 || element.explanation.trim().length === 0) {
      return fail(
        'EMPTY_TEXT',
        `Element "${element.id}" must have a non-empty statement and explanation.`,
      );
    }
    seenIds.add(element.id);
  }

  for (const element of elements) {
    const depSet = new Set<string>();
    for (const depId of element.dependencies) {
      if (depId === element.id) {
        return fail('SELF_DEPENDENCY', `Element "${element.id}" cannot depend on itself.`);
      }
      if (depSet.has(depId)) {
        return fail(
          'DUPLICATE_DEPENDENCY',
          `Element "${element.id}" lists duplicate dependency "${depId}".`,
        );
      }
      if (!seenIds.has(depId)) {
        return fail(
          'MISSING_DEPENDENCY',
          `Element "${element.id}" depends on unknown entry "${depId}".`,
        );
      }
      depSet.add(depId);
    }
  }

  return ok(Object.freeze([...elements]));
}
