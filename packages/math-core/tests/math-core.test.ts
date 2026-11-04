import { describe, expect, it } from 'vitest';
import {
  assertFiniteNumber,
  DEFAULT_EPSILON,
  MATH_CORE_INFO,
  MathValidationError,
  MAX_COORDINATE_MAGNITUDE,
  nearlyEqual,
} from '../src/index';

describe('@euclid/math-core constants and metadata', () => {
  it('exposes frozen metadata and positive numeric constants', () => {
    expect(MATH_CORE_INFO.name).toBe('@euclid/math-core');
    expect(MATH_CORE_INFO.version).toBe('0.1.0');
    expect(Object.isFrozen(MATH_CORE_INFO)).toBe(true);
    expect(DEFAULT_EPSILON).toBeGreaterThan(0);
    expect(MAX_COORDINATE_MAGNITUDE).toBeGreaterThan(0);
  });
});

describe('MathValidationError and numeric guards', () => {
  it('constructs a structured error with name, code, and message', () => {
    const err = new MathValidationError('OUT_OF_RANGE', 'Coordinate exceeds bound.');
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(MathValidationError);
    expect(err.name).toBe('MathValidationError');
    expect(err.code).toBe('OUT_OF_RANGE');
    expect(err.message).toBe('Coordinate exceeds bound.');
  });

  it('accepts finite numbers and rejects NaN and infinities', () => {
    expect(assertFiniteNumber(0, 'x')).toBe(0);
    expect(assertFiniteNumber(-42.5, 'x')).toBe(-42.5);
    expect(() => assertFiniteNumber(Number.NaN, 'x')).toThrowError(MathValidationError);
    expect(() => assertFiniteNumber(Number.POSITIVE_INFINITY, 'y')).toThrowError(/finite number/);
    expect(() => assertFiniteNumber(Number.NEGATIVE_INFINITY, 'z')).toThrowError(/z/);
  });

  it('compares numbers with default and custom tolerances', () => {
    expect(nearlyEqual(1, 1 + 1e-12)).toBe(true);
    expect(nearlyEqual(1, 1 + 1e-6)).toBe(false);
    expect(nearlyEqual(1, 1 + 1e-6, 1e-5)).toBe(true);
    expect(nearlyEqual(-3.5, -3.5, DEFAULT_EPSILON)).toBe(true);
  });

  it('rejects invalid operands or tolerances in nearlyEqual', () => {
    expect(() => nearlyEqual(Number.NaN, 1)).toThrowError(MathValidationError);
    expect(() => nearlyEqual(1, Number.POSITIVE_INFINITY)).toThrowError(MathValidationError);
    expect(() => nearlyEqual(1, 1, 0)).toThrowError(MathValidationError);
    expect(() => nearlyEqual(1, 1, -1e-4)).toThrowError(MathValidationError);
    expect(() => nearlyEqual(1, 1, Number.NaN)).toThrowError(MathValidationError);
    expect(() => nearlyEqual(1, 1, Number.POSITIVE_INFINITY)).toThrowError(MathValidationError);
  });
});
