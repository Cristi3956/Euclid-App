import type { ProofScript } from '../proof-types';

/**
 * Executable proof scripts for Book I Propositions I.27–I.34.
 */
const PROOFS_27_34: Record<string, ProofScript> = {
  'prop-I-27': {
    propositionId: 'prop-I-27',
    goalType: 'theorem',
    given: 'Transversal EF cutting lines AB and CD with equal alternate angles ∠AEF = ∠EFD.',
    toProve: 'AB ∥ CD.',
    viewport: { minX: -0.6, maxX: 6.2, minY: -0.8, maxY: 3.2 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: 'Alternate interior angles equal', kind: 'equal-angles', a: 'A', vertex1: 'E', b: 'F', c: 'D', vertex2: 'F', d: 'E' },
      { id: 'v2', label: 'Lines AB and CD are parallel', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' },
    ],
    summaryProof:
      'If AB and CD met at some point G, △EFG would have exterior angle ∠AEF equal to interior opposite angle ∠EFD — contradicting Prop. I.16. Therefore AB ∥ CD.',
    steps: [
      {
        number: 1,
        title: 'Two lines cut by transversal EF',
        pseudocode: 'GIVEN line AB, line CD, transversal EF with ∠AEF = ∠EFD',
        justification: 'Hypothesis',
        citedIds: ['def-23'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 2.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 5.5, y: 2.2 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.2 },
          { kind: 'define-point', id: 'D', label: 'D', x: 5.5, y: 0.2 },
          { kind: 'define-point', id: 'E', label: 'E', x: 2.1, y: 2.2 },
          { kind: 'define-point', id: 'F', label: 'F', x: 3.4, y: 0.2 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'EF', from: 'E', to: 'F', style: 'highlight' },
        ],
      },
      {
        number: 2,
        title: 'Equal alternate angles rule out meeting',
        pseudocode: '∠AEF = ∠EFD ⇒ no meeting point (I.16) ⇒ AB ∥ CD',
        justification: 'Prop. I.16 · Def. I.23',
        citedIds: ['prop-I-16', 'def-23'],
        actions: [
          { kind: 'angle-mark', id: 'ang1', a: 'A', vertex: 'E', b: 'F', tint: 'gold', radius: 0.5 },
          { kind: 'angle-mark', id: 'ang2', a: 'D', vertex: 'F', b: 'E', tint: 'gold', radius: 0.5 },
        ],
      },
    ],
  },

  'prop-I-28': {
    propositionId: 'prop-I-28',
    goalType: 'theorem',
    given: 'Transversal meeting AB and CD with equal corresponding angles or supplementary co-interior angles.',
    toProve: 'AB ∥ CD.',
    viewport: { minX: -0.6, maxX: 6.2, minY: -0.7, maxY: 3.4 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: 'Lines AB and CD are parallel', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' },
    ],
    summaryProof:
      'Vertical angles (I.15) convert equal corresponding angles into equal alternate angles; linear pairs (I.13) and C.N. 3 convert supplementary co-interior angles into equal alternate angles. Prop. I.27 finishes the proof.',
    steps: [
      {
        number: 1,
        title: 'Draw lines AB, CD and extended transversal GH',
        pseudocode: 'GIVEN transversal GH intersecting AB at E and CD at F',
        justification: 'Hypothesis',
        citedIds: ['def-23'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 2.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 5.5, y: 2.2 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.4 },
          { kind: 'define-point', id: 'D', label: 'D', x: 5.5, y: 0.4 },
          { kind: 'define-point', id: 'G', label: 'G', x: 1.9, y: 3.1 },
          { kind: 'define-point', id: 'H', label: 'H', x: 3.6, y: -0.4 },
          { kind: 'define-point', id: 'E', label: 'E', x: 2.34, y: 2.2 },
          { kind: 'define-point', id: 'F', label: 'F', x: 3.21, y: 0.4 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'GH', from: 'G', to: 'H', style: 'highlight' },
        ],
      },
      {
        number: 2,
        title: 'Reduce to alternate angles and apply I.27',
        pseudocode: '∠GEB = ∠EFD ⇒ ∠AEF = ∠EFD (I.15) ⇒ AB ∥ CD (I.27)',
        justification: 'Prop. I.13 · Prop. I.15 · Prop. I.27',
        citedIds: ['prop-I-13', 'prop-I-15', 'prop-I-27'],
        actions: [
          { kind: 'angle-mark', id: 'a1', a: 'B', vertex: 'E', b: 'G', tint: 'teal', radius: 0.48 },
          { kind: 'angle-mark', id: 'a2', a: 'D', vertex: 'F', b: 'E', tint: 'teal', radius: 0.48 },
          { kind: 'angle-mark', id: 'a3', a: 'A', vertex: 'E', b: 'F', tint: 'gold', radius: 0.48 },
        ],
      },
    ],
  },

  'prop-I-29': {
    propositionId: 'prop-I-29',
    goalType: 'theorem',
    given: 'Parallel lines AB ∥ CD cut by transversal EF.',
    toProve: 'Alternate angles are equal, corresponding angles equal, and co-interior angles sum to 2R.',
    viewport: { minX: -0.6, maxX: 6.2, minY: -0.6, maxY: 3.2 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: 'Lines AB and CD are parallel', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' },
      { id: 'v2', label: 'Alternate interior angles equal', kind: 'equal-angles', a: 'A', vertex1: 'E', b: 'F', c: 'D', vertex2: 'F', d: 'E' },
    ],
    summaryProof:
      'If ∠AEF ≠ ∠EFD, assume ∠AEF > ∠EFD. Adding ∠BEF to both sides gives ∠BEF + ∠EFD < ∠AEF + ∠BEF = 2 right angles (I.13). By Postulate 5, AB and CD must meet — contradicting parallelism!',
    steps: [
      {
        number: 1,
        title: 'Given parallel lines AB ∥ CD and transversal EF',
        pseudocode: 'GIVEN AB ∥ CD, transversal EF',
        justification: 'Def. I.23',
        citedIds: ['def-23'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 2.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 5.5, y: 2.2 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.3 },
          { kind: 'define-point', id: 'D', label: 'D', x: 5.5, y: 0.3 },
          { kind: 'define-point', id: 'E', label: 'E', x: 2.1, y: 2.2 },
          { kind: 'define-point', id: 'F', label: 'F', x: 3.5, y: 0.3 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'EF', from: 'E', to: 'F', style: 'highlight' },
        ],
      },
      {
        number: 2,
        title: 'First invocation of Postulate 5',
        pseudocode: '∠AEF > ∠EFD ⇒ ∠BEF + ∠EFD < 2R ⇒ lines meet (Post. 5)!',
        justification: 'Postulate 5 · Prop. I.13 · Prop. I.15',
        citedIds: ['post-5', 'prop-I-13', 'prop-I-15'],
        actions: [
          { kind: 'angle-mark', id: 'a1', a: 'A', vertex: 'E', b: 'F', tint: 'gold', radius: 0.48 },
          { kind: 'angle-mark', id: 'a2', a: 'D', vertex: 'F', b: 'E', tint: 'gold', radius: 0.48 },
          { kind: 'angle-mark', id: 'a3', a: 'F', vertex: 'E', b: 'B', tint: 'blue', radius: 0.56 },
        ],
      },
    ],
  },

  'prop-I-30': {
    propositionId: 'prop-I-30',
    goalType: 'theorem',
    given: 'Lines AB ∥ EF and CD ∥ EF.',
    toProve: 'AB ∥ CD.',
    viewport: { minX: -0.6, maxX: 6.2, minY: -0.6, maxY: 3.6 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: 'AB ∥ EF', kind: 'parallel-lines', a: 'A', b: 'B', c: 'E', d: 'F' },
      { id: 'v2', label: 'CD ∥ EF', kind: 'parallel-lines', a: 'C', b: 'D', c: 'E', d: 'F' },
      { id: 'v3', label: 'AB ∥ CD', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' },
    ],
    summaryProof:
      'Draw a single transversal crossing AB, EF, and CD. By Prop. I.29, the angle on AB equals the angle on EF, which equals the angle on CD. By C.N. 1 and Prop. I.27, AB ∥ CD.',
    steps: [
      {
        number: 1,
        title: 'Three lines with transversal GK',
        pseudocode: 'GIVEN AB ∥ EF, CD ∥ EF; DRAW transversal GK',
        justification: 'Hypothesis',
        citedIds: ['def-23'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 2.8 },
          { kind: 'define-point', id: 'B', label: 'B', x: 5.5, y: 2.8 },
          { kind: 'define-point', id: 'E', label: 'E', x: 0, y: 1.45 },
          { kind: 'define-point', id: 'F', label: 'F', x: 5.5, y: 1.45 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.1 },
          { kind: 'define-point', id: 'D', label: 'D', x: 5.5, y: 0.1 },
          { kind: 'define-point', id: 'G', label: 'G', x: 1.9, y: 2.8 },
          { kind: 'define-point', id: 'K', label: 'K', x: 3.7, y: 0.1 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'EF', from: 'E', to: 'F', style: 'auxiliary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'GK', from: 'G', to: 'K', style: 'highlight' },
        ],
      },
      {
        number: 2,
        title: 'Chain equality via I.29, C.N. 1, and I.27',
        pseudocode: 'θ_AB = θ_EF = θ_CD ⇒ AB ∥ CD',
        justification: 'Prop. I.29 · C.N. 1 · Prop. I.27',
        citedIds: ['prop-I-29', 'cn-1', 'prop-I-27'],
        actions: [{ kind: 'note', id: 'transitivity' }],
      },
    ],
  },

  'prop-I-31': {
    propositionId: 'prop-I-31',
    goalType: 'construction',
    given: 'Line BC and external point A.',
    toProve: 'Draw line EF through A parallel to BC.',
    viewport: { minX: -1.1, maxX: 5.8, minY: -0.8, maxY: 3.2 },
    qed: 'Q.E.F.',
    verifications: [
      { id: 'v1', label: 'EF ∥ BC', kind: 'parallel-lines', a: 'E', b: 'F', c: 'B', d: 'C' },
      { id: 'v2', label: 'Alternate angles equal', kind: 'equal-angles', a: 'E', vertex1: 'A', b: 'D', c: 'C', vertex2: 'D', d: 'A' },
    ],
    summaryProof:
      'Pick D on BC and join AD. Using Prop. I.23, copy ∠ADC to ∠DAE on the alternate side of AD and extend to EF. Since alternate angles match, Prop. I.27 proves EF ∥ BC.',
    steps: [
      {
        number: 1,
        title: 'Given line BC, point A, and transversal AD',
        pseudocode: 'GIVEN line BC, A ∉ BC; PICK D ∈ BC; DRAW AD',
        justification: 'Postulate 1',
        citedIds: ['post-1'],
        actions: [
          { kind: 'define-point', id: 'B', label: 'B', x: 0, y: 0 },
          { kind: 'define-point', id: 'C', label: 'C', x: 4.8, y: 0 },
          { kind: 'define-point', id: 'D', label: 'D', x: 2.8, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: 1.8, y: 2.2 },
          { kind: 'segment', id: 'BC', from: 'B', to: 'C', style: 'primary' },
          { kind: 'segment', id: 'AD', from: 'A', to: 'D', style: 'auxiliary' },
        ],
      },
      {
        number: 2,
        title: 'Copy ∠ADC at A and draw parallel EF',
        pseudocode: 'CONSTRUCT ∠DAE = ∠ADC (I.23); EXTEND EA → F',
        justification: 'Prop. I.23 · Postulate 2 · Prop. I.27',
        citedIds: ['prop-I-23', 'post-2', 'prop-I-27'],
        actions: [
          { kind: 'translate-point', id: 'E', label: 'E', point: 'B', dx: 0, dy: 2.2 },
          { kind: 'translate-point', id: 'F', label: 'F', point: 'C', dx: 0, dy: 2.2 },
          { kind: 'segment', id: 'EF', from: 'E', to: 'F', style: 'highlight' },
          { kind: 'angle-mark', id: 'a1', a: 'E', vertex: 'A', b: 'D', tint: 'gold', radius: 0.5 },
          { kind: 'angle-mark', id: 'a2', a: 'C', vertex: 'D', b: 'A', tint: 'gold', radius: 0.5 },
        ],
      },
    ],
  },

  'prop-I-32': {
    propositionId: 'prop-I-32',
    goalType: 'theorem',
    given: 'Any triangle △ABC with side BC produced to D.',
    toProve: '∠ACD = ∠A + ∠B and ∠A + ∠B + ∠C = 2 right angles (180°).',
    viewport: { minX: -0.8, maxX: 6.0, minY: -0.8, maxY: 3.6 },
    qed: 'Q.E.D.',
    draggablePointIds: ['A', 'B', 'C'],
    verifications: [
      { id: 'v1', label: '∠A + ∠B + ∠C = 180°', kind: 'angle-sum-pi', a: 'A', b: 'B', c: 'C' },
      { id: 'v2', label: 'CE ∥ BA', kind: 'parallel-lines', a: 'C', b: 'E', c: 'B', d: 'A' },
    ],
    summaryProof:
      'Draw CE parallel to AB through C (Prop. I.31). By Prop. I.29, ∠ACE = ∠BAC (alternate) and ∠ECD = ∠ABC (corresponding). Thus ∠ACD = ∠A + ∠B, and adding ∠ACB gives 180° by Prop. I.13.',
    steps: [
      {
        number: 1,
        title: 'Given △ABC and extend BC to D',
        pseudocode: 'GIVEN △ABC; EXTEND BC → D',
        justification: 'Postulate 2',
        citedIds: ['post-2'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 1.5, y: 2.5 },
          { kind: 'define-point', id: 'B', label: 'B', x: 0, y: 0 },
          { kind: 'define-point', id: 'C', label: 'C', x: 3.4, y: 0 },
          { kind: 'extend-segment', id: 'D', label: 'D', from: 'B', to: 'C', distance: 1.9 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'BC', from: 'B', to: 'C', style: 'primary' },
          { kind: 'segment', id: 'AC', from: 'A', to: 'C', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'dashed' },
          { kind: 'polygon', id: 'tri', vertices: ['A', 'B', 'C'], tint: 'blue' },
        ],
      },
      {
        number: 2,
        title: 'Draw CE parallel to BA through C',
        pseudocode: 'CE := parallelThrough(C, BA)',
        justification: 'Prop. I.31',
        citedIds: ['prop-I-31'],
        actions: [
          { kind: 'translate-point', id: 'E', label: 'E', point: 'A', dx: 3.4, dy: 0 },
          { kind: 'segment', id: 'CE', from: 'C', to: 'E', style: 'highlight' },
        ],
      },
      {
        number: 3,
        title: 'Match alternate and corresponding angles',
        pseudocode: '∠ACE = ∠A, ∠ECD = ∠B ⇒ ∠A + ∠B + ∠C = 180°',
        justification: 'Prop. I.29 · Prop. I.13 · C.N. 2',
        citedIds: ['prop-I-29', 'prop-I-13', 'cn-2'],
        actions: [
          { kind: 'angle-mark', id: 'aA', a: 'B', vertex: 'A', b: 'C', tint: 'gold', radius: 0.48 },
          { kind: 'angle-mark', id: 'aACE', a: 'E', vertex: 'C', b: 'A', tint: 'gold', radius: 0.56 },
          { kind: 'angle-mark', id: 'aB', a: 'C', vertex: 'B', b: 'A', tint: 'teal', radius: 0.5 },
          { kind: 'angle-mark', id: 'aECD', a: 'D', vertex: 'C', b: 'E', tint: 'teal', radius: 0.52 },
          { kind: 'angle-mark', id: 'aC', a: 'A', vertex: 'C', b: 'B', tint: 'crimson', radius: 0.42 },
        ],
      },
    ],
  },

  'prop-I-33': {
    propositionId: 'prop-I-33',
    goalType: 'theorem',
    given: 'Equal and parallel segments AB and CD.',
    toProve: 'AC and BD are also equal and parallel.',
    viewport: { minX: -0.6, maxX: 6.0, minY: -0.6, maxY: 3.1 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: '|AB| = |CD|', kind: 'equal-segments', a: 'A', b: 'B', c: 'C', d: 'D' },
      { id: 'v2', label: '|AC| = |BD|', kind: 'equal-segments', a: 'A', b: 'C', c: 'B', d: 'D' },
      { id: 'v3', label: 'AC ∥ BD', kind: 'parallel-lines', a: 'A', b: 'C', c: 'B', d: 'D' },
    ],
    summaryProof:
      'Join diagonal BC. By Prop. I.29, ∠ABC = ∠BCD. With AB = CD and shared BC, SAS (I.4) gives △ABC ≅ △DCB, yielding AC = BD and ∠ACB = ∠CBD, so AC ∥ BD (I.27).',
    steps: [
      {
        number: 1,
        title: 'Given equal parallel segments AB and CD',
        pseudocode: 'GIVEN AB = CD ∧ AB ∥ CD; DRAW AC, BD, diagonal BC',
        justification: 'Postulate 1',
        citedIds: ['post-1'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 1.0, y: 2.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.9, y: 2.3 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0.2, y: 0.2 },
          { kind: 'define-point', id: 'D', label: 'D', x: 4.1, y: 0.2 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'AC', from: 'A', to: 'C', style: 'highlight' },
          { kind: 'segment', id: 'BD', from: 'B', to: 'D', style: 'highlight' },
          { kind: 'segment', id: 'BC', from: 'B', to: 'C', style: 'auxiliary' },
        ],
      },
      {
        number: 2,
        title: 'Conclude AC = BD and AC ∥ BD',
        pseudocode: '△ABC ≅ △DCB (I.29, I.4) ⇒ AC = BD ∧ AC ∥ BD (I.27)',
        justification: 'Prop. I.29 · Prop. I.4 · Prop. I.27',
        citedIds: ['prop-I-29', 'prop-I-4', 'prop-I-27'],
        actions: [
          { kind: 'tick-segment', id: 'tAB', from: 'A', to: 'B', ticks: 1 },
          { kind: 'tick-segment', id: 'tCD', from: 'C', to: 'D', ticks: 1 },
          { kind: 'tick-segment', id: 'tAC', from: 'A', to: 'C', ticks: 2 },
          { kind: 'tick-segment', id: 'tBD', from: 'B', to: 'D', ticks: 2 },
        ],
      },
    ],
  },

  'prop-I-34': {
    propositionId: 'prop-I-34',
    goalType: 'theorem',
    given: 'Parallelogram ABDC with diagonal BC.',
    toProve: 'Opposite sides and angles are equal, and area(△ABC) = area(△DCB).',
    viewport: { minX: -0.6, maxX: 6.0, minY: -0.6, maxY: 3.1 },
    qed: 'Q.E.D.',
    verifications: [
      { id: 'v1', label: 'Diagonal bisects area', kind: 'equal-triangle-areas', a1: 'A', b1: 'B', c1: 'C', a2: 'D', b2: 'C', c2: 'B' },
      { id: 'v2', label: '|AB| = |CD|', kind: 'equal-segments', a: 'A', b: 'B', c: 'C', d: 'D' },
    ],
    summaryProof:
      'Since AB ∥ CD and AC ∥ BD, Prop. I.29 yields two equal pairs of alternate angles sharing diagonal BC. By ASA (I.26), △ABC ≅ △DCB, proving equal opposite sides, equal opposite angles, and area bisection.',
    steps: [
      {
        number: 1,
        title: 'Draw parallelogram ABDC and diagonal BC',
        pseudocode: 'GIVEN parallelogram ABDC; DRAW diagonal BC',
        justification: 'Def. I.22',
        citedIds: ['def-22'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 1.0, y: 2.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.8, y: 2.3 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0.2, y: 0.2 },
          { kind: 'define-point', id: 'D', label: 'D', x: 4.0, y: 0.2 },
          { kind: 'polygon', id: 't1', vertices: ['A', 'B', 'C'], tint: 'blue' },
          { kind: 'polygon', id: 't2', vertices: ['D', 'C', 'B'], tint: 'gold' },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'AC', from: 'A', to: 'C', style: 'primary' },
          { kind: 'segment', id: 'BD', from: 'B', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'BC', from: 'B', to: 'C', style: 'highlight' },
        ],
      },
      {
        number: 2,
        title: 'Apply I.29 and ASA congruence (I.26)',
        pseudocode: '△ABC ≅ △DCB (ASA) ⇒ AB=CD, AC=BD, ∠A=∠D, Area(△ABC)=Area(△DCB)',
        justification: 'Prop. I.29 · Prop. I.26 · C.N. 2',
        citedIds: ['prop-I-29', 'prop-I-26', 'cn-2'],
        actions: [
          { kind: 'angle-mark', id: 'aA', a: 'C', vertex: 'A', b: 'B', tint: 'gold', radius: 0.5 },
          { kind: 'angle-mark', id: 'aD', a: 'B', vertex: 'D', b: 'C', tint: 'gold', radius: 0.5 },
        ],
      },
    ],
  },
};

/** Immutable registry of executable proof scripts for Propositions I.27–I.34. */
export const BOOK1_PROOFS_27_34: Readonly<Record<string, ProofScript>> = Object.freeze(PROOFS_27_34);
