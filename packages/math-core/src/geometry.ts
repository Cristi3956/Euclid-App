import { DEFAULT_EPSILON } from './constants';
import { MathValidationError, nearlyEqual } from './errors';
import { solve2x2, mat2 } from './matrices';
import { assertPositiveNumber, assertValidTolerance } from './validation';
import {
  addVec,
  angleBetween,
  assertVec2,
  cross,
  distance,
  dot,
  midpoint,
  norm,
  normalize,
  perp,
  scaleVec,
  subVec,
  vec2,
  type Vec2,
} from './vectors';

/** Alias highlighting semantic usage of {@link Vec2} as a Euclidean point. */
export type Point2D = Vec2;

/** Immutable finite line segment joining `start` and `end`. */
export interface Segment2D {
  /** First endpoint. */
  readonly start: Point2D;
  /** Second distinct endpoint. */
  readonly end: Point2D;
}

/**
 * Immutable infinite line stored in normalized implicit form `a*x + b*y + c = 0`
 * with `a² + b² = 1`, alongside two defining points.
 */
export interface Line2D {
  /** First defining point on the line. */
  readonly p1: Point2D;
  /** Second distinct defining point on the line. */
  readonly p2: Point2D;
  /** Unit normal x-component. */
  readonly a: number;
  /** Unit normal y-component. */
  readonly b: number;
  /** Signed distance offset from origin. */
  readonly c: number;
}

/** Immutable ray originating at `origin` in unit direction `direction`. */
export interface Ray2D {
  /** Starting point of the ray. */
  readonly origin: Point2D;
  /** Unit direction vector. */
  readonly direction: Vec2;
}

/** Immutable circle defined by `center` and strictly positive `radius`. */
export interface Circle2D {
  /** Center point of the circle. */
  readonly center: Point2D;
  /** Strictly positive radius. */
  readonly radius: number;
}

/** Immutable non-degenerate triangle with vertices `a`, `b`, and `c`. */
export interface Triangle2D {
  /** First vertex. */
  readonly a: Point2D;
  /** Second vertex. */
  readonly b: Point2D;
  /** Third vertex. */
  readonly c: Point2D;
}

/** Deterministic comparator ordering intersection points by `(x, y)`. */
function comparePoints(p: Point2D, q: Point2D): number {
  if (!nearlyEqual(p.x, q.x)) {
    return p.x - q.x;
  }
  return p.y - q.y;
}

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
 * Creates a validated Euclidean point within coordinate bounds.
 *
 * @param x - Horizontal coordinate.
 * @param y - Vertical coordinate.
 * @returns Frozen {@link Point2D}.
 */
export function point(x: number, y: number): Point2D {
  return vec2(x, y);
}

/**
 * Constructs a finite line segment between two distinct points.
 *
 * @param start - First endpoint.
 * @param end - Second endpoint.
 * @param epsilon - Tolerance for detecting coincident endpoints.
 * @returns Frozen {@link Segment2D}.
 * @throws {MathValidationError} When `start` and `end` coincide.
 */
export function segment(
  start: Point2D,
  end: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Segment2D {
  assertVec2(start, 'start');
  assertVec2(end, 'end');
  assertValidTolerance(epsilon, 'epsilon');
  if (distance(start, end) <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Segment endpoints must be distinct.',
    );
  }
  return Object.freeze({ start: Object.freeze({ ...start }), end: Object.freeze({ ...end }) });
}

/**
 * Computes the Euclidean length of a segment.
 *
 * @param seg - Input segment.
 * @returns Positive segment length.
 */
export function segmentLength(seg: Segment2D): number {
  return distance(seg.start, seg.end);
}

/**
 * Constructs an infinite normalized line passing through two distinct points.
 *
 * @param p1 - First point on the line.
 * @param p2 - Second distinct point on the line.
 * @param epsilon - Tolerance for detecting coincident points.
 * @returns Frozen {@link Line2D}.
 * @throws {MathValidationError} When `p1` and `p2` coincide.
 */
