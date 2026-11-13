import {
  BOOK1_COMMON_NOTION_VISUALS,
  BOOK1_DEFINITION_VISUALS,
  BOOK1_POSTULATE_VISUALS,
} from './foundations-visuals';
import { BOOK1_PROOFS_1_15 } from './proofs-1-15';
import { BOOK1_PROOFS_16_26 } from './proofs-16-26';
import { BOOK1_PROOFS_27_34 } from './proofs-27-34';
import { BOOK1_PROOFS_35_48 } from './proofs-35-48';
import type { ProofScript } from '../proof-types';

/**
 * Enriches selected Wave 4 proof scripts with live numeric verifications and
 * draggable initial points without modifying the original script modules.
 */
function enrichEarlyProof(script: ProofScript): ProofScript {
  switch (script.propositionId) {
    case 'prop-I-1':
      return {
        ...script,
        draggablePointIds: ['A', 'B'],
        verifications: [
          { id: 'v1', label: '|AC| = |AB|', kind: 'equal-segments', a: 'A', b: 'C', c: 'A', d: 'B' },
          { id: 'v2', label: '|BC| = |AB|', kind: 'equal-segments', a: 'B', b: 'C', c: 'A', d: 'B' },
          { id: 'v3', label: 'Angles sum to 180°', kind: 'angle-sum-pi', a: 'A', b: 'B', c: 'C' },
        ],
      };
    case 'prop-I-2':
      return {
        ...script,
        verifications: [
          { id: 'v1', label: '|AL| = |BC|', kind: 'equal-segments', a: 'A', b: 'L', c: 'B', d: 'C' },
        ],
      };
    case 'prop-I-3':
      return {
        ...script,
        verifications: [
          { id: 'v1', label: '|AE| = |PQ|', kind: 'equal-segments', a: 'A', b: 'E', c: 'C1', d: 'C2', tolerance: 1e-3 },
        ],
      };
    case 'prop-I-10':
      return {
        ...script,
        draggablePointIds: ['A', 'B'],
        verifications: [
          { id: 'v1', label: '|AD| = |DB|', kind: 'equal-segments', a: 'A', b: 'D', c: 'D', d: 'B' },
        ],
      };
    case 'prop-I-11':
      return {
        ...script,
        verifications: [
          { id: 'v1', label: '∠DCF = 90°', kind: 'right-angle', a: 'D', vertex: 'C', b: 'F' },
          { id: 'v2', label: '∠ECF = 90°', kind: 'right-angle', a: 'E', vertex: 'C', b: 'F' },
        ],
      };
    case 'prop-I-12':
      return {
        ...script,
        draggablePointIds: ['C'],
        verifications: [
          { id: 'v1', label: '∠CHE = 90°', kind: 'right-angle', a: 'E', vertex: 'H', b: 'C' },
          { id: 'v2', label: '|EH| = |HG|', kind: 'equal-segments', a: 'E', b: 'H', c: 'H', d: 'G' },
        ],
      };
    case 'prop-I-15':
      return {
        ...script,
        verifications: [
          { id: 'v1', label: '∠AEC = ∠DEB', kind: 'equal-angles', a: 'A', vertex1: 'E', b: 'C', c: 'D', vertex2: 'E', d: 'B' },
        ],
      };
    default:
      return script;
  }
}

const MERGED_PROOFS: Record<string, ProofScript> = {};
for (const [id, script] of Object.entries(BOOK1_PROOFS_1_15)) {
  MERGED_PROOFS[id] = enrichEarlyProof(script);
}
Object.assign(MERGED_PROOFS, BOOK1_PROOFS_16_26, BOOK1_PROOFS_27_34, BOOK1_PROOFS_35_48);

/** Complete immutable registry of executable proof scripts for Book I Propositions I.1–I.48. */
export const ALL_BOOK1_PROOFS: Readonly<Record<string, ProofScript>> = Object.freeze(MERGED_PROOFS);

/** Complete immutable registry of visual scripts across ALL 81 Book I entries (roots + props). */
export const ALL_BOOK1_VISUALS: Readonly<Record<string, ProofScript>> = Object.freeze({
  ...BOOK1_DEFINITION_VISUALS,
  ...BOOK1_POSTULATE_VISUALS,
  ...BOOK1_COMMON_NOTION_VISUALS,
  ...ALL_BOOK1_PROOFS,
});

/**
 * Retrieves the interactive geometric script for any Book I entry ID
 * (definition, postulate, common notion, or proposition), or `null` if unknown.
 *
 * @param id - Entry identifier (for example `def-15`, `post-5`, `cn-1`, or `prop-I-47`).
 * @returns Immutable {@link ProofScript} or `null`.
 */
export function getProofScript(id: string): ProofScript | null {
  return ALL_BOOK1_VISUALS[id] ?? null;
}
