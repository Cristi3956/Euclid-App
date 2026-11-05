import { DEFAULT_EPSILON } from './constants';
import { assertFiniteNumber, MathValidationError, nearlyEqual } from './errors';
import { assertCoordinate, assertValidTolerance } from './validation';

/**
 * Immutable 2D Cartesian vector / point representation.
 */
export interface Vec2 {
  /** Horizontal Cartesian component. */
  readonly x: number;
  /** Vertical Cartesian component. */
  readonly y: number;
}

/**
 * Creates a validated immutable {@link Vec2} within coordinate bounds.
 *
 * @param x - Horizontal component.
 * @param y - Vertical component.
 * @returns Frozen 2D vector `{ x, y }`.
 * @throws {MathValidationError} When either coordinate is non-finite or out of range.
 */
export function vec2(x: number, y: number): Vec2 {
  return Object.freeze({
    x: assertCoordinate(x, 'x'),
    y: assertCoordinate(y, 'y'),
  });
}

/**
 * Normalizes `-0` to `0` so outputs remain canonical.
 *
 * @param value - Finite number to clean.
 * @returns `0` if `value === 0`, otherwise `value`.
 */
function cleanZero(value: number): number {
  return value === 0 ? 0 : value;
}

/**
 * Validates that a vector object has finite components.
 *
 * @param v - Vector to inspect.
 * @param label - Parameter label for descriptive errors.
 */
export function assertVec2(v: Vec2, label: string = 'v'): Vec2 {
  assertFiniteNumber(v.x, `${label}.x`);
  assertFiniteNumber(v.y, `${label}.y`);
  return v;
}

/**
 * Adds two 2D vectors component-wise.
 *
 * @param a - First vector.
 * @param b - Second vector.
 * @returns Sum vector `a + b`.
 */
export function addVec(a: Vec2, b: Vec2): Vec2 {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return Object.freeze({ x: cleanZero(a.x + b.x), y: cleanZero(a.y + b.y) });
}

/**
 * Subtracts vector `b` from vector `a`.
 *
 * @param a - Minuend vector.
 * @param b - Subtrahend vector.
 * @returns Difference vector `a - b`.
 */
export function subVec(a: Vec2, b: Vec2): Vec2 {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return Object.freeze({ x: cleanZero(a.x - b.x), y: cleanZero(a.y - b.y) });
}

/**
 * Scales a 2D vector by a finite scalar.
 *
 * @param v - Input vector.
 * @param scalar - Multiplicative factor.
 * @returns Scaled vector `scalar * v`.
 */
export function scaleVec(v: Vec2, scalar: number): Vec2 {
  assertVec2(v, 'v');
  assertFiniteNumber(scalar, 'scalar');
  return Object.freeze({ x: cleanZero(v.x * scalar), y: cleanZero(v.y * scalar) });
}

/**
 * Negates both components of a 2D vector.
 *
 * @param v - Input vector.
 * @returns Additive inverse `-v`.
 */
export function negateVec(v: Vec2): Vec2 {
  assertVec2(v, 'v');
  return Object.freeze({ x: cleanZero(-v.x), y: cleanZero(-v.y) });
}

/**
 * Computes the Euclidean dot product `a.x * b.x + a.y * b.y`.
 *
 * @param a - First vector.
 * @param b - Second vector.
 * @returns Scalar dot product.
 */
export function dot(a: Vec2, b: Vec2): number {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return cleanZero(a.x * b.x + a.y * b.y);
}

/**
 * Computes the 2D scalar cross product (determinant) `a.x * b.y - a.y * b.x`.
 * Positive when `b` is counterclockwise from `a`.
 *
 * @param a - First vector.
 * @param b - Second vector.
 * @returns Signed parallelogram area spanned by `a` and `b`.
 */
export function cross(a: Vec2, b: Vec2): number {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return cleanZero(a.x * b.y - a.y * b.x);
}

/**
 * Computes the squared Euclidean norm `x² + y²`.
 *
 * @param v - Input vector.
 * @returns Squared length of `v`.
 */
export function normSquared(v: Vec2): number {
  assertVec2(v, 'v');
  return cleanZero(v.x * v.x + v.y * v.y);
}

/**
 * Computes the Euclidean length `hypot(x, y)`.
 *
 * @param v - Input vector.
 * @returns Non-negative length of `v`.
 */
