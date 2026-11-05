import { describe, expect, it } from 'vitest';
import {
  angleBisector,
  areCollinear,
  areLinesParallel,
  areLinesPerpendicular,
  circleFromCenterRadius,
  circleFromPoints,
  circumcircle,
  distance,
  interiorAngle,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
  intersectSegments,
  isEquilateral,
  isIsosceles,
  isRightTriangle,
  lineThroughPoints,
  MathValidationError,
  nearlyEqual,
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
  vecNearlyEqual,
} from '../src/index';

describe('Euclidean primitives and guards', () => {
  it('constructs segments, lines, rays, and circles cleanly', () => {
    const a = point(0, 0);
    const b = point(3, 4);

    const seg = segment(a, b);
    expect(segmentLength(seg)).toBe(5);
    expect(() => segment(a, a)).toThrowError(MathValidationError);

    const line = lineThroughPoints(point(0, 0), point(2, 0));
    expect(pointOnLine(point(5, 0), line)).toBe(true);
    expect(pointOnLine(point(5, 1), line)).toBe(false);
    expect(pointToLineDistance(point(3, 4), line)).toBe(4);
    expect(signedPointToLineDistance(point(3, 4), line)).toBe(4);
    expect(signedPointToLineDistance(point(3, -4), line)).toBe(-4);
    expect(() => lineThroughPoints(a, a)).toThrowError(MathValidationError);

    const ray = rayFromPoints(a, b);
    expect(vecNearlyEqual(ray.direction, point(0.6, 0.8))).toBe(true);
    expect(() => rayFromPoints(a, a)).toThrowError(MathValidationError);

    const c1 = circleFromCenterRadius(a, 5);
    const c2 = circleFromPoints(a, b);
    expect(c1.radius).toBe(c2.radius);
    expect(pointOnCircle(point(5, 0), c1)).toBe(true);
    expect(pointOnCircle(point(4, 0), c1)).toBe(false);
    expect(() => circleFromCenterRadius(a, 0)).toThrowError(MathValidationError);
    expect(() => circleFromPoints(a, a)).toThrowError(MathValidationError);
  });

  it('evaluates point-on-segment and orientation predicates', () => {
    const seg = segment(point(0, 0), point(10, 0));
    expect(pointOnSegment(point(4, 0), seg)).toBe(true);
    expect(pointOnSegment(point(0, 0), seg)).toBe(true);
    expect(pointOnSegment(point(12, 0), seg)).toBe(false);
    expect(pointOnSegment(point(4, 1), seg)).toBe(false);

    expect(orientation(point(0, 0), point(1, 0), point(1, 1))).toBe(1);
    expect(orientation(point(0, 0), point(1, 0), point(1, -1))).toBe(-1);
    expect(orientation(point(0, 0), point(2, 2), point(5, 5))).toBe(0);
    expect(areCollinear(point(0, 0), point(2, 2), point(5, 5))).toBe(true);
    expect(areCollinear(point(0, 0), point(2, 2), point(5, 4))).toBe(false);
  });
});

