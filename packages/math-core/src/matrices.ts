import { DEFAULT_EPSILON } from './constants';
import { assertFiniteNumber, MathValidationError } from './errors';
import { assertValidTolerance } from './validation';
import { assertVec2, type Vec2 } from './vectors';

/**
 * Immutable 2×2 real matrix stored in row-major order.
 */
export interface Mat2 {
  /** Row 0, column 0 entry. */
  readonly m00: number;
  /** Row 0, column 1 entry. */
  readonly m01: number;
  /** Row 1, column 0 entry. */
  readonly m10: number;
  /** Row 1, column 1 entry. */
  readonly m11: number;
}

/**
 * Immutable 3-element numeric row vector used by {@link Mat3}.
 */
export type Tuple3 = readonly [number, number, number];

/**
 * Immutable 3×3 real matrix stored as three frozen rows (suitable for homogeneous 2D affine transforms).
 */
export type Mat3 = readonly [Tuple3, Tuple3, Tuple3];

/**
 * Normalizes `-0` to `0`.
 *
 * @param value - Finite number to clean.
 * @returns Canonical zero when equal to zero.
 */
function cleanZero(value: number): number {
  return value === 0 ? 0 : value;
}

/**
 * Validates that every entry of a `Mat2` is finite.
 *
 * @param m - Matrix to validate.
 * @param label - Label for error messages.
 */
function assertMat2(m: Mat2, label: string = 'm'): Mat2 {
  assertFiniteNumber(m.m00, `${label}.m00`);
  assertFiniteNumber(m.m01, `${label}.m01`);
  assertFiniteNumber(m.m10, `${label}.m10`);
  assertFiniteNumber(m.m11, `${label}.m11`);
  return m;
}

/**
 * Validates that every entry of a `Mat3` is finite.
 *
 * @param m - Matrix to validate.
 * @param label - Label for error messages.
 */
function assertMat3(m: Mat3, label: string = 'm'): Mat3 {
  for (let r = 0; r < 3; r += 1) {
    const row = m[r]!;
    for (let c = 0; c < 3; c += 1) {
      assertFiniteNumber(row[c]!, `${label}[${String(r)}][${String(c)}]`);
    }
  }
  return m;
}

/**
 * Constructs a validated immutable 2×2 matrix.
 *
 * @param m00 - Entry at row 0, column 0.
 * @param m01 - Entry at row 0, column 1.
 * @param m10 - Entry at row 1, column 0.
 * @param m11 - Entry at row 1, column 1.
 * @returns Frozen {@link Mat2}.
 */
export function mat2(m00: number, m01: number, m10: number, m11: number): Mat2 {
  return Object.freeze({
    m00: cleanZero(assertFiniteNumber(m00, 'm00')),
    m01: cleanZero(assertFiniteNumber(m01, 'm01')),
    m10: cleanZero(assertFiniteNumber(m10, 'm10')),
    m11: cleanZero(assertFiniteNumber(m11, 'm11')),
  });
}

/**
 * Computes the determinant of a 2×2 matrix.
 *
 * @param m - Input matrix.
 * @returns `m00 * m11 - m01 * m10`.
 */
export function det2(m: Mat2): number {
  assertMat2(m);
  return cleanZero(m.m00 * m.m11 - m.m01 * m.m10);
}

/**
 * Computes the trace (`m00 + m11`) of a 2×2 matrix.
 *
 * @param m - Input matrix.
 * @returns Sum of diagonal entries.
 */
export function trace2(m: Mat2): number {
  assertMat2(m);
  return cleanZero(m.m00 + m.m11);
}

/**
 * Transposes a 2×2 matrix.
 *
 * @param m - Input matrix.
 * @returns Transposed matrix `mᵀ`.
 */
export function transpose2(m: Mat2): Mat2 {
  assertMat2(m);
  return mat2(m.m00, m.m10, m.m01, m.m11);
}

