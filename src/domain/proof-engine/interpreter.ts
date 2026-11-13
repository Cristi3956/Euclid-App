import {
  addVec,
  circleFromCenterRadius,
  circleFromPoints,
  complexRotatePoint,
  distance,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
  lerpVec,
  lineThroughPoints,
  MathValidationError,
  midpoint,
  normalize,
  point,
  projectPointOntoLine,
  scaleVec,
  subVec,
  type Point2D,
} from '@euclid/math-core';
import { fail, ok, type ValidationResult } from '../validation';
import type {
  IntersectionPick,
  ProofScript,
  ProofStep,
  SceneAngleMark,
  SceneCircle,
  SceneLine,
  ScenePoint,
  ScenePolygon,
  SceneSegment,
  SceneState,
  SceneTick,
} from './types';

/** Creates an empty initial {@link SceneState} before step 0 runs. */
export function createEmptyScene(): SceneState {
  return Object.freeze({
    stepIndex: -1,
    points: new Map<string, ScenePoint>(),
    segments: Object.freeze([]),
    lines: new Map<string, SceneLine>(),
    circles: new Map<string, SceneCircle>(),
    polygons: Object.freeze([]),
    angles: Object.freeze([]),
    ticks: Object.freeze([]),
    activeIds: new Set<string>(),
  });
}

/** Picks one intersection point deterministically by cardinal direction. */
function pickIntersection(
  candidates: readonly Point2D[],
  pick: IntersectionPick,
  actionId: string,
): ValidationResult<Point2D> {
  if (candidates.length === 0) {
    return fail('NO_INTERSECTION', `Action "${actionId}" produced no intersection points.`);
  }
  if (pick === 'left') return ok(candidates[0]!);
  if (pick === 'right') return ok(candidates[candidates.length - 1]!);
  let best = candidates[0]!;
  for (let i = 1; i < candidates.length; i += 1) {
    const candidate = candidates[i]!;
    if (pick === 'upper' && candidate.y > best.y) best = candidate;
    if (pick === 'lower' && candidate.y < best.y) best = candidate;
  }
  return ok(best);
}

/** Looks up a required point from mutable map state. */
function requirePoint(
  points: Map<string, ScenePoint>,
  id: string,
  actionId: string,
): ValidationResult<Point2D> {
  const found = points.get(id);
  if (!found) {
    return fail('MISSING_POINT', `Action "${actionId}" references unknown point "${id}".`);
  }
  return ok(found.position);
}

/** Looks up a required line from mutable map state. */
function requireLine(
  lines: Map<string, SceneLine>,
  id: string,
  actionId: string,
): ValidationResult<SceneLine> {
  const found = lines.get(id);
  if (!found) {
    return fail('MISSING_LINE', `Action "${actionId}" references unknown line "${id}".`);
  }
  return ok(found);
}

/** Looks up a required circle from mutable map state. */
function requireCircle(
  circles: Map<string, SceneCircle>,
  id: string,
  actionId: string,
): ValidationResult<SceneCircle> {
  const found = circles.get(id);
  if (!found) {
    return fail('MISSING_CIRCLE', `Action "${actionId}" references unknown circle "${id}".`);
  }
  return ok(found);
}

/**
 * Executes a single {@link ProofStep} against an immutable {@link SceneState},
 * returning a new immutable scene with `activeIds` containing everything added in this step.
 * All mathematical errors are caught and converted into structured failures.
 *
 * @param scene - Previous geometric state.
 * @param step - Step specification to execute.
 * @param nextStepIndex - Zero-based index to assign to the resulting scene.
 * @returns Updated {@link SceneState} or structured validation failure.
 */