describe('compass-and-straightedge constructions and intersections', () => {
  it('constructs projections, perpendiculars, parallels, and bisectors', () => {
    const xAxis = lineThroughPoints(point(0, 0), point(4, 0));
    expect(vecNearlyEqual(projectPointOntoLine(point(3, 5), xAxis), point(3, 0))).toBe(true);

    const perpLine = perpendicularThroughPoint(xAxis, point(3, 5));
    expect(areLinesPerpendicular(xAxis, perpLine)).toBe(true);

    const parLine = parallelThroughPoint(xAxis, point(0, 2));
    expect(areLinesParallel(xAxis, parLine)).toBe(true);
    expect(pointOnLine(point(9, 2), parLine)).toBe(true);

    const pb = perpendicularBisector(point(0, 0), point(6, 0));
    expect(pointOnLine(point(3, 7), pb)).toBe(true);
    expect(areLinesPerpendicular(xAxis, pb)).toBe(true);

    const bis = angleBisector(point(1, 0), point(0, 0), point(0, 1));
    expect(pointOnLine(point(3, 3), bis)).toBe(true);

    const straightBis = angleBisector(point(1, 0), point(0, 0), point(-1, 0));
    expect(areLinesPerpendicular(xAxis, straightBis)).toBe(true);
  });

  it('intersects lines and segments cleanly', () => {
    const l1 = lineThroughPoints(point(0, 0), point(2, 2));
    const l2 = lineThroughPoints(point(0, 2), point(2, 0));
    expect(vecNearlyEqual(intersectLines(l1, l2), point(1, 1))).toBe(true);

    const parallel = parallelThroughPoint(l1, point(0, 1));
    expect(() => intersectLines(l1, parallel)).toThrowError(MathValidationError);

    expect(
      vecNearlyEqual(
        intersectSegments(segment(point(0, 0), point(2, 2)), segment(point(0, 2), point(2, 0)))!,
        point(1, 1),
      ),
    ).toBe(true);
    expect(
      intersectSegments(segment(point(0, 0), point(0.5, 0.5)), segment(point(0, 2), point(2, 0))),
    ).toBeNull();
    expect(
      intersectSegments(segment(point(0, 0), point(2, 0)), segment(point(0, 1), point(2, 1))),
    ).toBeNull();
  });

  it('intersects lines with circles across 0, 1, and 2 hit cases', () => {
    const circle = circleFromCenterRadius(point(0, 0), 5);

    expect(intersectLineCircle(lineThroughPoints(point(-10, 6), point(10, 6)), circle)).toEqual([]);

    const tangent = intersectLineCircle(lineThroughPoints(point(-10, 5), point(10, 5)), circle);
    expect(tangent).toHaveLength(1);
    expect(vecNearlyEqual(tangent[0]!, point(0, 5))).toBe(true);

    const secant = intersectLineCircle(lineThroughPoints(point(-10, 0), point(10, 0)), circle);
    expect(secant).toHaveLength(2);
    expect(vecNearlyEqual(secant[0]!, point(-5, 0))).toBe(true);
    expect(vecNearlyEqual(secant[1]!, point(5, 0))).toBe(true);

    const verticalSecant = intersectLineCircle(
      lineThroughPoints(point(0, -10), point(0, 10)),
      circle,
    );
    expect(verticalSecant).toHaveLength(2);
    expect(vecNearlyEqual(verticalSecant[0]!, point(0, -5))).toBe(true);
    expect(vecNearlyEqual(verticalSecant[1]!, point(0, 5))).toBe(true);
  });

  it('intersects circles including Euclid I.1 equilateral construction and edge cases', () => {
    const a = point(0, 0);
    const b = point(2, 0);
    const hits = intersectCircles(circleFromPoints(a, b), circleFromPoints(b, a));
    expect(hits).toHaveLength(2);
    const c = hits[1]!;
    expect(vecNearlyEqual(c, point(1, Math.sqrt(3)))).toBe(true);

    const tangent = intersectCircles(
      circleFromCenterRadius(point(0, 0), 3),
      circleFromCenterRadius(point(5, 0), 2),
    );
    expect(tangent).toHaveLength(1);
    expect(vecNearlyEqual(tangent[0]!, point(3, 0))).toBe(true);

    expect(
      intersectCircles(
        circleFromCenterRadius(point(0, 0), 1),
        circleFromCenterRadius(point(5, 0), 1),
      ),
    ).toEqual([]);
    expect(
      intersectCircles(
        circleFromCenterRadius(point(0, 0), 5),
        circleFromCenterRadius(point(0, 0), 2),
      ),
    ).toEqual([]);
    expect(() =>
      intersectCircles(
        circleFromCenterRadius(point(1, 1), 3),
        circleFromCenterRadius(point(1, 1), 3),
      ),
    ).toThrowError(MathValidationError);
  });
});

describe('triangle metrics, classifications, and circumcircle', () => {
  it('validates triangles and verifies equilateral, isosceles, and right classifications', () => {
    expect(() => triangleFromPoints(point(0, 0), point(1, 1), point(2, 2))).toThrowError(
      MathValidationError,
    );

    const eq = triangleFromPoints(point(0, 0), point(2, 0), point(1, Math.sqrt(3)));
    expect(isEquilateral(eq)).toBe(true);
    expect(isIsosceles(eq)).toBe(true);
    expect(isRightTriangle(eq)).toBe(false);
    expect(trianglePerimeter(eq)).toBeCloseTo(6);
    expect(triangleArea(eq)).toBeCloseTo(Math.sqrt(3));

    const [a1, a2, a3] = triangleAngles(eq);
    expect(a1 + a2 + a3).toBeCloseTo(Math.PI);
    expect(a1).toBeCloseTo(Math.PI / 3);
    expect(interiorAngle(eq.b, eq.a, eq.c)).toBeCloseTo(Math.PI / 3);

    const right = triangleFromPoints(point(0, 0), point(3, 0), point(0, 4));
    expect(isRightTriangle(right)).toBe(true);
    expect(isIsosceles(right)).toBe(false);
    expect(isEquilateral(right)).toBe(false);
    expect(triangleArea(right)).toBeCloseTo(6);
    expect(trianglePerimeter(right)).toBeCloseTo(12);

    const iso = triangleFromPoints(point(0, 0), point(4, 0), point(2, 5));
    expect(isIsosceles(iso)).toBe(true);
    expect(isEquilateral(iso)).toBe(false);

    const cc = circumcircle(right);
    expect(vecNearlyEqual(cc.center, point(1.5, 2))).toBe(true);
    expect(nearlyEqual(cc.radius, 2.5)).toBe(true);
    expect(distance(cc.center, right.b)).toBeCloseTo(2.5);
  });
});