/**
 * Inverts a non-singular 2×2 matrix.
 *
 * @param m - Invertible matrix.
 * @param epsilon - Minimum absolute determinant threshold.
 * @returns Inverse matrix `m⁻¹`.
 * @throws {MathValidationError} When `|det(m)| <= epsilon`.
 */
export function inv2(m: Mat2, epsilon: number = DEFAULT_EPSILON): Mat2 {
  assertValidTolerance(epsilon, 'epsilon');
  const d = det2(m);
  if (Math.abs(d) <= epsilon) {
    throw new MathValidationError(
      'SINGULAR_MATRIX',
      'Cannot invert a singular 2x2 matrix.',
    );
  }
  return mat2(m.m11 / d, -m.m01 / d, -m.m10 / d, m.m00 / d);
}

/**
 * Multiplies two 2×2 matrices (`a * b`).
 *
 * @param a - Left matrix.
 * @param b - Right matrix.
 * @returns Matrix product `a * b`.
 */
export function mulMat2(a: Mat2, b: Mat2): Mat2 {
  assertMat2(a, 'a');
  assertMat2(b, 'b');
  return mat2(
    a.m00 * b.m00 + a.m01 * b.m10,
    a.m00 * b.m01 + a.m01 * b.m11,
    a.m10 * b.m00 + a.m11 * b.m10,
    a.m10 * b.m01 + a.m11 * b.m11,
  );
}

/**
 * Multiplies a 2×2 matrix by a column vector (`m * v`).
 *
 * @param m - Transformation matrix.
 * @param v - Input column vector.
 * @returns Transformed vector.
 */
export function mulMat2Vec2(m: Mat2, v: Vec2): Vec2 {
  assertMat2(m);
  assertVec2(v);
  return Object.freeze({
    x: cleanZero(m.m00 * v.x + m.m01 * v.y),
    y: cleanZero(m.m10 * v.x + m.m11 * v.y),
  });
}

/**
 * Solves the linear system `m * x = rhs` for a 2×2 non-singular matrix via Cramer's rule.
 *
 * @param m - Coefficient matrix.
 * @param rhs - Right-hand side vector.
 * @param epsilon - Minimum absolute determinant threshold.
 * @returns Unique solution vector `x`.
 * @throws {MathValidationError} When `m` is singular within `epsilon`.
 */
export function solve2x2(
  m: Mat2,
  rhs: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): Vec2 {
  assertMat2(m);
  assertVec2(rhs, 'rhs');
  assertValidTolerance(epsilon, 'epsilon');
  const d = det2(m);
  if (Math.abs(d) <= epsilon) {
    throw new MathValidationError(
      'SINGULAR_MATRIX',
      'Linear 2x2 system has no unique solution (determinant is near zero).',
    );
  }
  return Object.freeze({
    x: cleanZero((rhs.x * m.m11 - m.m01 * rhs.y) / d),
    y: cleanZero((m.m00 * rhs.y - rhs.x * m.m10) / d),
  });
}

/**
 * Builds a 2×2 counterclockwise rotation matrix for `angleRad`.
 *
 * @param angleRad - Rotation angle in radians.
 * @returns Rotation matrix.
 */
export function rotationMat2(angleRad: number): Mat2 {
  assertFiniteNumber(angleRad, 'angleRad');
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return mat2(c, -s, s, c);
}

/**
 * Builds a 2×2 axis-aligned scaling matrix.
 *
 * @param sx - Horizontal scale factor.
 * @param sy - Vertical scale factor (defaults to `sx`).
 * @returns Scaling matrix.
 */
export function scalingMat2(sx: number, sy: number = sx): Mat2 {
  assertFiniteNumber(sx, 'sx');
  assertFiniteNumber(sy, 'sy');
  return mat2(sx, 0, 0, sy);
}

/**
 * Constructs a validated immutable 3×3 matrix from three rows.
 *
 * @param r0 - First row.
 * @param r1 - Second row.
 * @param r2 - Third row.
 * @returns Deeply frozen {@link Mat3}.
 */
