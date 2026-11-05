import { describe, expect, it } from 'vitest';
import {
  complex,
  complexAbs,
  complexAdd,
  complexArg,
  complexConj,
  complexDiv,
  complexMul,
  complexNearlyEqual,
  complexPowInt,
  complexReflectPoint,
  complexRotatePoint,
  complexSub,
  fromPolar,
  MathValidationError,
  vec2,
  vecNearlyEqual,
} from '../src/index';

describe('complex number arithmetic', () => {
  it('constructs complex numbers from Cartesian and polar forms', () => {
    expect(complex(5)).toEqual({ re: 5, im: 0 });
    expect(complex(-0, 0)).toEqual({ re: 0, im: 0 });
    expect(complexNearlyEqual(fromPolar(2, Math.PI / 2), complex(0, 2))).toBe(true);
    expect(() => fromPolar(-1, 0)).toThrowError(MathValidationError);
    expect(() => complex(Number.NaN, 1)).toThrowError(MathValidationError);
  });

  it('performs add, sub, mul, div, conj, abs, and arg', () => {
    const a = complex(3, 4);
    const b = complex(1, -2);

    expect(complexAdd(a, b)).toEqual({ re: 4, im: 2 });
    expect(complexSub(a, b)).toEqual({ re: 2, im: 6 });
    expect(complexMul(a, b)).toEqual({ re: 11, im: -2 });
    expect(complexNearlyEqual(complexDiv(complexMul(a, b), b), a)).toBe(true);
    expect(complexConj(a)).toEqual({ re: 3, im: -4 });
    expect(complexAbs(a)).toBe(5);
    expect(complexArg(complex(0, 1))).toBeCloseTo(Math.PI / 2);
    expect(complexArg(complex(0, 0))).toBe(0);
    expect(complexNearlyEqual(a, b)).toBe(false);
    expect(() => complexDiv(a, complex(0, 0))).toThrowError(MathValidationError);
  });

  it('supports integer exponentiation including zero and negative exponents', () => {
    const i = complex(0, 1);
    expect(complexPowInt(i, 0)).toEqual({ re: 1, im: 0 });
    expect(complexNearlyEqual(complexPowInt(i, 2), complex(-1, 0))).toBe(true);
    expect(complexNearlyEqual(complexPowInt(i, 3), complex(0, -1))).toBe(true);
    expect(complexNearlyEqual(complexPowInt(i, -1), complex(0, -1))).toBe(true);
    expect(complexNearlyEqual(complexPowInt(complex(2, 0), -2), complex(0.25, 0))).toBe(true);
    expect(() => complexPowInt(i, 1.5)).toThrowError(MathValidationError);
    expect(() => complexPowInt(complex(0, 0), -1)).toThrowError(MathValidationError);
  });

  it('rotates and reflects 2D points accurately', () => {
    expect(vecNearlyEqual(complexRotatePoint(vec2(1, 0), vec2(0, 0), Math.PI / 2), vec2(0, 1))).toBe(
      true,
    );
    expect(vecNearlyEqual(complexRotatePoint(vec2(3, 1), vec2(1, 1), Math.PI), vec2(-1, 1))).toBe(
      true,
    );

    expect(
      vecNearlyEqual(complexReflectPoint(vec2(2, 3), vec2(0, 0), vec2(5, 0)), vec2(2, -3)),
    ).toBe(true);
    expect(
      vecNearlyEqual(complexReflectPoint(vec2(2, 0), vec2(0, 0), vec2(3, 3)), vec2(0, 2)),
    ).toBe(true);
    expect(() => complexReflectPoint(vec2(1, 2), vec2(2, 2), vec2(2, 2))).toThrowError(
      MathValidationError,
    );
  });
});
