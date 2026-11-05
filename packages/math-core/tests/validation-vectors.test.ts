import { describe, expect, it } from 'vitest';
import {
  addVec,
  angleBetween,
  assertCoordinate,
  assertNonNegativeNumber,
  assertPositiveNumber,
  assertValidTolerance,
  cross,
  distance,
  distanceSquared,
  dot,
  lerpVec,
  MathValidationError,
  midpoint,
  negateVec,
  norm,
  normalize,
  normSquared,
  perp,
  scaleVec,
  signedAngleBetween,
  subVec,
  vec2,
  vecNearlyEqual,
} from '../src/index';

describe('validation guards', () => {
  it('validates positive tolerances', () => {
    expect(assertValidTolerance()).toBeGreaterThan(0);
    expect(assertValidTolerance(1e-5, 'tol')).toBe(1e-5);
    expect(() => assertValidTolerance(0)).toThrowError(MathValidationError);
    expect(() => assertValidTolerance(-1)).toThrowError(/positive finite/);
    expect(() => assertValidTolerance(Number.NaN)).toThrowError(MathValidationError);
    expect(() => assertValidTolerance(Number.POSITIVE_INFINITY)).toThrowError(MathValidationError);
  });

  it('validates coordinate ranges', () => {
    expect(assertCoordinate(0, 'x')).toBe(0);
    expect(assertCoordinate(-100, 'x', 200)).toBe(-100);
    expect(() => assertCoordinate(101, 'x', 100)).toThrowError(MathValidationError);
    expect(() => assertCoordinate(Number.NaN, 'x')).toThrowError(MathValidationError);
    expect(() => assertCoordinate(10, 'x', -5)).toThrowError(MathValidationError);
  });

  it('validates positive and non-negative numbers', () => {
    expect(assertPositiveNumber(0.5, 'r')).toBe(0.5);
    expect(assertPositiveNumber(5, 'r', 2)).toBe(5);
    expect(() => assertPositiveNumber(0, 'r')).toThrowError(MathValidationError);
    expect(() => assertPositiveNumber(2, 'r', 2)).toThrowError(MathValidationError);
    expect(() => assertPositiveNumber(Number.NaN, 'r')).toThrowError(MathValidationError);

    expect(assertNonNegativeNumber(0, 'len')).toBe(0);
    expect(assertNonNegativeNumber(3, 'len')).toBe(3);
    expect(() => assertNonNegativeNumber(-0.01, 'len')).toThrowError(MathValidationError);
  });
});

describe('2D vector algebra', () => {
  it('creates frozen vectors and rejects invalid coordinates', () => {
    const v = vec2(3, 4);
    expect(Object.isFrozen(v)).toBe(true);
    expect(v).toEqual({ x: 3, y: 4 });
    expect(() => vec2(Number.POSITIVE_INFINITY, 0)).toThrowError(MathValidationError);
    expect(() => vec2(0, 1e9)).toThrowError(MathValidationError);
  });

  it('performs arithmetic, dot, cross, norm, and interpolation', () => {
    const a = vec2(3, 4);
    const b = vec2(-1, 2);

    expect(addVec(a, b)).toEqual({ x: 2, y: 6 });
    expect(subVec(a, b)).toEqual({ x: 4, y: 2 });
    expect(subVec(a, a)).toEqual({ x: 0, y: 0 });
    expect(scaleVec(a, 0)).toEqual({ x: 0, y: 0 });
    expect(scaleVec(a, 2)).toEqual({ x: 6, y: 8 });
    expect(negateVec(vec2(0, -5))).toEqual({ x: 0, y: 5 });

    expect(dot(a, b)).toBe(5);
    expect(cross(a, b)).toBe(10);
    expect(normSquared(a)).toBe(25);
    expect(norm(a)).toBe(5);
    expect(distanceSquared(a, b)).toBe(20);
    expect(distance(vec2(0, 0), a)).toBe(5);
    expect(midpoint(a, b)).toEqual({ x: 1, y: 3 });
    expect(perp(a)).toEqual({ x: -4, y: 3 });
    expect(lerpVec(vec2(0, 0), vec2(10, 20), 0.25)).toEqual({ x: 2.5, y: 5 });
    expect(lerpVec(vec2(0, 0), vec2(10, 0), 1.5)).toEqual({ x: 15, y: 0 });
  });

  it('normalizes vectors and rejects zero-length inputs', () => {
    expect(vecNearlyEqual(normalize(vec2(3, 4)), { x: 0.6, y: 0.8 })).toBe(true);
    expect(vecNearlyEqual(vec2(1, 2), vec2(1, 2.5))).toBe(false);
    expect(() => normalize(vec2(0, 0))).toThrowError(MathValidationError);
  });

  it('computes signed and unsigned angles and rejects zero vectors', () => {
    expect(signedAngleBetween(vec2(1, 0), vec2(0, 1))).toBeCloseTo(Math.PI / 2);
    expect(signedAngleBetween(vec2(0, 1), vec2(1, 0))).toBeCloseTo(-Math.PI / 2);
    expect(angleBetween(vec2(0, 1), vec2(1, 0))).toBeCloseTo(Math.PI / 2);
    expect(angleBetween(vec2(1, 0), vec2(-1, 0))).toBeCloseTo(Math.PI);
    expect(signedAngleBetween(vec2(1, 0), vec2(2, 0))).toBe(0);
    expect(() => signedAngleBetween(vec2(0, 0), vec2(1, 0))).toThrowError(MathValidationError);
    expect(() => signedAngleBetween(vec2(1, 0), vec2(0, 0))).toThrowError(MathValidationError);
  });
});