export function mat3(r0: Tuple3, r1: Tuple3, r2: Tuple3): Mat3 {
  const rows: Mat3 = Object.freeze([
    Object.freeze([
      cleanZero(assertFiniteNumber(r0[0], 'm[0][0]')),
      cleanZero(assertFiniteNumber(r0[1], 'm[0][1]')),
      cleanZero(assertFiniteNumber(r0[2], 'm[0][2]')),
    ]) as Tuple3,
    Object.freeze([
      cleanZero(assertFiniteNumber(r1[0], 'm[1][0]')),
      cleanZero(assertFiniteNumber(r1[1], 'm[1][1]')),
      cleanZero(assertFiniteNumber(r1[2], 'm[1][2]')),
    ]) as Tuple3,
    Object.freeze([
      cleanZero(assertFiniteNumber(r2[0], 'm[2][0]')),
      cleanZero(assertFiniteNumber(r2[1], 'm[2][1]')),
      cleanZero(assertFiniteNumber(r2[2], 'm[2][2]')),
    ]) as Tuple3,
  ]);
  return rows;
}

/**
 * Returns the 3×3 identity matrix.
 *
 * @returns Identity matrix `I₃`.
 */
export function identity3(): Mat3 {
  return mat3([1, 0, 0], [0, 1, 0], [0, 0, 1]);
}

/**
 * Returns a homogeneous 2D translation matrix by `(tx, ty)`.
 *
 * @param tx - Horizontal offset.
 * @param ty - Vertical offset.
 * @returns Translation {@link Mat3}.
 */
export function translation3(tx: number, ty: number): Mat3 {
  assertFiniteNumber(tx, 'tx');
  assertFiniteNumber(ty, 'ty');
  return mat3([1, 0, tx], [0, 1, ty], [0, 0, 1]);
}

/**
 * Returns a homogeneous 2D rotation matrix around the origin by `angleRad`.
 *
 * @param angleRad - Counterclockwise angle in radians.
 * @returns Rotation {@link Mat3}.
 */
export function rotation3(angleRad: number): Mat3 {
  assertFiniteNumber(angleRad, 'angleRad');
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return mat3([c, -s, 0], [s, c, 0], [0, 0, 1]);
}

/**
 * Returns a homogeneous 2D scaling matrix.
 *
 * @param sx - Horizontal scale factor.
 * @param sy - Vertical scale factor (defaults to `sx`).
 * @returns Scaling {@link Mat3}.
 */
export function scaling3(sx: number, sy: number = sx): Mat3 {
  assertFiniteNumber(sx, 'sx');
  assertFiniteNumber(sy, 'sy');
  return mat3([sx, 0, 0], [0, sy, 0], [0, 0, 1]);
}

/**
 * Multiplies two 3×3 matrices (`a * b`).
 *
 * @param a - Left matrix.
 * @param b - Right matrix.
 * @returns Matrix product `a * b`.
 */
export function mulMat3(a: Mat3, b: Mat3): Mat3 {
  assertMat3(a, 'a');
  assertMat3(b, 'b');
  const result: [number, number, number][] = [];
  for (let r = 0; r < 3; r += 1) {
    const rowA = a[r]!;
    const outRow: [number, number, number] = [0, 0, 0];
    for (let c = 0; c < 3; c += 1) {
      outRow[c] =
        rowA[0] * b[0][c]! + rowA[1] * b[1][c]! + rowA[2] * b[2][c]!;
    }
    result.push(outRow);
  }
  return mat3(result[0]!, result[1]!, result[2]!);
}

/**
 * Computes the determinant of a 3×3 matrix via cofactor expansion along row 0.
 *
 * @param m - Input matrix.
 * @returns Scalar determinant `det(m)`.
 */
