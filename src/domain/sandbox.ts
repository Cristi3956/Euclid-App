import {
  circleFromPoints,
  distance,
  interiorAngle,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
  lineThroughPoints,
  MathValidationError,
  midpoint,
  point,
  type Circle2D,
  type Line2D,
  type Point2D,
} from '@euclid/math-core';
import { fail, ok, type ValidationResult } from './validation';

/** Active construction tool available in the free-form Compass & Straightedge Sandbox. */
export type SandboxTool =
  | 'point'
  | 'segment'
  | 'line'
  | 'circle'
  | 'intersect'
  | 'midpoint'
  | 'measure';

/** Named point stored inside the sandbox. */
export interface SandboxPoint {
  readonly id: string;
  readonly label: string;
  readonly position: Point2D;
}

/** Straight segment joining two sandbox points (Postulate 1). */
export interface SandboxSegment {
  readonly id: string;
  readonly fromId: string;
  readonly toId: string;
}

/** Infinite straight line passing through two sandbox points (Postulate 2). */
export interface SandboxLine {
  readonly id: string;
  readonly p1Id: string;
  readonly p2Id: string;
  readonly line: Line2D;
}

/** Circle defined by center and boundary point (Postulate 3). */
export interface SandboxCircle {
  readonly id: string;
  readonly centerId: string;
  readonly boundaryId: string;
  readonly circle: Circle2D;
}

/** Referenceable curve handle used by the intersection tool. */
export type SandboxCurveRef =
  | { readonly kind: 'line'; readonly id: string }
  | { readonly kind: 'circle'; readonly id: string };

/** Recorded geometric measurement (distance or interior angle). */
export interface SandboxMeasurement {
  readonly kind: 'distance' | 'angle';
  readonly label: string;
  readonly value: number;
  readonly formatted: string;
}

/** Complete immutable state snapshot for the free-form Sandbox (supports undo/reset). */
export interface SandboxState {
  readonly points: readonly SandboxPoint[];
  readonly segments: readonly SandboxSegment[];
  readonly lines: readonly SandboxLine[];
  readonly circles: readonly SandboxCircle[];
  readonly nextPointNumber: number;
  readonly nextId: number;
  readonly lastMeasurement: SandboxMeasurement | null;
}

/** Generates clean Euclidean labels: `A`–`Z`, then `P1`, `P2`, ... */
export function formatSandboxLabel(index: number): string {
  if (index < 26) {
    return String.fromCharCode(65 + index);
  }
  return `P${String(index - 25)}`;
}

/** Returns a fresh empty sandbox workspace. */
export function createEmptySandbox(): SandboxState {
  return Object.freeze({
    points: Object.freeze([]),
    segments: Object.freeze([]),
    lines: Object.freeze([]),
    circles: Object.freeze([]),
    nextPointNumber: 0,
    nextId: 1,
    lastMeasurement: null,
  });
}

/** Converts any thrown error into a structured validation failure. */
function toFailure(error: unknown): ValidationResult<SandboxState> {
  if (error instanceof MathValidationError) {
    return fail(error.code, error.message);
  }
  return fail('UNKNOWN_SANDBOX_ERROR', 'Unable to perform geometric operation.');
}

/** Looks up a sandbox point by ID safely. */
function findPoint(state: SandboxState, id: string): SandboxPoint | null {
  return state.points.find((p) => p.id === id) ?? null;
}

/** Adds a validated point at `(x, y)` to the sandbox. */
export function addSandboxPoint(
  state: SandboxState,
  x: number,
  y: number,
  customLabel?: string,
): ValidationResult<SandboxState> {
  try {
    const pos = point(x, y);
    const id = `sp-${String(state.nextId)}`;
    const label = customLabel ?? formatSandboxLabel(state.nextPointNumber);
    const newPoint: SandboxPoint = Object.freeze({ id, label, position: pos });
    return ok(
      Object.freeze({
        ...state,
        points: Object.freeze([...state.points, newPoint]),
        nextPointNumber: state.nextPointNumber + 1,
        nextId: state.nextId + 1,
      }),
    );
  } catch (error) {
    return toFailure(error);
  }
}