export function lineThroughPoints(
  p1: Point2D,
  p2: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Line2D {
  assertVec2(p1, 'p1');
  assertVec2(p2, 'p2');
  assertValidTolerance(epsilon, 'epsilon');
  const dir = subVec(p2, p1);
  if (norm(dir) <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Cannot define a line from two coincident points.',
    );
  }
  const normal = normalize(perp(dir), epsilon);
  const c = cleanZero(-(normal.x * p1.x + normal.y * p1.y));
  return Object.freeze({
    p1: Object.freeze({ ...p1 }),
    p2: Object.freeze({ ...p2 }),
    a: cleanZero(normal.x),
    b: cleanZero(normal.y),
    c,
  });
}

/**
 * Constructs a ray starting at `origin` passing through `through`.
 *
 * @param origin - Starting point.
 * @param through - Distinct point indicating ray direction.
 * @param epsilon - Tolerance for detecting coincident points.
 * @returns Frozen {@link Ray2D}.
 * @throws {MathValidationError} When `origin` and `through` coincide.
 */
export function rayFromPoints(
  origin: Point2D,
  through: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Ray2D {
  assertVec2(origin, 'origin');
  assertVec2(through, 'through');
  assertValidTolerance(epsilon, 'epsilon');
  const direction = normalize(subVec(through, origin), epsilon);
  return Object.freeze({ origin: Object.freeze({ ...origin }), direction });
}

/**
 * Constructs a circle from a center point and a strictly positive radius.
 *
 * @param center - Center point.
 * @param radius - Strictly positive radius.
 * @returns Frozen {@link Circle2D}.
 * @throws {MathValidationError} When `radius <= 0` or coordinates are invalid.
 */
export function circleFromCenterRadius(center: Point2D, radius: number): Circle2D {
  assertVec2(center, 'center');
  assertPositiveNumber(radius, 'radius');
  return Object.freeze({ center: Object.freeze({ ...center }), radius });
}

/**
 * Constructs a circle centered at `center` passing through `boundaryPoint` (Euclid's Postulate 3).
 *
 * @param center - Center point.
 * @param boundaryPoint - Distinct point on the circumference.
 * @param epsilon - Tolerance for zero radius detection.
 * @returns Frozen {@link Circle2D}.
 * @throws {MathValidationError} When `center` and `boundaryPoint` coincide within `epsilon`.
 */
export function circleFromPoints(
  center: Point2D,
  boundaryPoint: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Circle2D {
  assertVec2(center, 'center');
  assertVec2(boundaryPoint, 'boundaryPoint');
  assertValidTolerance(epsilon, 'epsilon');
  const radius = distance(center, boundaryPoint);
  if (radius <= epsilon) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Circle center and boundary point must be distinct.',
    );
  }
  return Object.freeze({ center: Object.freeze({ ...center }), radius });
}

/**
 * Returns the orientation of the ordered triple `(a, b, c)`:
 * `1` if counterclockwise, `-1` if clockwise, `0` if collinear within `epsilon`.
 *
 * @param a - First point.
 * @param b - Second point.
 * @param c - Third point.
 * @param epsilon - Area/cross-product tolerance scaled against edge lengths.
 * @returns Orientation sign `-1 | 0 | 1`.
 */
export function orientation(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): -1 | 0 | 1 {
  assertVec2(a, 'a');
  assertVec2(b, 'b');
  assertVec2(c, 'c');
  assertValidTolerance(epsilon, 'epsilon');
  const ab = subVec(b, a);
  const ac = subVec(c, a);
  const area2 = cross(ab, ac);
  const scale = Math.max(1, norm(ab), norm(ac));
  if (Math.abs(area2) <= epsilon * scale) {
    return 0;
  }
  return area2 > 0 ? 1 : -1;
}

/**
 * Checks whether three points are collinear within `epsilon`.
 *
 * @param a - First point.
 * @param b - Second point.
 * @param c - Third point.
 * @param epsilon - Positive tolerance threshold.
 * @returns `true` if collinear.
 */
export function areCollinear(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  return orientation(a, b, c, epsilon) === 0;
}

