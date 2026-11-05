import { DEFAULT_EPSILON } from './constants';
import { assertFiniteNumber, MathValidationError, nearlyEqual } from './errors';
import { assertNonNegativeNumber, assertValidTolerance } from './validation';
import { assertVec2, subVec, type Vec2 } from './vectors';

/**
 * Immutable complex number `re + i * im`.
 */
export interface Complex {
  /** Real component. */
  readonly re: number;
  /** Imaginary component. */
  readonly im: number;
}

/**
 * Normalizes `-0` to `0`.
 *
 * @param value - Finite scalar to clean.
 * @returns Canonical zero when equal to zero.
 */
function cleanZero(value: number): number {
  return value === 0 ? 0 : value;
}

/**
 * Validates that a complex operand has finite components.
 *
 * @param z - Complex value to check.
 * @param label - Parameter label for error messages.
 */
function assertComplex(z: Complex, label: string): Complex {
  assertFiniteNumber(z.re, `${label}.re`);
  assertFiniteNumber(z.im, `${label}.im`);
  return z;
}

/**
 * Constructs a validated immutable complex number.
 *
 * @param re - Real part.
 * @param im - Imaginary part (defaults to `0`).
 * @returns Frozen complex number `{ re, im }`.
 */
export function complex(re: number, im: number = 0): Complex {
  return Object.freeze({
    re: cleanZero(assertFiniteNumber(re, 're')),
    im: cleanZero(assertFiniteNumber(im, 'im')),
  });
}

/**
 * Constructs a complex number from polar coordinates `(r, theta)`.
 *
 * @param radius - Non-negative modulus `r`.
 * @param angleRad - Argument `theta` in radians.
 * @returns Frozen complex number `r * (cos(theta) + i * sin(theta))`.
 */
export function fromPolar(radius: number, angleRad: number): Complex {
  assertNonNegativeNumber(radius, 'radius');
  assertFiniteNumber(angleRad, 'angleRad');
  return Object.freeze({
    re: cleanZero(radius * Math.cos(angleRad)),
    im: cleanZero(radius * Math.sin(angleRad)),
  });
}

/**
 * Adds two complex numbers.
 *
 * @param a - First operand.
 * @param b - Second operand.
 * @returns `a + b`.
 */
export function complexAdd(a: Complex, b: Complex): Complex {
  assertComplex(a, 'a');
  assertComplex(b, 'b');
  return Object.freeze({ re: cleanZero(a.re + b.re), im: cleanZero(a.im + b.im) });
}

/**
 * Subtracts complex number `b` from `a`.
 *
 * @param a - Minuend.
 * @param b - Subtrahend.
 * @returns `a - b`.
 */
export function complexSub(a: Complex, b: Complex): Complex {
  assertComplex(a, 'a');
  assertComplex(b, 'b');
  return Object.freeze({ re: cleanZero(a.re - b.re), im: cleanZero(a.im - b.im) });
}

/**
 * Multiplies two complex numbers.
 *
 * @param a - First factor.
 * @param b - Second factor.
 * @returns `a * b`.
 */
export function complexMul(a: Complex, b: Complex): Complex {
  assertComplex(a, 'a');
  assertComplex(b, 'b');
  return Object.freeze({
    re: cleanZero(a.re * b.re - a.im * b.im),
    im: cleanZero(a.re * b.im + a.im * b.re),
  });
}

/**
 * Divides complex number `a` by non-zero complex number `b`.
 *
 * @param a - Numerator.
 * @param b - Non-zero denominator.
 * @param epsilon - Tolerance threshold for zero-denominator detection.
 * @returns Quotient `a / b`.
 * @throws {MathValidationError} When `|b| <= epsilon`.
 */
export function complexDiv(
  a: Complex,
  b: Complex,
  epsilon: number = DEFAULT_EPSILON,
): Complex {
  assertComplex(a, 'a');
  assertComplex(b, 'b');
  assertValidTolerance(epsilon, 'epsilon');
  const denom = b.re * b.re + b.im * b.im;
  if (Math.sqrt(denom) <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Cannot divide by a zero complex number.',
    );
  }
  return Object.freeze({
    re: cleanZero((a.re * b.re + a.im * b.im) / denom),
    im: cleanZero((a.im * b.re - a.re * b.im) / denom),
  });
}

/**
 * Returns the complex conjugate `re - i * im`.
 *
 * @param z - Input complex number.
 * @returns Conjugate of `z`.
 */
export function complexConj(z: Complex): Complex {
  assertComplex(z, 'z');
  return Object.freeze({ re: cleanZero(z.re), im: cleanZero(-z.im) });
}

/**
 * Returns the modulus `|z| = hypot(re, im)`.
 *
 * @param z - Input complex number.
 * @returns Non-negative magnitude.
 */