export function executeProofStep(
  scene: SceneState,
  step: ProofStep,
  nextStepIndex: number,
  pointOverrides?: ReadonlyMap<string, Point2D>,
): ValidationResult<SceneState> {
  const points = new Map<string, ScenePoint>(scene.points);
  const segments: SceneSegment[] = [...scene.segments];
  const lines = new Map<string, SceneLine>(scene.lines);
  const circles = new Map<string, SceneCircle>(scene.circles);
  const polygons: ScenePolygon[] = [...scene.polygons];
  const angles: SceneAngleMark[] = [...scene.angles];
  const ticks: SceneTick[] = [...scene.ticks];
  const activeIds = new Set<string>();

  try {
    for (const action of step.actions) {
      activeIds.add(action.id);

      switch (action.kind) {
        case 'define-point': {
          const override = pointOverrides?.get(action.id);
          const pos = override ? point(override.x, override.y) : point(action.x, action.y);
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: pos,
          }));
          break;
        }
        case 'segment': {
          const from = requirePoint(points, action.from, action.id);
          if (!from.ok) return from;
          const to = requirePoint(points, action.to, action.id);
          if (!to.ok) return to;
          segments.push(Object.freeze({
            id: action.id,
            start: from.value,
            end: to.value,
            style: action.style ?? 'primary',
          }));
          break;
        }
        case 'line': {
          const p1 = requirePoint(points, action.p1, action.id);
          if (!p1.ok) return p1;
          const p2 = requirePoint(points, action.p2, action.id);
          if (!p2.ok) return p2;
          lines.set(action.id, Object.freeze({
            id: action.id,
            line: lineThroughPoints(p1.value, p2.value),
            style: action.style ?? 'auxiliary',
          }));
          break;
        }
        case 'circle-from-points': {
          const center = requirePoint(points, action.center, action.id);
          if (!center.ok) return center;
          const boundary = requirePoint(points, action.boundary, action.id);
          if (!boundary.ok) return boundary;
          circles.set(action.id, Object.freeze({
            id: action.id,
            circle: circleFromPoints(center.value, boundary.value),
            style: action.style ?? 'construction',
          }));
          break;
        }
        case 'circle-radius': {
          const center = requirePoint(points, action.center, action.id);
          if (!center.ok) return center;
          const rFrom = requirePoint(points, action.radiusFrom, action.id);
          if (!rFrom.ok) return rFrom;
          const rTo = requirePoint(points, action.radiusTo, action.id);
          if (!rTo.ok) return rTo;
          circles.set(action.id, Object.freeze({
            id: action.id,
            circle: circleFromCenterRadius(center.value, distance(rFrom.value, rTo.value)),
            style: action.style ?? 'construction',
          }));
          break;
        }
        case 'intersect-circles': {
          const cA = requireCircle(circles, action.circleA, action.id);
          if (!cA.ok) return cA;
          const cB = requireCircle(circles, action.circleB, action.id);
          if (!cB.ok) return cB;
          const picked = pickIntersection(
            intersectCircles(cA.value.circle, cB.value.circle),
            action.pick,
            action.id,
          );
          if (!picked.ok) return picked;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: picked.value,
          }));
          break;
        }
        case 'intersect-line-circle': {
          const line = requireLine(lines, action.line, action.id);
          if (!line.ok) return line;
          const circle = requireCircle(circles, action.circle, action.id);
          if (!circle.ok) return circle;
          const picked = pickIntersection(
            intersectLineCircle(line.value.line, circle.value.circle),
            action.pick,
            action.id,
          );
          if (!picked.ok) return picked;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: picked.value,
          }));
          break;
        }
        case 'intersect-lines': {
          const lA = requireLine(lines, action.lineA, action.id);
          if (!lA.ok) return lA;
          const lB = requireLine(lines, action.lineB, action.id);
          if (!lB.ok) return lB;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: intersectLines(lA.value.line, lB.value.line),
          }));
          break;
        }
        case 'point-on-segment': {
          const from = requirePoint(points, action.from, action.id);
          if (!from.ok) return from;
          const to = requirePoint(points, action.to, action.id);
          if (!to.ok) return to;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: lerpVec(from.value, to.value, action.t),
          }));
          break;
        }
        case 'extend-segment': {
          const from = requirePoint(points, action.from, action.id);
          if (!from.ok) return from;
          const to = requirePoint(points, action.to, action.id);
          if (!to.ok) return to;
          const dir = normalize(subVec(to.value, from.value));
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: addVec(to.value, scaleVec(dir, action.distance)),
          }));
          break;
        }
        case 'midpoint': {
          const from = requirePoint(points, action.from, action.id);
          if (!from.ok) return from;
          const to = requirePoint(points, action.to, action.id);
          if (!to.ok) return to;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: midpoint(from.value, to.value),
          }));
          break;
        }
        case 'perpendicular-foot': {
          const pt = requirePoint(points, action.point, action.id);
          if (!pt.ok) return pt;
          const line = requireLine(lines, action.line, action.id);
          if (!line.ok) return line;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: projectPointOntoLine(pt.value, line.value.line),
          }));
          break;
        }
        case 'rotate-point': {
          const pt = requirePoint(points, action.point, action.id);
          if (!pt.ok) return pt;
          const center = requirePoint(points, action.center, action.id);
          if (!center.ok) return center;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: complexRotatePoint(pt.value, center.value, action.angleRad),
          }));
          break;
        }
        case 'translate-point': {
          const pt = requirePoint(points, action.point, action.id);
          if (!pt.ok) return pt;
          points.set(action.id, Object.freeze({
            id: action.id,
            label: action.label,
            position: point(pt.value.x + action.dx, pt.value.y + action.dy),
          }));
          break;
        }
        case 'polygon': {
          const vertices: Point2D[] = [];
          for (const vid of action.vertices) {
            const p = requirePoint(points, vid, action.id);
            if (!p.ok) return p;
            vertices.push(p.value);
          }
          polygons.push(Object.freeze({
            id: action.id,
            vertices: Object.freeze(vertices),
            tint: action.tint,
          }));
          break;
        }
        case 'angle-mark': {
          const a = requirePoint(points, action.a, action.id);
          if (!a.ok) return a;
          const vertex = requirePoint(points, action.vertex, action.id);
          if (!vertex.ok) return vertex;
          const b = requirePoint(points, action.b, action.id);
          if (!b.ok) return b;
          angles.push(Object.freeze({
            id: action.id,
            a: a.value,
            vertex: vertex.value,
            b: b.value,
            tint: action.tint,
            right: action.right ?? false,
            radius: action.radius ?? 0.45,
          }));
          break;
        }
        case 'tick-segment': {
          const from = requirePoint(points, action.from, action.id);
          if (!from.ok) return from;
          const to = requirePoint(points, action.to, action.id);
          if (!to.ok) return to;
          ticks.push(Object.freeze({
            id: action.id,
            start: from.value,
            end: to.value,
            ticks: action.ticks,
          }));
          break;
        }
        case 'note': {
          break;
        }
      }
    }
  } catch (error) {
    if (error instanceof MathValidationError) {
      return fail(error.code, error.message);
    }
    return fail('UNKNOWN_EXECUTION_ERROR', 'Unexpected error executing proof step.');
  }

  return ok(
    Object.freeze({
      stepIndex: nextStepIndex,
      points,
      segments: Object.freeze(segments),
      lines,
      circles,
      polygons: Object.freeze(polygons),
      angles: Object.freeze(angles),
      ticks: Object.freeze(ticks),
      activeIds,
    }),
  );
}