/**
 * Constructs a validated non-degenerate triangle from three non-collinear vertices.
 *
 * @param a - First vertex.
 * @param b - Second vertex.
 * @param c - Third vertex.
 * @param epsilon - Collinearity tolerance.
 * @returns Frozen {@link Triangle2D}.
 * @throws {MathValidationError} When the points are collinear or coincident.
 */
export function triangleFromPoints(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Triangle2D {
  if (areCollinear(a, b, c, epsilon)) {
    throw new MathValidationError(
      'DEGENERATE_GEOMETRY',
      'Triangle vertices must not be collinear.',
    );
  }
  return Object.freeze({
    a: Object.freeze({ ...a }),
    b: Object.freeze({ ...b }),
    c: Object.freeze({ ...c }),
  });
}

/**
 * Computes the signed perpendicular distance from point `p` to infinite line `line`.
 *
 * @param p - Query point.
 * @param line - Reference line.
 * @returns Signed perpendicular distance.
 */
export function signedPointToLineDistance(p: Point2D, line: Line2D): number {
  assertVec2(p, 'p');
  return cleanZero(line.a * p.x + line.b * p.y + line.c);
}

/**
 * Computes the non-negative perpendicular distance from point `p` to infinite line `line`.
 *
 * @param p - Query point.
 * @param line - Reference line.
 * @returns Non-negative distance.
 */
export function pointToLineDistance(p: Point2D, line: Line2D): number {
  return Math.abs(signedPointToLineDistance(p, line));
}

/**
 * Checks whether point `p` lies on infinite line `line` within `epsilon`.
 *
 * @param p - Query point.
 * @param line - Target line.
 * @param epsilon - Distance tolerance.
 * @returns `true` if `p` is within `epsilon` of `line`.
 */
export function pointOnLine(
  p: Point2D,
  line: Line2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertValidTolerance(epsilon, 'epsilon');
  return pointToLineDistance(p, line) <= epsilon;
}

/**
 * Checks whether point `p` lies on finite segment `seg` (including endpoints) within `epsilon`.
 *
 * @param p - Query point.
 * @param seg - Target segment.
 * @param epsilon - Distance tolerance.
 * @returns `true` if `p` lies on `seg`.
 */
export function pointOnSegment(
  p: Point2D,
  seg: Segment2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertVec2(p, 'p');
  assertValidTolerance(epsilon, 'epsilon');
  const ab = subVec(seg.end, seg.start);
  const ap = subVec(p, seg.start);
  const len = norm(ab);
  const lineDist = Math.abs(cross(ab, ap)) / len;
  if (lineDist > epsilon) {
    return false;
  }
  const proj = dot(ap, ab) / len;
  return proj >= -epsilon && proj <= len + epsilon;
}

/**
 * Checks whether point `p` lies on the circumference of `circle` within `epsilon`.
 *
 * @param p - Query point.
 * @param circle - Target circle.
 * @param epsilon - Radial tolerance.
 * @returns `true` if `|distance(p, center) - radius| <= epsilon`.
 */
export function pointOnCircle(
  p: Point2D,
  circle: Circle2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertVec2(p, 'p');
  return nearlyEqual(distance(p, circle.center), circle.radius, epsilon);
}

/**
 * Checks whether two infinite lines are parallel (or coincident) within `epsilon`.
 *
 * @param l1 - First line.
 * @param l2 - Second line.
 * @param epsilon - Tolerance on normal cross product.
 * @returns `true` when lines are parallel.
 */
export function areLinesParallel(
  l1: Line2D,
  l2: Line2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertValidTolerance(epsilon, 'epsilon');
  return Math.abs(l1.a * l2.b - l1.b * l2.a) <= epsilon;
}

/**
 * Checks whether two infinite lines intersect at a right angle within `epsilon`.
 *
 * @param l1 - First line.
 * @param l2 - Second line.
 * @param epsilon - Tolerance on normal dot product.
 * @returns `true` when lines are perpendicular.
 */
export function areLinesPerpendicular(
  l1: Line2D,
  l2: Line2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  assertValidTolerance(epsilon, 'epsilon');
  return Math.abs(l1.a * l2.a + l1.b * l2.b) <= epsilon;
}

/**
 * Computes the orthogonal projection (foot of perpendicular) of point `p` onto `line`.
 *
 * @param p - Point to project.
 * @param line - Target infinite line.
 * @returns Foot of the perpendicular on `line`.
 */
export function projectPointOntoLine(p: Point2D, line: Line2D): Point2D {
  const signedDist = signedPointToLineDistance(p, line);
  return Object.freeze({
    x: cleanZero(p.x - signedDist * line.a),
    y: cleanZero(p.y - signedDist * line.b),
  });
}

/**
 * Constructs the line passing through `p` perpendicular to `line`.
 *
 * @param line - Reference line.
 * @param p - Point through which the perpendicular passes.
 * @returns Frozen perpendicular {@link Line2D}.
 */
export function perpendicularThroughPoint(line: Line2D, p: Point2D): Line2D {
  assertVec2(p, 'p');
  const second = addVec(p, { x: line.a, y: line.b });
  return lineThroughPoints(p, second);
}

/**
 * Constructs the line passing through `p` parallel to `line`.
 *
 * @param line - Reference line.
 * @param p - Point through which the parallel passes.
 * @returns Frozen parallel {@link Line2D}.
 */
export function parallelThroughPoint(line: Line2D, p: Point2D): Line2D {
  assertVec2(p, 'p');
  const dir = normalize(subVec(line.p2, line.p1));
  return lineThroughPoints(p, addVec(p, dir));
}

/**
 * Constructs the perpendicular bisector of the segment between `a` and `b`.
 *
 * @param a - First endpoint.
 * @param b - Second distinct endpoint.
 * @param epsilon - Tolerance for detecting coincident points.
 * @returns Frozen perpendicular bisector {@link Line2D}.
 */
export function perpendicularBisector(
  a: Point2D,
  b: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Line2D {
  const baseLine = lineThroughPoints(a, b, epsilon);
  return perpendicularThroughPoint(baseLine, midpoint(a, b));
}

/**
 * Constructs the internal angle bisector line of angle `∠a-vertex-b`.
 *
 * @param a - Point on first ray.
 * @param vertex - Vertex point.
 * @param b - Point on second ray.
 * @param epsilon - Tolerance for degenerate or opposite rays.
 * @returns Frozen bisector {@link Line2D}.
 * @throws {MathValidationError} When the rays are degenerate or point directly opposite.
 */
export function angleBisector(
  a: Point2D,
  vertex: Point2D,
  b: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): Line2D {
  assertValidTolerance(epsilon, 'epsilon');
  const u = normalize(subVec(a, vertex), epsilon);
  const v = normalize(subVec(b, vertex), epsilon);
  const sum = addVec(u, v);
  if (norm(sum) <= epsilon) {
    // Straight angle: bisector is perpendicular to ray VA.
    return perpendicularThroughPoint(lineThroughPoints(vertex, a, epsilon), vertex);
  }
  return lineThroughPoints(vertex, addVec(vertex, sum), epsilon);
}

/**
 * Computes the unique intersection point of two non-parallel infinite lines.
 *
 * @param l1 - First line.
 * @param l2 - Second line.
 * @param epsilon - Tolerance for detecting parallel/coincident lines.
 * @returns Intersection point.
 * @throws {MathValidationError} When the lines are parallel or coincident.
 */
export function intersectLines(
  l1: Line2D,
  l2: Line2D,
  epsilon: number = DEFAULT_EPSILON,
): Point2D {
  if (areLinesParallel(l1, l2, epsilon)) {
    throw new MathValidationError(
      'NO_INTERSECTION',
      'Parallel or coincident lines do not have a unique intersection point.',
    );
  }
  const solution = solve2x2(
    mat2(l1.a, l1.b, l2.a, l2.b),
    { x: -l1.c, y: -l2.c },
    epsilon,
  );
  return Object.freeze({ x: cleanZero(solution.x), y: cleanZero(solution.y) });
}

/**
 * Computes the intersection point of two finite segments, or `null` if they do not intersect.
 * Parallel segments return `null`.
 *
 * @param s1 - First segment.
 * @param s2 - Second segment.
 * @param epsilon - Tolerance for boundary checks and parallel detection.
 * @returns Intersection point or `null`.
 */
export function intersectSegments(
  s1: Segment2D,
  s2: Segment2D,
  epsilon: number = DEFAULT_EPSILON,
): Point2D | null {
  const l1 = lineThroughPoints(s1.start, s1.end, epsilon);
  const l2 = lineThroughPoints(s2.start, s2.end, epsilon);
  if (areLinesParallel(l1, l2, epsilon)) {
    return null;
  }
  const hit = intersectLines(l1, l2, epsilon);
  if (pointOnSegment(hit, s1, epsilon) && pointOnSegment(hit, s2, epsilon)) {
    return hit;
  }
  return null;
}

/**
 * Computes all intersection points between an infinite line and a circle,
 * ordered deterministically by `(x, y)`.
 *
 * @param line - Infinite line.
 * @param circle - Circle.
 * @param epsilon - Tolerance for tangency detection.
 * @returns 0, 1, or 2 distinct intersection points.
 */
export function intersectLineCircle(
  line: Line2D,
  circle: Circle2D,
  epsilon: number = DEFAULT_EPSILON,
): readonly Point2D[] {
  assertValidTolerance(epsilon, 'epsilon');
  const foot = projectPointOntoLine(circle.center, line);
  const d = distance(circle.center, foot);

  if (d > circle.radius + epsilon) {
    return Object.freeze([]);
  }
  if (Math.abs(d - circle.radius) <= epsilon) {
    return Object.freeze([foot]);
  }

  const offset = Math.sqrt(Math.max(0, circle.radius * circle.radius - d * d));
  const dir = normalize(subVec(line.p2, line.p1), epsilon);
  const p1 = addVec(foot, scaleVec(dir, offset));
  const p2 = subVec(foot, scaleVec(dir, offset));
  const points = [p1, p2].sort(comparePoints);
  return Object.freeze(points);
}

/**
 * Computes all intersection points between two distinct circles,
 * ordered deterministically by `(x, y)`.
 *
 * @param c1 - First circle.
 * @param c2 - Second circle.
 * @param epsilon - Tolerance for tangency and concentricity checks.
 * @returns 0, 1, or 2 distinct intersection points.
 * @throws {MathValidationError} When the circles are coincident (infinitely many intersections).
 */
export function intersectCircles(
  c1: Circle2D,
  c2: Circle2D,
  epsilon: number = DEFAULT_EPSILON,
): readonly Point2D[] {
  assertValidTolerance(epsilon, 'epsilon');
  const d = distance(c1.center, c2.center);

  if (d <= epsilon) {
    if (Math.abs(c1.radius - c2.radius) <= epsilon) {
      throw new MathValidationError(
        'NO_INTERSECTION',
        'Coincident circles have infinitely many intersection points.',
      );
    }
    return Object.freeze([]);
  }

  if (d > c1.radius + c2.radius + epsilon || d < Math.abs(c1.radius - c2.radius) - epsilon) {
    return Object.freeze([]);
  }

  const a = (c1.radius * c1.radius - c2.radius * c2.radius + d * d) / (2 * d);
  const hSquared = c1.radius * c1.radius - a * a;
  const dir = scaleVec(subVec(c2.center, c1.center), 1 / d);
  const base = addVec(c1.center, scaleVec(dir, a));

  if (hSquared <= epsilon * epsilon) {
    return Object.freeze([base]);
  }

  const h = Math.sqrt(Math.max(0, hSquared));
  const normal = perp(dir);
  const p1 = addVec(base, scaleVec(normal, h));
  const p2 = subVec(base, scaleVec(normal, h));

  return Object.freeze([p1, p2].sort(comparePoints));
}

/**
 * Computes the unsigned interior angle (in radians) at vertex `vertex` formed by `a - vertex - b`.
 *
 * @param a - Point on first arm.
 * @param vertex - Angle vertex.
 * @param b - Point on second arm.
 * @param epsilon - Tolerance for degenerate arms.
 * @returns Interior angle in radians `[0, π]`.
 */
export function interiorAngle(
  a: Point2D,
  vertex: Point2D,
  b: Point2D,
  epsilon: number = DEFAULT_EPSILON,
): number {
  return angleBetween(subVec(a, vertex), subVec(b, vertex), epsilon);
}

/**
 * Computes the unsigned area of a triangle via the 2D cross product.
 *
 * @param tri - Input triangle.
 * @returns Strictly positive area.
 */
export function triangleArea(tri: Triangle2D): number {
  return Math.abs(cross(subVec(tri.b, tri.a), subVec(tri.c, tri.a))) / 2;
}

/**
 * Computes the perimeter `|AB| + |BC| + |CA|` of a triangle.
 *
 * @param tri - Input triangle.
 * @returns Strictly positive perimeter.
 */
export function trianglePerimeter(tri: Triangle2D): number {
  return distance(tri.a, tri.b) + distance(tri.b, tri.c) + distance(tri.c, tri.a);
}

/**
 * Computes the three interior angles `(∠A, ∠B, ∠C)` of a triangle in radians.
 *
 * @param tri - Input triangle.
 * @returns Tuple of angles summing to `π`.
 */
export function triangleAngles(tri: Triangle2D): readonly [number, number, number] {
  return Object.freeze([
    interiorAngle(tri.b, tri.a, tri.c),
    interiorAngle(tri.a, tri.b, tri.c),
    interiorAngle(tri.a, tri.c, tri.b),
  ]);
}

/**
 * Checks whether all three sides of `tri` are equal within `epsilon`.
 *
 * @param tri - Input triangle.
 * @param epsilon - Length comparison tolerance.
 * @returns `true` if equilateral.
 */
export function isEquilateral(
  tri: Triangle2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  const ab = distance(tri.a, tri.b);
  const bc = distance(tri.b, tri.c);
  const ca = distance(tri.c, tri.a);
  return nearlyEqual(ab, bc, epsilon) && nearlyEqual(bc, ca, epsilon);
}

/**
 * Checks whether at least two sides of `tri` are equal within `epsilon`.
 *
 * @param tri - Input triangle.
 * @param epsilon - Length comparison tolerance.
 * @returns `true` if isosceles.
 */
export function isIsosceles(
  tri: Triangle2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  const ab = distance(tri.a, tri.b);
  const bc = distance(tri.b, tri.c);
  const ca = distance(tri.c, tri.a);
  return (
    nearlyEqual(ab, bc, epsilon) ||
    nearlyEqual(bc, ca, epsilon) ||
    nearlyEqual(ca, ab, epsilon)
  );
}

/**
 * Checks whether any interior angle of `tri` equals `π / 2` within `epsilon`.
 *
 * @param tri - Input triangle.
 * @param epsilon - Angle comparison tolerance in radians.
 * @returns `true` if right-angled.
 */
export function isRightTriangle(
  tri: Triangle2D,
  epsilon: number = DEFAULT_EPSILON,
): boolean {
  const [angleA, angleB, angleC] = triangleAngles(tri);
  const right = Math.PI / 2;
  return (
    nearlyEqual(angleA, right, epsilon) ||
    nearlyEqual(angleB, right, epsilon) ||
    nearlyEqual(angleC, right, epsilon)
  );
}

/**
 * Computes the unique circumcircle passing through all three vertices of a triangle.
 *
 * @param tri - Non-degenerate triangle.
 * @param epsilon - Tolerance for perpendicular bisector intersection.
 * @returns Circumcircle centered at the circumcenter.
 */
export function circumcircle(
  tri: Triangle2D,
  epsilon: number = DEFAULT_EPSILON,
): Circle2D {
  const b1 = perpendicularBisector(tri.a, tri.b, epsilon);
  const b2 = perpendicularBisector(tri.b, tri.c, epsilon);
  const center = intersectLines(b1, b2, epsilon);
  return circleFromPoints(center, tri.a, epsilon);
}
