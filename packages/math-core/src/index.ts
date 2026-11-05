/**
 * Public entry point for `@euclid/math-core`.
 *
 * This standalone package provides from-scratch numeric validation, 2D vectors,
 * complex numbers, 2×2/3×3 linear algebra, and Euclidean compass-and-straightedge
 * geometry primitives with zero dependencies on the application or UI tiers.
 *
 * @packageDocumentation
 */
export { DEFAULT_EPSILON, MATH_CORE_INFO, MAX_COORDINATE_MAGNITUDE } from './constants';
export { assertFiniteNumber, MathValidationError, nearlyEqual } from './errors';
export type { MathErrorCode } from './errors';
export {
  assertCoordinate,
  assertNonNegativeNumber,
  assertPositiveNumber,
  assertValidTolerance,
} from './validation';
export {
  addVec,
  angleBetween,
  assertVec2,
  cross,
  distance,
  distanceSquared,
  dot,
  lerpVec,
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
} from './vectors';
export type { Vec2 } from './vectors';
export {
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
} from './complex';
export type { Complex } from './complex';
export {
  applyAffine,
  det2,
  det3,
  identity3,
  inv2,
  mat2,
  mat3,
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
} from './matrices';
export type { Mat2, Mat3, Tuple3 } from './matrices';
export {
  angleBisector,
  areCollinear,
  areLinesParallel,
  areLinesPerpendicular,
  circleFromCenterRadius,
  circleFromPoints,
  circumcircle,
  interiorAngle,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
  intersectSegments,
  isEquilateral,
  isIsosceles,
  isRightTriangle,
  lineThroughPoints,
  orientation,
  parallelThroughPoint,
  perpendicularBisector,
  perpendicularThroughPoint,
  point,
  pointOnCircle,
  pointOnLine,
  pointOnSegment,
  pointToLineDistance,
  projectPointOntoLine,
  rayFromPoints,
  segment,
  segmentLength,
  signedPointToLineDistance,
  triangleAngles,
  triangleArea,
  triangleFromPoints,
  trianglePerimeter,
} from './geometry';
export type {
  Circle2D,
  Line2D,
  Point2D,
  Ray2D,
  Segment2D,
  Triangle2D,
} from './geometry';
