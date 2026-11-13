import {
  areLinesParallel,
  DEFAULT_EPSILON,
  distance,
  interiorAngle,
  lineThroughPoints,
  nearlyEqual,
  triangleArea,
  triangleFromPoints,
  type Point2D,
} from '@euclid/math-core';
import type { ProofVerification } from '../../data';
import type { SceneState } from './types';

/** Evaluation outcome status for a live geometric verification invariant. */
export type VerificationStatus = 'pass' | 'fail' | 'pending';

/** Structured live verification result rendered beneath the proof canvas. */
export interface VerificationOutcome {
  readonly id: string;
  readonly label: string;
  readonly status: VerificationStatus;
  readonly detail: string;
}

/** Formats radians cleanly into degrees with two decimal places. */
function deg(radians: number): string {
  return `${((radians * 180) / Math.PI).toFixed(2)}°`;
}

/** Formats a numeric metric compactly. */
function fmt(value: number): string {
  return value.toFixed(3);
}

/** Fetches a point's position from the active scene, or `null` if not yet constructed. */
function getPos(scene: SceneState, id: string): Point2D | null {
  return scene.points.get(id)?.position ?? null;
}

/**
 * Evaluates a single declarative {@link ProofVerification} check against a {@link SceneState}.
 * Never throws; returns `status: 'pending'` if referenced points have not been constructed yet.
 */
export function evaluateVerification(
  scene: SceneState,
  check: ProofVerification,
): VerificationOutcome {
  const tol = 'tolerance' in check && check.tolerance !== undefined ? check.tolerance : 1e-4;

  try {
    switch (check.kind) {
      case 'equal-segments': {
        const a = getPos(scene, check.a);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        const d = getPos(scene, check.d);
        if (!a || !b || !c || !d) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const len1 = distance(a, b);
        const len2 = distance(c, d);
        const passed = nearlyEqual(len1, len2, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `${fmt(len1)} vs ${fmt(len2)} (Δ=${Math.abs(len1 - len2).toExponential(1)})`,
        };
      }
      case 'equal-angles': {
        const a = getPos(scene, check.a);
        const v1 = getPos(scene, check.vertex1);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        const v2 = getPos(scene, check.vertex2);
        const d = getPos(scene, check.d);
        if (!a || !v1 || !b || !c || !v2 || !d) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const ang1 = interiorAngle(a, v1, b);
        const ang2 = interiorAngle(c, v2, d);
        const passed = nearlyEqual(ang1, ang2, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `${deg(ang1)} vs ${deg(ang2)}`,
        };
      }
      case 'right-angle': {
        const a = getPos(scene, check.a);
        const v = getPos(scene, check.vertex);
        const b = getPos(scene, check.b);
        if (!a || !v || !b) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const ang = interiorAngle(a, v, b);
        const passed = nearlyEqual(ang, Math.PI / 2, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `Measured ${deg(ang)} (target 90.00°)`,
        };
      }
      case 'parallel-lines': {
        const a = getPos(scene, check.a);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        const d = getPos(scene, check.d);
        if (!a || !b || !c || !d) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const l1 = lineThroughPoints(a, b);
        const l2 = lineThroughPoints(c, d);
        const passed = areLinesParallel(l1, l2, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: passed ? 'Direction normals aligned.' : 'Lines are not parallel.',
        };
      }
      case 'triangle-inequality': {
        const a = getPos(scene, check.a);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        if (!a || !b || !c) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const ab = distance(a, b);
        const bc = distance(b, c);
        const ca = distance(c, a);
        const passed =
          ab + bc > ca + DEFAULT_EPSILON &&
          bc + ca > ab + DEFAULT_EPSILON &&
          ca + ab > bc + DEFAULT_EPSILON;
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `Sides: ${fmt(ab)}, ${fmt(bc)}, ${fmt(ca)}`,
        };
      }
      case 'angle-sum-pi': {
        const a = getPos(scene, check.a);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        if (!a || !b || !c) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const sum =
          interiorAngle(b, a, c) + interiorAngle(a, b, c) + interiorAngle(a, c, b);
        const passed = nearlyEqual(sum, Math.PI, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `Sum = ${deg(sum)}`,
        };
      }
      case 'equal-triangle-areas': {
        const a1 = getPos(scene, check.a1);
        const b1 = getPos(scene, check.b1);
        const c1 = getPos(scene, check.c1);
        const a2 = getPos(scene, check.a2);
        const b2 = getPos(scene, check.b2);
        const c2 = getPos(scene, check.c2);
        if (!a1 || !b1 || !c1 || !a2 || !b2 || !c2) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const area1 = triangleArea(triangleFromPoints(a1, b1, c1));
        const area2 = triangleArea(triangleFromPoints(a2, b2, c2));
        const passed = nearlyEqual(area1, area2, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `${fmt(area1)} vs ${fmt(area2)}`,
        };
      }
      case 'pythagorean': {
        const r = getPos(scene, check.rightVertex);
        const b = getPos(scene, check.b);
        const c = getPos(scene, check.c);
        if (!r || !b || !c) {
          return { id: check.id, label: check.label, status: 'pending', detail: 'Awaiting construction steps.' };
        }
        const leg1 = distance(r, b);
        const leg2 = distance(r, c);
        const hyp = distance(b, c);
        const lhs = leg1 * leg1 + leg2 * leg2;
        const rhs = hyp * hyp;
        const passed = nearlyEqual(lhs, rhs, tol);
        return {
          id: check.id,
          label: check.label,
          status: passed ? 'pass' : 'fail',
          detail: `a²+b²=${fmt(lhs)} vs c²=${fmt(rhs)}`,
        };
      }
    }
  } catch {
    return {
      id: check.id,
      label: check.label,
      status: 'fail',
      detail: 'Degenerate geometry prevented measurement.',
    };
  }
}

/**
 * Evaluates all declarative verifications attached to a proof against a live scene.
 */
export function verifyScene(
  scene: SceneState,
  checks: readonly ProofVerification[],
): readonly VerificationOutcome[] {
  return Object.freeze(checks.map((check) => evaluateVerification(scene, check)));
}