/**
 * Evaluates a {@link ProofScript} from step `0` through `targetStepIndex` inclusive.
 * Passing `-1` returns an empty initial scene.
 *
 * @param script - Proof script to execute.
 * @param targetStepIndex - Zero-based step index (`-1` to `script.steps.length - 1`).
 * @returns Resulting {@link SceneState} or structured validation failure.
 */
export function executeProofUpTo(
  script: ProofScript,
  targetStepIndex: number,
  pointOverrides?: ReadonlyMap<string, Point2D>,
): ValidationResult<SceneState> {
  if (!Number.isInteger(targetStepIndex) || targetStepIndex < -1 || targetStepIndex >= script.steps.length) {
    return fail(
      'INVALID_STEP_INDEX',
      `Step index ${String(targetStepIndex)} is out of bounds for "${script.propositionId}" (valid: -1..${String(script.steps.length - 1)}).`,
    );
  }

  let scene = createEmptyScene();
  for (let i = 0; i <= targetStepIndex; i += 1) {
    const stepResult = executeProofStep(scene, script.steps[i]!, i, pointOverrides);
    if (!stepResult.ok) {
      return stepResult;
    }
    scene = stepResult.value;
  }
  return ok(scene);
}

/**
 * Evaluates every step of a {@link ProofScript}, verifying end-to-end constructibility
 * and returning all intermediate {@link SceneState} snapshots.
 *
 * @param script - Proof script to verify and evaluate.
 * @returns Array of scenes (`length === script.steps.length`) or the first failure.
 */
export function evaluateAllSteps(
  script: ProofScript,
): ValidationResult<readonly SceneState[]> {
  const scenes: SceneState[] = [];
  let current = createEmptyScene();
  for (let i = 0; i < script.steps.length; i += 1) {
    const stepResult = executeProofStep(current, script.steps[i]!, i);
    if (!stepResult.ok) {
      return stepResult;
    }
    current = stepResult.value;
    scenes.push(current);
  }
  return ok(Object.freeze(scenes));
}
