import {
  distance,
  interiorAngle,
  isEquilateral,
  nearlyEqual,
  triangleFromPoints,
  vecNearlyEqual,
} from '@euclid/math-core';
import { describe, expect, it } from 'vitest';
import {
  BOOK1_PROOFS_1_15,
  BOOK1_PROPOSITIONS_1_15,
  getProofScript,
  type ProofScript,
} from '../src/data';
import {
  clampStepIndex,
  createEmptyScene,
  createPlaybackState,
  evaluateAllSteps,
  executeProofStep,
  executeProofUpTo,
  getStepIntervalMs,
  jumpToStep,
  resetPlayback,
  setPlaybackSpeed,
  stepBackward,
  stepForward,
  togglePlaying,
} from '../src/domain';

describe('Proof scripts integration (Propositions I.1–I.15)', () => {
  it('provides an executable script for every proposition I.1–I.15', () => {
    expect(getProofScript('unknown-entry')).toBeNull();
    for (const prop of BOOK1_PROPOSITIONS_1_15) {
      const script = getProofScript(prop.id);
      expect(script).not.toBeNull();
      const evaluation = evaluateAllSteps(script!);
      expect(evaluation.ok, `${prop.id} failed evaluation`).toBe(true);
      if (evaluation.ok) {
        expect(evaluation.value).toHaveLength(script!.steps.length);
      }
    }
  });

  it('verifies exact geometric invariants produced by key constructions', () => {
    // I.1: △ABC must be equilateral
    const s1 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-1']!, 5);
    expect(s1.ok).toBe(true);
    if (s1.ok) {
      const tri = triangleFromPoints(
        s1.value.points.get('A')!.position,
        s1.value.points.get('B')!.position,
        s1.value.points.get('C')!.position,
      );
      expect(isEquilateral(tri, 1e-6)).toBe(true);
    }

    // I.2: |AL| === |BC|
    const s2 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-2']!, 5);
    expect(s2.ok).toBe(true);
    if (s2.ok) {
      const lenBC = distance(s2.value.points.get('B')!.position, s2.value.points.get('C')!.position);
      const lenAL = distance(s2.value.points.get('A')!.position, s2.value.points.get('L')!.position);
      expect(nearlyEqual(lenBC, lenAL, 1e-6)).toBe(true);
    }

    // I.3: |AE| === |PQ|
    const s3 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-3']!, 4);
    expect(s3.ok).toBe(true);
    if (s3.ok) {
      const lenPQ = distance(s3.value.points.get('C1')!.position, s3.value.points.get('C2')!.position);
      const lenAE = distance(s3.value.points.get('A')!.position, s3.value.points.get('E')!.position);
      expect(nearlyEqual(lenPQ, lenAE, 1e-4)).toBe(true);
    }

    // I.10: D bisects AB exactly
    const s10 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-10']!, 2);
    expect(s10.ok).toBe(true);
    if (s10.ok) {
      const ad = distance(s10.value.points.get('A')!.position, s10.value.points.get('D')!.position);
      const db = distance(s10.value.points.get('D')!.position, s10.value.points.get('B')!.position);
      expect(nearlyEqual(ad, db, 1e-6)).toBe(true);
    }

    // I.11 & I.12: perpendicular angles equal π/2
    const s11 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-11']!, 3);
    expect(s11.ok).toBe(true);
    if (s11.ok) {
      const ang = interiorAngle(
        s11.value.points.get('D')!.position,
        s11.value.points.get('C')!.position,
        s11.value.points.get('F')!.position,
      );
      expect(nearlyEqual(ang, Math.PI / 2, 1e-6)).toBe(true);
    }

    const s12 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-12']!, 3);
    expect(s12.ok).toBe(true);
    if (s12.ok) {
      const ang = interiorAngle(
        s12.value.points.get('E')!.position,
        s12.value.points.get('H')!.position,
        s12.value.points.get('C')!.position,
      );
      expect(nearlyEqual(ang, Math.PI / 2, 1e-6)).toBe(true);
    }

    // I.15: vertical angles equal
    const s15 = executeProofUpTo(BOOK1_PROOFS_1_15['prop-I-15']!, 2);
    expect(s15.ok).toBe(true);
    if (s15.ok) {
      const aec = interiorAngle(
        s15.value.points.get('A')!.position,
        s15.value.points.get('E')!.position,
        s15.value.points.get('C')!.position,
      );
      const deb = interiorAngle(
        s15.value.points.get('D')!.position,
        s15.value.points.get('E')!.position,
        s15.value.points.get('B')!.position,
      );
      expect(nearlyEqual(aec, deb, 1e-6)).toBe(true);
    }
  });
});

