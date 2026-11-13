import { describe, expect, it } from 'vitest';
import {
  ALL_BOOK1_VISUALS,
  BOOK1_COMMON_NOTION_VISUALS,
  BOOK1_DEFINITION_VISUALS,
  BOOK1_POSTULATE_VISUALS,
  getProofScript,
  loadCatalogSnapshot,
} from '../src/data';
import { evaluateAllSteps, verifyScene } from '../src/domain';

describe('Geometric interpretations for Definitions, Postulates, and Common Notions', () => {
  it('provides an interactive script for all 81 Book I entries', () => {
    expect(Object.keys(BOOK1_DEFINITION_VISUALS)).toHaveLength(23);
    expect(Object.keys(BOOK1_POSTULATE_VISUALS)).toHaveLength(5);
    expect(Object.keys(BOOK1_COMMON_NOTION_VISUALS)).toHaveLength(5);
    expect(Object.keys(ALL_BOOK1_VISUALS)).toHaveLength(81);

    const snapshot = loadCatalogSnapshot();
    expect(snapshot.elements).toHaveLength(81);

    for (const entry of snapshot.elements) {
      const script = getProofScript(entry.id);
      expect(script, `missing visual script for ${entry.id}`).not.toBeNull();
    }

    expect(getProofScript('non-existent-id')).toBeNull();
  });

  it('evaluates every definition, postulate, and common notion and passes all live checks', () => {
    const foundations = {
      ...BOOK1_DEFINITION_VISUALS,
      ...BOOK1_POSTULATE_VISUALS,
      ...BOOK1_COMMON_NOTION_VISUALS,
    };

    for (const [id, script] of Object.entries(foundations)) {
      const evalRes = evaluateAllSteps(script);
      expect(evalRes.ok, `${id} failed evaluation`).toBe(true);
      if (!evalRes.ok) continue;

      const finalScene = evalRes.value[evalRes.value.length - 1]!;
      if (script.verifications && script.verifications.length > 0) {
        const outcomes = verifyScene(finalScene, script.verifications);
        for (const outcome of outcomes) {
          expect(
            outcome.status,
            `${id} check "${outcome.label}" failed: ${outcome.detail}`,
          ).toBe('pass');
        }
      }
    }
  });
});