/** Adds a Postulate 1 segment joining two distinct existing points. */
export function addSandboxSegment(
  state: SandboxState,
  fromId: string,
  toId: string,
): ValidationResult<SandboxState> {
  const a = findPoint(state, fromId);
  const b = findPoint(state, toId);
  if (!a || !b) {
    return fail('MISSING_POINT', 'Select two existing points to draw a segment.');
  }
  if (fromId === toId) {
    return fail('DEGENERATE_GEOMETRY', 'Segment endpoints must be distinct.');
  }
  const seg: SandboxSegment = Object.freeze({
    id: `ss-${String(state.nextId)}`,
    fromId,
    toId,
  });
  return ok(
    Object.freeze({
      ...state,
      segments: Object.freeze([...state.segments, seg]),
      nextId: state.nextId + 1,
    }),
  );
}

/** Adds a Postulate 2 infinite line passing through two distinct points. */
export function addSandboxLine(
  state: SandboxState,
  p1Id: string,
  p2Id: string,
): ValidationResult<SandboxState> {
  const a = findPoint(state, p1Id);
  const b = findPoint(state, p2Id);
  if (!a || !b) {
    return fail('MISSING_POINT', 'Select two existing points to draw a line.');
  }
  try {
    const built = lineThroughPoints(a.position, b.position);
    const line: SandboxLine = Object.freeze({
      id: `sl-${String(state.nextId)}`,
      p1Id,
      p2Id,
      line: built,
    });
    return ok(
      Object.freeze({
        ...state,
        lines: Object.freeze([...state.lines, line]),
        nextId: state.nextId + 1,
      }),
    );
  } catch (error) {
    return toFailure(error);
  }
}

/** Adds a Postulate 3 circle centered at `centerId` passing through `boundaryId`. */
export function addSandboxCircle(
  state: SandboxState,
  centerId: string,
  boundaryId: string,
): ValidationResult<SandboxState> {
  const c = findPoint(state, centerId);
  const b = findPoint(state, boundaryId);
  if (!c || !b) {
    return fail('MISSING_POINT', 'Select a center point and a boundary point.');
  }
  try {
    const built = circleFromPoints(c.position, b.position);
    const circle: SandboxCircle = Object.freeze({
      id: `sc-${String(state.nextId)}`,
      centerId,
      boundaryId,
      circle: built,
    });
    return ok(
      Object.freeze({
        ...state,
        circles: Object.freeze([...state.circles, circle]),
        nextId: state.nextId + 1,
      }),
    );
  } catch (error) {
    return toFailure(error);
  }
}

/** Adds the exact midpoint between two existing points. */
export function addSandboxMidpoint(
  state: SandboxState,
  p1Id: string,
  p2Id: string,
): ValidationResult<SandboxState> {
  const a = findPoint(state, p1Id);
  const b = findPoint(state, p2Id);
  if (!a || !b) {
    return fail('MISSING_POINT', 'Select two existing points to construct a midpoint.');
  }
  const mid = midpoint(a.position, b.position);
  return addSandboxPoint(state, mid.x, mid.y);
}

/**
 * Computes and stamps intersection point(s) between any two lines or circles
 * using `@euclid/math-core`, skipping points already present within tolerance.
 */