describe('Proof interpreter actions and error handling', () => {
  it('supports circle-radius, perpendicular-foot, rotate-point, and empty scene index -1', () => {
    const script: ProofScript = {
      propositionId: 'prop-test-1',
      goalType: 'construction',
      given: 'A, B, P',
      toProve: 'Verify extra interpreter actions',
      viewport: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
      summaryProof: 'Test script.',
      qed: 'Q.E.F.',
      steps: [
        {
          number: 1,
          title: 'Extra actions',
          pseudocode: 'TEST',
          justification: 'Unit test',
          citedIds: [],
          actions: [
            { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
            { kind: 'define-point', id: 'B', label: 'B', x: 3, y: 0 },
            { kind: 'define-point', id: 'P', label: 'P', x: 2, y: 4 },
            { kind: 'line', id: 'l1', p1: 'A', p2: 'B' },
            { kind: 'circle-radius', id: 'cr', center: 'A', radiusFrom: 'A', radiusTo: 'B' },
            { kind: 'perpendicular-foot', id: 'H', label: 'H', point: 'P', line: 'l1' },
            { kind: 'rotate-point', id: 'R', label: 'R', point: 'B', center: 'A', angleRad: Math.PI / 2 },
            { kind: 'intersect-line-circle', id: 'L', label: 'L', line: 'l1', circle: 'cr', pick: 'left' },
          ],
        },
      ],
    };

    const empty = executeProofUpTo(script, -1);
    expect(empty.ok && empty.value.stepIndex).toBe(-1);

    const res = executeProofUpTo(script, 0);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(vecNearlyEqual(res.value.points.get('H')!.position, { x: 2, y: 0 })).toBe(true);
      expect(vecNearlyEqual(res.value.points.get('R')!.position, { x: 0, y: 3 })).toBe(true);
      expect(vecNearlyEqual(res.value.points.get('L')!.position, { x: -3, y: 0 })).toBe(true);
    }

    expect(executeProofUpTo(script, 5)).toMatchObject({ ok: false, code: 'INVALID_STEP_INDEX' });
    expect(executeProofUpTo(script, -2)).toMatchObject({ ok: false, code: 'INVALID_STEP_INDEX' });
  });

  it('returns structured failures for missing references, non-intersections, and math errors', () => {
    const empty = createEmptyScene();
    const run = (actions: ProofScript['steps'][number]['actions']) =>
      executeProofStep(empty, {
        number: 1,
        title: 'Fail',
        pseudocode: 'FAIL',
        justification: 'Test',
        citedIds: [],
        actions,
      }, 0);

    expect(run([{ kind: 'segment', id: 's', from: 'X', to: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'segment', id: 's', from: 'A', to: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'line', id: 'l', p1: 'X', p2: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'line', id: 'l', p1: 'A', p2: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'circle-from-points', id: 'c', center: 'X', boundary: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'circle-from-points', id: 'c', center: 'A', boundary: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'circle-radius', id: 'c', center: 'X', radiusFrom: 'A', radiusTo: 'B' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'circle-radius', id: 'c', center: 'A', radiusFrom: 'X', radiusTo: 'B' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'circle-radius', id: 'c', center: 'A', radiusFrom: 'A', radiusTo: 'X' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'intersect-circles', id: 'p', label: 'P', circleA: 'c1', circleB: 'c2', pick: 'upper' }])).toMatchObject({ ok: false, code: 'MISSING_CIRCLE' });
    expect(run([{ kind: 'intersect-line-circle', id: 'p', label: 'P', line: 'l1', circle: 'c1', pick: 'upper' }])).toMatchObject({ ok: false, code: 'MISSING_LINE' });
    expect(run([{ kind: 'intersect-lines', id: 'p', label: 'P', lineA: 'l1', lineB: 'l2' }])).toMatchObject({ ok: false, code: 'MISSING_LINE' });
    expect(run([{ kind: 'point-on-segment', id: 'p', label: 'P', from: 'X', to: 'Y', t: 0.5 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'point-on-segment', id: 'p', label: 'P', from: 'A', to: 'Y', t: 0.5 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'extend-segment', id: 'p', label: 'P', from: 'X', to: 'Y', distance: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'extend-segment', id: 'p', label: 'P', from: 'A', to: 'Y', distance: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'midpoint', id: 'p', label: 'P', from: 'X', to: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'midpoint', id: 'p', label: 'P', from: 'A', to: 'Y' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'perpendicular-foot', id: 'p', label: 'P', point: 'X', line: 'l1' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'perpendicular-foot', id: 'p', label: 'P', point: 'A', line: 'l1' }])).toMatchObject({ ok: false, code: 'MISSING_LINE' });
    expect(run([{ kind: 'rotate-point', id: 'p', label: 'P', point: 'X', center: 'A', angleRad: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'rotate-point', id: 'p', label: 'P', point: 'A', center: 'X', angleRad: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'translate-point', id: 'p', label: 'P', point: 'X', dx: 1, dy: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'polygon', id: 'pg', vertices: ['X'], tint: 'gold' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'angle-mark', id: 'a', a: 'X', vertex: 'Y', b: 'Z', tint: 'gold' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'angle-mark', id: 'a', a: 'A', vertex: 'Y', b: 'Z', tint: 'gold' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'define-point', id: 'B', label: 'B', x: 1, y: 0 }, { kind: 'angle-mark', id: 'a', a: 'A', vertex: 'B', b: 'Z', tint: 'gold' }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'tick-segment', id: 't', from: 'X', to: 'Y', ticks: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(run([{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }, { kind: 'tick-segment', id: 't', from: 'A', to: 'Y', ticks: 1 }])).toMatchObject({ ok: false, code: 'MISSING_POINT' });

    // Second circle/line missing checks
    const withOneCircleAndLine = run([
      { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
      { kind: 'define-point', id: 'B', label: 'B', x: 1, y: 0 },
      { kind: 'circle-from-points', id: 'c1', center: 'A', boundary: 'B' },
      { kind: 'line', id: 'l1', p1: 'A', p2: 'B' },
    ]);
    expect(withOneCircleAndLine.ok).toBe(true);
    if (withOneCircleAndLine.ok) {
      const s = withOneCircleAndLine.value;
      expect(executeProofStep(s, { number: 2, title: '', pseudocode: '', justification: '', citedIds: [], actions: [{ kind: 'intersect-circles', id: 'p', label: 'P', circleA: 'c1', circleB: 'missing', pick: 'upper' }] }, 1)).toMatchObject({ ok: false, code: 'MISSING_CIRCLE' });
      expect(executeProofStep(s, { number: 2, title: '', pseudocode: '', justification: '', citedIds: [], actions: [{ kind: 'intersect-line-circle', id: 'p', label: 'P', line: 'l1', circle: 'missing', pick: 'upper' }] }, 1)).toMatchObject({ ok: false, code: 'MISSING_CIRCLE' });
      expect(executeProofStep(s, { number: 2, title: '', pseudocode: '', justification: '', citedIds: [], actions: [{ kind: 'intersect-lines', id: 'p', label: 'P', lineA: 'l1', lineB: 'missing' }] }, 1)).toMatchObject({ ok: false, code: 'MISSING_LINE' });
    }

    // Disjoint circles & disjoint line-circle -> NO_INTERSECTION
    expect(run([
      { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
      { kind: 'define-point', id: 'B', label: 'B', x: 1, y: 0 },
      { kind: 'define-point', id: 'C', label: 'C', x: 10, y: 0 },
      { kind: 'define-point', id: 'D', label: 'D', x: 11, y: 0 },
      { kind: 'circle-from-points', id: 'c1', center: 'A', boundary: 'B' },
      { kind: 'circle-from-points', id: 'c2', center: 'C', boundary: 'D' },
      { kind: 'intersect-circles', id: 'X', label: 'X', circleA: 'c1', circleB: 'c2', pick: 'upper' },
    ])).toMatchObject({ ok: false, code: 'NO_INTERSECTION' });

    expect(run([
      { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
      { kind: 'define-point', id: 'B', label: 'B', x: 1, y: 0 },
      { kind: 'define-point', id: 'P', label: 'P', x: 0, y: 5 },
      { kind: 'define-point', id: 'Q', label: 'Q', x: 1, y: 5 },
      { kind: 'circle-from-points', id: 'c1', center: 'A', boundary: 'B' },
      { kind: 'line', id: 'far', p1: 'P', p2: 'Q' },
      { kind: 'intersect-line-circle', id: 'X', label: 'X', line: 'far', circle: 'c1', pick: 'upper' },
    ])).toMatchObject({ ok: false, code: 'NO_INTERSECTION' });

    // Default optional style and angle-mark radius branches
    expect(run([
      { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
      { kind: 'define-point', id: 'B', label: 'B', x: 2, y: 0 },
      { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 2 },
      { kind: 'segment', id: 's', from: 'A', to: 'B' },
      { kind: 'angle-mark', id: 'ang', a: 'B', vertex: 'A', b: 'C', tint: 'gold' },
    ]).ok).toBe(true);

    // Non-MathValidationError caught cleanly
    const throwingAction = {
      kind: 'define-point' as const,
      id: 'boom',
      label: 'X',
      get x(): number {
        throw new Error('unexpected runtime failure');
      },
      y: 0,
    };
    expect(run([throwingAction])).toMatchObject({ ok: false, code: 'UNKNOWN_EXECUTION_ERROR' });

    // MathValidationError caught cleanly
    expect(run([{ kind: 'define-point', id: 'bad', label: 'X', x: Number.NaN, y: 0 }])).toMatchObject({ ok: false, code: 'INVALID_NUMBER' });

    // executeProofUpTo and evaluateAllSteps propagate step failures
    const badScript: ProofScript = {
      propositionId: 'bad-script',
      goalType: 'theorem',
      given: '',
      toProve: '',
      viewport: { minX: 0, maxX: 1, minY: 0, maxY: 1 },
      summaryProof: '',
      qed: 'Q.E.D.',
      steps: [{ number: 1, title: '', pseudocode: '', justification: '', citedIds: [], actions: [{ kind: 'define-point', id: 'x', label: 'X', x: Number.NaN, y: 0 }] }],
    };
    expect(executeProofUpTo(badScript, 0)).toMatchObject({ ok: false, code: 'INVALID_NUMBER' });
    expect(evaluateAllSteps(badScript)).toMatchObject({ ok: false, code: 'INVALID_NUMBER' });
  });
});

describe('Proof playback state machine', () => {
  it('validates creation, bounds, stepping, toggling, and speed updates', () => {
    expect(createPlaybackState(-1)).toMatchObject({ ok: false, code: 'INVALID_STEP_COUNT' });
    expect(createPlaybackState(3, 10)).toMatchObject({ ok: false, code: 'INVALID_SPEED' });

    const empty = createPlaybackState(0);
    expect(empty.ok).toBe(true);
    if (empty.ok) {
      expect(empty.value.stepIndex).toBe(-1);
      expect(stepForward(empty.value)).toEqual(empty.value);
      expect(stepBackward(empty.value)).toEqual(empty.value);
      expect(resetPlayback(empty.value).stepIndex).toBe(-1);
      expect(togglePlaying(empty.value).isPlaying).toBe(false);
    }

    expect(clampStepIndex(5, 0)).toBe(-1);
    expect(clampStepIndex(Number.NaN, 4)).toBe(0);
    expect(clampStepIndex(99, 4)).toBe(3);

    const created = createPlaybackState(3, 1);
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    let state = created.value;
    expect(state.stepIndex).toBe(0);
    state = togglePlaying(state);
    expect(state.isPlaying).toBe(true);
    state = stepForward(state);
    expect(state.stepIndex).toBe(1);
    expect(state.isPlaying).toBe(true);
    state = stepForward(state);
    expect(state.stepIndex).toBe(2);
    expect(state.isPlaying).toBe(false); // auto-stops at end

    // Toggling while paused at end restarts from 0
    state = togglePlaying(state);
    expect(state.stepIndex).toBe(0);
    expect(state.isPlaying).toBe(true);

    state = stepBackward(jumpToStep(state, 2));
    expect(state.stepIndex).toBe(1);
    expect(state.isPlaying).toBe(false);

    state = resetPlayback(state);
    expect(state.stepIndex).toBe(0);

    const fast = setPlaybackSpeed(state, 2);
    expect(fast.ok && fast.value.speed).toBe(2);
    expect(setPlaybackSpeed(state, 'fast')).toMatchObject({ ok: false, code: 'INVALID_SPEED' });
    expect(setPlaybackSpeed(state, 0.1)).toMatchObject({ ok: false, code: 'INVALID_SPEED' });

    expect(getStepIntervalMs(2, 1000)).toBe(500);
    expect(getStepIntervalMs(0.5, 1000)).toBe(2000);
  });
});
