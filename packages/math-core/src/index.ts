/**
 * Public entry point for `@euclid/math-core`.
 *
 * This standalone package has zero dependencies on the application or UI tiers
 * and is tested independently.
 *
 * @packageDocumentation
 */
export { DEFAULT_EPSILON, MATH_CORE_INFO, MAX_COORDINATE_MAGNITUDE } from './constants';
export { assertFiniteNumber, MathValidationError, nearlyEqual } from './errors';
export type { MathErrorCode } from './errors';
