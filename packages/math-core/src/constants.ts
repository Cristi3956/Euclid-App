/**
 * Shared numerical tolerances and framework metadata for `@euclid/math-core`.
 * All geometric comparisons in higher layers should reuse these constants
 * rather than hardcoding floating-point thresholds.
 */

/** Default tolerance for floating-point equality comparisons in Euclidean computations. */
export const DEFAULT_EPSILON = 1e-9;

/** Default maximum absolute magnitude accepted for user-supplied finite coordinates. */
export const MAX_COORDINATE_MAGNITUDE = 1e6;

/** Metadata identifying the standalone math framework. */
export const MATH_CORE_INFO = Object.freeze({
  name: '@euclid/math-core',
  version: '0.1.0',
  description: 'From-scratch Euclidean geometry, linear algebra, and complex-number framework.',
});