export function norm(v: Vec2): number {
  assertVec2(v, 'v');
  return Math.hypot(v.x, v.y);
}

/**
 * Returns a unit-length vector pointing in the same direction as `v`.
 *
 * @param v - Non-zero input vector.
 * @param epsilon - Minimum length threshold to reject zero vectors.
 * @returns Unit vector `v / ||v||`.
 * @throws {MathValidationError} When `||v|| <= epsilon`.
 */
export function normalize(v: Vec2, epsilon: number = DEFAULT_EPSILON): Vec2 {
  assertValidTolerance(epsilon, 'epsilon');
  const length = norm(v);
  if (length <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Cannot normalize a zero-length vector.',
    );
  }
  return Object.freeze({ x: cleanZero(v.x / length), y: cleanZero(v.y / length) });
}

/**
 * Computes the squared Euclidean distance between two points.
 *
 * @param a - First point.
 * @param b - Second point.
 * @returns Squared distance `||b - a||²`.
 */
export function distanceSquared(a: Vec2, b: Vec2): number {
  return normSquared(subVec(b, a));
}

/**
 * Computes the Euclidean distance between two points.
 *
 * @param a - First point.
 * @param b - Second point.
 * @returns Non-negative distance `||b - a||`.
 */
export function distance(a: Vec2, b: Vec2): number {
  return norm(subVec(b, a));
}

/**
 * Returns the midpoint `(a + b) / 2` between two points.
 *
 * @param a - First endpoint.
 * @param b - Second endpoint.
 * @returns Midpoint vector.
 */
export function midpoint(a: Vec2, b: Vec2): Vec2 {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return Object.freeze({ x: cleanZero((a.x + b.x) / 2), y: cleanZero((a.y + b.y) / 2) });
}

/**
 * Rotates a vector counterclockwise by 90 degrees (`(-y, x)`).
 *
 * @param v - Input vector.
 * @returns Orthogonal vector of equal length.
 */
export function perp(v: Vec2): Vec2 {
  assertVec2(v, 'v');
  return Object.freeze({ x: cleanZero(-v.y), y: cleanZero(v.x) });
}

/**
 * Linearly interpolates between `a` and `b` at parameter `t`.
 *
 * @param a - Start vector (`t = 0`).
 * @param b - End vector (`t = 1`).
 * @param t - Finite interpolation factor (unclamped to support extensions).
 * @returns Interpolated vector `a + t * (b - a)`.
 */
export function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  assertFiniteNumber(t, 't');
  return Object.freeze({
    x: cleanZero(a.x + t * (b.x - a.x)),
    y: cleanZero(a.y + t * (b.y - a.y)),
  });
}

/**
 * Checks whether two vectors are component-wise equal within `epsilon`.
 *
 * @param a - First vector.
 * @param b - Second vector.
 * @param epsilon - Positive tolerance threshold.
 * @returns `true` if both `x` and `y` match within `epsilon`.
 */
export function vecNearlyEqual(
  a: Vec2,
  b: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  return nearlyEqual(a.x, b.x, epsilon) && nearlyEqual(a.y, b.y, epsilon);
}

/**
 * Computes the signed angle in radians `(-π, π]` from vector `a` to vector `b`.
 *
 * @param a - Starting non-zero vector.
 * @param b - Ending non-zero vector.
 * @param epsilon - Tolerance for detecting zero-length vectors.
 * @returns Counterclockwise signed angle in radians.
 * @throws {MathValidationError} When either vector has length `<= epsilon`.
 */
export function signedAngleBetween(
  a: Vec2,
  b: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): number {
  assertValidTolerance(epsilon, 'epsilon');
  if (norm(a) <= epsilon || norm(b) <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Cannot compute angle with a zero-length vector.',
    );
  }
  return cleanZero(Math.atan2(cross(a, b), dot(a, b)));
}

/**
 * Computes the unsigned interior angle in radians `[0, π]` between two non-zero vectors.
 *
 * @param a - First non-zero vector.
 * @param b - Second non-zero vector.
 * @param epsilon - Tolerance for detecting zero-length vectors.
 * @returns Unsigned angle in radians.
 */
export function angleBetween(
  a: Vec2,
  b: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): number {
  return Math.abs(signedAngleBetween(a, b, epsilon));
}