export function intersectSandboxCurves(
  state: SandboxState,
  refA: SandboxCurveRef,
  refB: SandboxCurveRef,
): ValidationResult<SandboxState> {
  if (refA.kind === refB.kind && refA.id === refB.id) {
    return fail('DEGENERATE_GEOMETRY', 'Select two distinct lines or circles to intersect.');
  }

  try {
    let hits: readonly Point2D[] = [];

    if (refA.kind === 'line' && refB.kind === 'line') {
      const l1 = state.lines.find((l) => l.id === refA.id);
      const l2 = state.lines.find((l) => l.id === refB.id);
      if (!l1 || !l2) return fail('MISSING_CURVE', 'Referenced line not found.');
      hits = [intersectLines(l1.line, l2.line)];
    } else if (refA.kind === 'circle' && refB.kind === 'circle') {
      const c1 = state.circles.find((c) => c.id === refA.id);
      const c2 = state.circles.find((c) => c.id === refB.id);
      if (!c1 || !c2) return fail('MISSING_CURVE', 'Referenced circle not found.');
      hits = intersectCircles(c1.circle, c2.circle);
    } else {
      const lineRef = refA.kind === 'line' ? refA : refB;
      const circleRef = refA.kind === 'circle' ? refA : refB;
      const line = state.lines.find((l) => l.id === lineRef.id);
      const circle = state.circles.find((c) => c.id === circleRef.id);
      if (!line || !circle) return fail('MISSING_CURVE', 'Referenced line or circle not found.');
      hits = intersectLineCircle(line.line, circle.circle);
    }

    if (hits.length === 0) {
      return fail('NO_INTERSECTION', 'Selected curves do not intersect.');
    }

    let nextState = state;
    let added = 0;
    for (const hit of hits) {
      const duplicate = nextState.points.some((p) => distance(p.position, hit) < 1e-4);
      if (duplicate) continue;
      const res = addSandboxPoint(nextState, hit.x, hit.y);
      if (res.ok) {
        nextState = res.value;
        added += 1;
      }
    }

    if (added === 0) {
      return fail('DUPLICATE_POINT', 'All intersection points already exist on the canvas.');
    }
    return ok(nextState);
  } catch (error) {
    return toFailure(error);
  }
}

/** Measures the Euclidean distance between two sandbox points. */
export function measureSandboxDistance(
  state: SandboxState,
  p1Id: string,
  p2Id: string,
): ValidationResult<SandboxState> {
  const a = findPoint(state, p1Id);
  const b = findPoint(state, p2Id);
  if (!a || !b) {
    return fail('MISSING_POINT', 'Select two existing points to measure distance.');
  }
  const value = distance(a.position, b.position);
  return ok(
    Object.freeze({
      ...state,
      lastMeasurement: Object.freeze({
        kind: 'distance',
        label: `|${a.label}${b.label}|`,
        value,
        formatted: value.toFixed(3),
      }),
    }),
  );
}

/** Measures the interior angle `∠a-vertex-b` in degrees. */
export function measureSandboxAngle(
  state: SandboxState,
  aId: string,
  vertexId: string,
  bId: string,
): ValidationResult<SandboxState> {
  const a = findPoint(state, aId);
  const v = findPoint(state, vertexId);
  const b = findPoint(state, bId);
  if (!a || !v || !b) {
    return fail('MISSING_POINT', 'Select three existing points to measure an angle.');
  }
  try {
    const rad = interiorAngle(a.position, v.position, b.position);
    const deg = (rad * 180) / Math.PI;
    return ok(
      Object.freeze({
        ...state,
        lastMeasurement: Object.freeze({
          kind: 'angle',
          label: `∠${a.label}${v.label}${b.label}`,
          value: deg,
          formatted: `${deg.toFixed(2)}°`,
        }),
      }),
    );
  } catch (error) {
    return toFailure(error);
  }
}

/** Loads a starter equilateral-triangle construction (Prop. I.1) into the sandbox. */
export function createI1SandboxPreset(): SandboxState {
  let state = createEmptySandbox();
  state = (addSandboxPoint(state, -1.5, -0.8) as { value: SandboxState }).value;
  state = (addSandboxPoint(state, 1.5, -0.8) as { value: SandboxState }).value;
  state = (addSandboxSegment(state, 'sp-1', 'sp-2') as { value: SandboxState }).value;
  state = (addSandboxCircle(state, 'sp-1', 'sp-2') as { value: SandboxState }).value;
  state = (addSandboxCircle(state, 'sp-2', 'sp-1') as { value: SandboxState }).value;
  state = (
    intersectSandboxCurves(
      state,
      { kind: 'circle', id: 'sc-4' },
      { kind: 'circle', id: 'sc-5' },
    ) as { value: SandboxState }
  ).value;
  state = (addSandboxSegment(state, 'sp-1', 'sp-7') as { value: SandboxState }).value;
  state = (addSandboxSegment(state, 'sp-2', 'sp-7') as { value: SandboxState }).value;
  return state;
}