export function det3(m: Mat3): number {
  assertMat3(m);
  const [r0, r1, r2] = m;
  return cleanZero(
    r0[0] * (r1[1] * r2[2] - r1[2] * r2[1]) -
      r0[1] * (r1[0] * r2[2] - r1[2] * r2[0]) +
      r0[2] * (r1[0] * r2[1] - r1[1] * r2[0]),
  );
}

/**
 * Applies a homogeneous 3×3 affine transform matrix to a 2D point `(x, y, 1)`.
 *
 * @param m - Transformation matrix.
 * @param p - Input 2D point.
 * @param epsilon - Tolerance for detecting a zero homogeneous divisor `w`.
 * @returns Transformed 2D point.
 * @throws {MathValidationError} When the homogeneous weight `w` is near zero.
 */
export function applyAffine(
  m: Mat3,
  p: Vec2,
  epsilon: number = DEFAULT_EPSILON,
): Vec2 {
  assertMat3(m);
  assertVec2(p, 'p');
  assertValidTolerance(epsilon, 'epsilon');
  const w = m[2][0] * p.x + m[2][1] * p.y + m[2][2];
  if (Math.abs(w) <= epsilon) {
    throw new MathValidationError(
      'SINGULAR_MATRIX',
      'Homogeneous divisor is near zero during affine transformation.',
    );
  }
  return Object.freeze({
    x: cleanZero((m[0][0] * p.x + m[0][1] * p.y + m[0][2]) / w),
    y: cleanZero((m[1][0] * p.x + m[1][1] * p.y + m[1][2]) / w),
  });
}

/**
 * Solves a 3×3 linear system `m * x = rhs` using Gaussian elimination with partial pivoting.
 *
 * @param m - 3×3 coefficient matrix.
 * @param rhs - 3-element right-hand side tuple.
 * @param epsilon - Pivot threshold for detecting singular matrices.
 * @returns Unique solution tuple `[x0, x1, x2]`.
 * @throws {MathValidationError} When the system is singular or ill-conditioned within `epsilon`.
 */
export function solve3x3(
  m: Mat3,
  rhs: Tuple3,
  epsilon: number = DEFAULT_EPSILON,
): Tuple3 {
  assertMat3(m);
  assertFiniteNumber(rhs[0], 'rhs[0]');
  assertFiniteNumber(rhs[1], 'rhs[1]');
  assertFiniteNumber(rhs[2], 'rhs[2]');
  assertValidTolerance(epsilon, 'epsilon');

  const aug: number[][] = [
    [m[0][0], m[0][1], m[0][2], rhs[0]],
    [m[1][0], m[1][1], m[1][2], rhs[1]],
    [m[2][0], m[2][1], m[2][2], rhs[2]],
  ];

  for (let col = 0; col < 3; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col]![col]!);
    for (let row = col + 1; row < 3; row += 1) {
      const candidate = Math.abs(aug[row]![col]!);
      if (candidate > maxAbs) {
        maxAbs = candidate;
        pivotRow = row;
      }
    }

    if (maxAbs <= epsilon) {
      throw new MathValidationError(
        'SINGULAR_MATRIX',
        'Linear 3x3 system has no unique solution (pivot is near zero).',
      );
    }

    if (pivotRow !== col) {
      const tmp = aug[col]!;
      aug[col] = aug[pivotRow]!;
      aug[pivotRow] = tmp;
    }

    const pivot = aug[col]![col]!;
    for (let row = col + 1; row < 3; row += 1) {
      const factor = aug[row]![col]! / pivot;
      for (let k = col; k < 4; k += 1) {
        aug[row]![k] = aug[row]![k]! - factor * aug[col]![k]!;
      }
    }
  }

  const sol: [number, number, number] = [0, 0, 0];
  for (let row = 2; row >= 0; row -= 1) {
    let sum = aug[row]![3]!;
    for (let col = row + 1; col < 3; col += 1) {
      sum -= aug[row]![col]! * sol[col]!;
    }
    sol[row] = cleanZero(sum / aug[row]![row]!);
  }

  return Object.freeze(sol) as Tuple3;
}
