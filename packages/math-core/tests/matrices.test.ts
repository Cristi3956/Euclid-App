import { describe, expect, it } from 'vitest';
import {
  applyAffine,
  det2,
  det3,
  identity3,
  inv2,
  mat2,
  mat3,
  MathValidationError,
  mulMat2,
  mulMat2Vec2,
  mulMat3,
  rotation3,
  rotationMat2,
  scaling3,
  scalingMat2,
  solve2x2,
  solve3x3,
  trace2,
  translation3,
  transpose2,
  vec2,
  vecNearlyEqual,
} from '../src/index';

describe('2x2 linear algebra', () => {
  it('computes determinant, trace, transpose, multiplication, and inverse', () => {
    const a = mat2(4, 7, 2, 6);
    expect(det2(a)).toBe(10);
    expect(trace2(a)).toBe(10);
    expect(transpose2(a)).toEqual(mat2(4, 2, 7, 6));

    const aInv = inv2(a);
    const prod = mulMat2(a, aInv);
    expect(prod.m00).toBeCloseTo(1);
    expect(prod.m01).toBeCloseTo(0);
    expect(prod.m10).toBeCloseTo(0);
    expect(prod.m11).toBeCloseTo(1);

    expect(mulMat2Vec2(a, vec2(1, 2))).toEqual({ x: 18, y: 14 });
    expect(() => inv2(mat2(1, 2, 2, 4))).toThrowError(MathValidationError);
  });

  it('solves 2x2 systems and builds rotation/scaling transforms', () => {
    const x = solve2x2(mat2(2, 1, 1, 3), vec2(5, 5));
    expect(vecNearlyEqual(x, vec2(2, 1))).toBe(true);
    expect(() => solve2x2(mat2(1, 2, 2, 4), vec2(1, 2))).toThrowError(MathValidationError);

    expect(vecNearlyEqual(mulMat2Vec2(rotationMat2(Math.PI / 2), vec2(1, 0)), vec2(0, 1))).toBe(
      true,
    );
    expect(mulMat2Vec2(scalingMat2(3), vec2(2, -1))).toEqual({ x: 6, y: -3 });
    expect(mulMat2Vec2(scalingMat2(2, 4), vec2(3, 2))).toEqual({ x: 6, y: 8 });
  });
});

describe('3x3 homogeneous transforms and linear solver', () => {
  it('composes translation, rotation, and scaling affine matrices', () => {
    expect(det3(identity3())).toBe(1);
    expect(Object.isFrozen(identity3())).toBe(true);

    const transform = mulMat3(translation3(10, 5), mulMat3(rotation3(Math.PI / 2), scaling3(2)));
    expect(vecNearlyEqual(applyAffine(transform, vec2(1, 0)), vec2(10, 7))).toBe(true);

    const nonUniform = scaling3(2, 3);
    expect(applyAffine(nonUniform, vec2(4, 5))).toEqual({ x: 8, y: 15 });
    expect(det3(nonUniform)).toBe(6);

    const degenerate = mat3([1, 0, 0], [0, 1, 0], [0, 0, 0]);
    expect(() => applyAffine(degenerate, vec2(1, 1))).toThrowError(MathValidationError);
  });

  it('solves 3x3 systems with partial pivoting and rejects singular matrices', () => {
    // Row 0 has a zero leading entry to exercise pivot swapping.
    const m = mat3([0, 2, 1], [1, -2, -3], [-1, 1, 2]);
    const rhs = [1, -5, 3] as const;
    const sol = solve3x3(m, rhs);

    expect(sol[0]).toBeCloseTo(2);
    expect(sol[1]).toBeCloseTo(-1);
    expect(sol[2]).toBeCloseTo(3);

    const singular = mat3([1, 2, 3], [2, 4, 6], [0, 1, 1]);
    expect(() => solve3x3(singular, [1, 2, 3])).toThrowError(MathValidationError);
  });

  it('rejects non-finite matrix entries', () => {
    expect(() => mat2(Number.NaN, 0, 0, 1)).toThrowError(MathValidationError);
    expect(() => mat3([1, 0, 0], [0, Number.POSITIVE_INFINITY, 0], [0, 0, 1])).toThrowError(
      MathValidationError,
    );
  });
});
