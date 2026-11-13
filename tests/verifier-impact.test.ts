import { distance, isEquilateral, nearlyEqual, triangleFromPoints } from '@euclid/math-core';
import { describe, expect, it } from 'vitest';
import { ALL_BOOK1_PROOFS, getProofScript, loadCatalogSnapshot } from '../src/data';
import {
  buildDependencyGraph,
  computeDisabledImpact,
  createEmptyScene,
  evaluateAllSteps,
  evaluateVerification,
  executeProofUpTo,
  verifyScene,
} from '../src/domain';

describe('Full Book I propositions I.1–I.48 integration', () => {
  it('evaluates every single proposition and passes all attached live verifications', () => {
    const snapshot = loadCatalogSnapshot();
    const propositions = snapshot.elements.filter((el) => el.kind === 'proposition');
    expect(propositions).toHaveLength(48);

    for (const prop of propositions) {
      const script = getProofScript(prop.id);
      expect(script, `missing script for ${prop.id}`).not.toBeNull();

      const evalRes = evaluateAllSteps(script!);
      expect(evalRes.ok, `${prop.id} failed evaluation`).toBe(true);
      if (!evalRes.ok) continue;

      const finalScene = evalRes.value[evalRes.value.length - 1]!;
      if (script!.verifications && script!.verifications.length > 0) {
        const outcomes = verifyScene(finalScene, script!.verifications);
        for (const outcome of outcomes) {
          expect(
            outcome.status,
            `${prop.id} check "${outcome.label}" failed: ${outcome.detail}`,
          ).toBe('pass');
        }
      }
    }

    expect(Object.keys(ALL_BOOK1_PROOFS)).toHaveLength(48);
  });

  it('recomputes constructions live when draggable initial points are overridden', () => {
    const prop1 = getProofScript('prop-I-1')!;
    const overrides = new Map([
      ['A', { x: -1, y: -0.5 }],
      ['B', { x: 2, y: 1.5 }],
    ]);
    const res = executeProofUpTo(prop1, prop1.steps.length - 1, overrides);
    expect(res.ok).toBe(true);
    if (res.ok) {
      const tri = triangleFromPoints(
        res.value.points.get('A')!.position,
        res.value.points.get('B')!.position,
        res.value.points.get('C')!.position,
      );
      expect(isEquilateral(tri, 1e-6)).toBe(true);
      expect(nearlyEqual(distance(tri.a, tri.b), Math.hypot(3, 2), 1e-6)).toBe(true);
    }
  });
});

describe('Live geometric verifier edge cases', () => {
  it('returns pending when points are missing, fail when violated, and catches degenerate inputs', () => {
    const empty = createEmptyScene();
    expect(evaluateVerification(empty, { id: 'e1', label: '', kind: 'equal-segments', a: 'A', b: 'B', c: 'C', d: 'D' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e2', label: '', kind: 'equal-angles', a: 'A', vertex1: 'B', b: 'C', c: 'D', vertex2: 'E', d: 'F' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e3', label: '', kind: 'right-angle', a: 'A', vertex: 'B', b: 'C' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e4', label: '', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e5', label: '', kind: 'triangle-inequality', a: 'A', b: 'B', c: 'C' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e6', label: '', kind: 'angle-sum-pi', a: 'A', b: 'B', c: 'C' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e7', label: '', kind: 'equal-triangle-areas', a1: 'A', b1: 'B', c1: 'C', a2: 'D', b2: 'E', c2: 'F' }).status).toBe('pending');
    expect(evaluateVerification(empty, { id: 'e8', label: '', kind: 'pythagorean', rightVertex: 'A', b: 'B', c: 'C' }).status).toBe('pending');

    // Construct a deliberately non-right, non-equal scene
    const pts = new Map([
      ['A', { id: 'A', label: 'A', position: { x: 0, y: 0 } }],
      ['B', { id: 'B', label: 'B', position: { x: 2, y: 0 } }],
      ['C', { id: 'C', label: 'C', position: { x: 1, y: 2 } }],
      ['D', { id: 'D', label: 'D', position: { x: 5, y: 0 } }],
      ['Col', { id: 'Col', label: 'Col', position: { x: 4, y: 0 } }],
    ]);
    const scene = { ...createEmptyScene(), points: pts };

    expect(evaluateVerification(scene, { id: 'f1', label: '', kind: 'equal-segments', a: 'A', b: 'B', c: 'A', d: 'D' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f2', label: '', kind: 'equal-angles', a: 'B', vertex1: 'A', b: 'C', c: 'A', vertex2: 'C', d: 'B' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f3', label: '', kind: 'right-angle', a: 'B', vertex: 'A', b: 'C' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f4', label: '', kind: 'parallel-lines', a: 'A', b: 'B', c: 'A', d: 'C' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f5', label: '', kind: 'triangle-inequality', a: 'A', b: 'B', c: 'Col' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f5b', label: '', kind: 'triangle-inequality', a: 'B', b: 'Col', c: 'A' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f5c', label: '', kind: 'triangle-inequality', a: 'Col', b: 'A', c: 'B' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f6', label: '', kind: 'pythagorean', rightVertex: 'A', b: 'B', c: 'C' }).status).toBe('fail');
    expect(evaluateVerification(scene, { id: 'f7', label: '', kind: 'equal-triangle-areas', a1: 'A', b1: 'B', c1: 'C', a2: 'A', b2: 'D', c2: 'C' }).status).toBe('fail');
    // Degenerate triangle area catches thrown MathValidationError
    expect(evaluateVerification(scene, { id: 'f8', label: '', kind: 'equal-triangle-areas', a1: 'A', b1: 'B', c1: 'Col', a2: 'A', b2: 'B', c2: 'C' }).status).toBe('fail');
  });
});

describe('Disabled axiom impact explorer', () => {
  it('computes cascading breaks from Postulate 5 and handles unknown/overlapping disabled IDs', () => {
    const graphRes = buildDependencyGraph(loadCatalogSnapshot().elements);
    expect(graphRes.ok).toBe(true);
    if (!graphRes.ok) return;

    const graph = graphRes.value;
    const impact = computeDisabledImpact(graph, new Set(['post-5', 'prop-I-29', 'unknown-id']));

    expect(impact.disabledIds.has('post-5')).toBe(true);
    expect(impact.disabledIds.has('prop-I-29')).toBe(true);
    expect(impact.disabledIds.has('unknown-id')).toBe(false);

    // Propositions I.1–I.28 AND I.31 (parallel construction via alternate angles) hold in neutral geometry!
    expect(impact.brokenIds.has('prop-I-1')).toBe(false);
    expect(impact.brokenIds.has('prop-I-27')).toBe(false);
    expect(impact.brokenIds.has('prop-I-28')).toBe(false);
    expect(impact.brokenIds.has('prop-I-31')).toBe(false);

    // Prop. I.32, I.46, I.47, and I.48 all depend on Postulate 5 and break!
    expect(impact.brokenIds.has('prop-I-32')).toBe(true);
    expect(impact.brokenIds.has('prop-I-46')).toBe(true);
    expect(impact.brokenIds.has('prop-I-47')).toBe(true);
    expect(impact.brokenIds.has('prop-I-48')).toBe(true);
    expect(impact.brokenBy.get('prop-I-47')).toContain('post-5');
    expect(impact.intactPropositions).toBe(29);
    expect(impact.totalPropositions).toBe(48);
  });
});