export function complexAbs(z: Complex): number {
  assertComplex(z, 'z');
  return Math.hypot(z.re, z.im);
}

/**
 * Returns the principal argument `arg(z)` in radians `(-π, π]`.
 *
 * @param z - Input complex number.
 * @returns Principal angle in radians (`0` for `0 + 0i`).
 */
export function complexArg(z: Complex): number {
  assertComplex(z, 'z');
  return cleanZero(Math.atan2(z.im, z.re));
}

/**
 * Raises a complex number to an integer power using binary exponentiation.
 *
 * @param z - Base complex number.
 * @param exponent - Finite integer exponent (positive, zero, or negative).
 * @param epsilon - Zero-base tolerance when `exponent < 0`.
 * @returns `z ** exponent`.
 * @throws {MathValidationError} When `exponent` is not an integer or `0` is raised to a negative power.
 */
export function complexPowInt(
  z: Complex,
  exponent: number,
  epsilon: number = DEFAULT_EPSILON,
): Complex {
  assertComplex(z, 'z');
  if (!Number.isInteger(exponent)) {
    throw new MathValidationError(
      'INVALID_NUMBER',
      `Expected "exponent" to be an integer, received ${String(exponent)}.`,
    );
  }
  assertValidTolerance(epsilon, 'epsilon');

  if (exponent === 0) {
    return complex(1, 0);
  }

  let base = exponent < 0 ? complexDiv(complex(1, 0), z, epsilon) : z;
  let power = Math.abs(exponent);
  let result = complex(1, 0);

  while (power > 0) {
    if (power % 2 === 1) {
      result = complexMul(result, base);
    }
    power = Math.floor(power / 2);
    if (power > 0) {
      base = complexMul(base, base);
    }
  }

  return result;
}

/**
 * Checks whether two complex numbers agree within `epsilon` on both components.
 *
 * @param a - First complex number.
 * @param b - Second complex number.
 * @param epsilon - Positive tolerance threshold.
 * @returns `true` if both real and imaginary parts match within `epsilon`.
 */
export function complexNearlyEqual(
  a: Complex,
  b: Complex,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertComplex(a, 'a');
  assertComplex(b, 'b');
  return nearlyEqual(a.re, b.re, epsilon) && nearlyEqual(a.im, b.im, epsilon);
}

/**
 * Rotates a 2D point around `center` by `angleRad` counterclockwise using complex multiplication.
 *
 * @param point - Point to rotate.
 * @param center - Pivot point of rotation.
 * @param angleRad - Rotation angle in radians.
 * @returns Rotated 2D point.
 */
export function complexRotatePoint(point: Vec2, center: Vec2, angleRad: number): Vec2 {
  assertVec2(point, 'point');
  assertVec2(center, 'center');
  assertFiniteNumber(angleRad, 'angleRad');
  const relative = subVec(point, center);
  const rotated = complexMul(complex(relative.x, relative.y), fromPolar(1, angleRad));
  return Object.freeze({
    x: cleanZero(center.x + rotated.re),
    y: cleanZero(center.y + rotated.im),
  });
}

/**
 * Reflects a 2D point across the infinite line passing through `lineStart` and `lineEnd`
 * using complex conjugation in the line's local frame.
 *
 * @param point - Point to reflect.
 * @param lineStart - First point on the axis of reflection.
 * @param lineEnd - Second distinct point on the axis of reflection.
 * @param epsilon - Tolerance for detecting coincident axis endpoints.
 * @returns Reflected 2D point.
 * @throws {MathValidationError} When `lineStart` and `lineEnd` coincide within `epsilon`.
 */
export function complexReflectPoint(
  point: Vec2,
  lineStart: Vec2,
  lineEnd: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): Vec2 {
  assertVec2(point, 'point');
  assertVec2(lineStart, 'lineStart');
  assertVec2(lineEnd, 'lineEnd');
  assertValidTolerance(epsilon, 'epsilon');

  const axis = subVec(lineEnd, lineStart);
  const axisZ = complex(axis.x, axis.y);
  const axisLen = complexAbs(axisZ);
  if (axisLen <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Cannot reflect across a line defined by coincident points.',
    );
  }

  const unitAxis = complex(axisZ.re / axisLen, axisZ.im / axisLen);
  const local = subVec(point, lineStart);
  const rotatedToX = complexMul(complex(local.x, local.y), complexConj(unitAxis));
  const reflectedWorld = complexMul(complexConj(rotatedToX), unitAxis);

  return Object.freeze({
    x: cleanZero(lineStart.x + reflectedWorld.re),
    y: cleanZero(lineStart.y + reflectedWorld.im),
  });
}
