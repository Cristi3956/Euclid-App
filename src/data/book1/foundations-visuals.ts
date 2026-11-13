import type { ProofScript } from '../proof-types';

/**
 * Interactive geometric interpretations for all 23 Book I Definitions (Def. I.1–I.23).
 */
const DEFINITION_VISUALS: Record<string, ProofScript> = {
  'def-1': {
    propositionId: 'def-1',
    goalType: 'illustration',
    given: 'The Euclidean plane.',
    toProve: 'Represent a zero-dimensional location A with no length, breadth, or thickness.',
    viewport: { minX: -2.2, maxX: 2.2, minY: -1.6, maxY: 1.6 },
    qed: 'Illustrated',
    draggablePointIds: ['A'],
    summaryProof:
      'A point is the primal primitive of geometry. Drawn as a small dot so our eyes can locate it, mathematically it occupies only a coordinate pair (x, y) and has zero area.',
    steps: [
      {
        number: 1,
        title: 'Mark point A in the plane',
        pseudocode: 'DEFINE point A := (0, 0) with size = 0',
        justification: 'Def. I.1',
        citedIds: ['def-1'],
        actions: [{ kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 }],
      },
    ],
  },

  'def-2': {
    propositionId: 'def-2',
    goalType: 'illustration',
    given: 'Points along a continuous one-dimensional locus.',
    toProve: 'Illustrate a line as breadthless length extending between positions.',
    viewport: { minX: -1.0, maxX: 5.0, minY: -1.4, maxY: 2.4 },
    qed: 'Illustrated',
    summaryProof:
      'In Euclid’s terminology, a "line" includes both curved and straight paths. It has one dimension (length) and zero breadth.',
    steps: [
      {
        number: 1,
        title: 'Plot guide points along the curve',
        pseudocode: 'DEFINE points P0, P1, P2, P3, P4',
        justification: 'Def. I.1',
        citedIds: ['def-1'],
        actions: [
          { kind: 'define-point', id: 'P0', label: 'P₀', x: 0, y: 0 },
          { kind: 'define-point', id: 'P1', label: 'P₁', x: 1, y: 0.9 },
          { kind: 'define-point', id: 'P2', label: 'P₂', x: 2, y: 1.2 },
          { kind: 'define-point', id: 'P3', label: 'P₃', x: 3, y: 0.6 },
          { kind: 'define-point', id: 'P4', label: 'P₄', x: 4, y: 1.1 },
        ],
      },
      {
        number: 2,
        title: 'Trace continuous breadthless path',
        pseudocode: 'TRACE line through (P0 → P1 → P2 → P3 → P4)',
        justification: 'Def. I.2',
        citedIds: ['def-2'],
        actions: [
          { kind: 'segment', id: 's1', from: 'P0', to: 'P1', style: 'highlight' },
          { kind: 'segment', id: 's2', from: 'P1', to: 'P2', style: 'highlight' },
          { kind: 'segment', id: 's3', from: 'P2', to: 'P3', style: 'highlight' },
          { kind: 'segment', id: 's4', from: 'P3', to: 'P4', style: 'highlight' },
        ],
      },
    ],
  },

  'def-3': {
    propositionId: 'def-3',
    goalType: 'illustration',
    given: 'A finite segment AB.',
    toProve: 'Show its extremities are points A and B.',
    viewport: { minX: -0.9, maxX: 4.9, minY: -1.4, maxY: 1.6 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Wherever a finite curve or segment terminates, its boundary consists of zero-dimensional points—here A and B.',
    steps: [
      {
        number: 1,
        title: 'Draw finite line segment AB',
        pseudocode: 'DRAW segment(A, B)',
        justification: 'Def. I.2',
        citedIds: ['def-2'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.4, y: 0 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.6, y: 0.2 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Highlight boundary endpoints A and B',
        pseudocode: 'BOUNDARY(segment AB) = { A, B }',
        justification: 'Def. I.3 · Def. I.1',
        citedIds: ['def-3', 'def-1'],
        actions: [
          { kind: 'define-point', id: 'endA', label: 'A', x: 0.4, y: 0 },
          { kind: 'define-point', id: 'endB', label: 'B', x: 3.6, y: 0.2 },
        ],
      },
    ],
  },

  'def-4': {
    propositionId: 'def-4',
    goalType: 'illustration',
    given: 'Distinct points A and B.',
    toProve: 'Illustrate a straight line lying evenly through all collinear points between A and B.',
    viewport: { minX: -1.0, maxX: 5.0, minY: -1.4, maxY: 1.8 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Unlike a bent or curved path, a straight line keeps constant direction: every intermediate point M lies evenly on line AB with zero deviation.',
    steps: [
      {
        number: 1,
        title: 'Place endpoints A and B and infinite line',
        pseudocode: 'LINE := straightLine(A, B)',
        justification: 'Def. I.1 · Def. I.2',
        citedIds: ['def-1', 'def-2'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4, y: 0.8 },
          { kind: 'line', id: 'lAB', p1: 'A', p2: 'B', style: 'dashed' },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Sample collinear interior points',
        pseudocode: 'ASSERT M1, M2 lie evenly along segment(A, B)',
        justification: 'Def. I.4',
        citedIds: ['def-4'],
        actions: [
          { kind: 'point-on-segment', id: 'M1', label: 'M₁', from: 'A', to: 'B', t: 0.33 },
          { kind: 'point-on-segment', id: 'M2', label: 'M₂', from: 'A', to: 'B', t: 0.67 },
        ],
      },
    ],
  },

  'def-5': {
    propositionId: 'def-5',
    goalType: 'illustration',
    given: 'A two-dimensional extent.',
    toProve: 'Illustrate a surface having length and breadth only.',
    viewport: { minX: -0.9, maxX: 5.1, minY: -0.9, maxY: 3.1 },
    qed: 'Illustrated',
    summaryProof:
      'A surface extends across two independent directions (length and breadth) with zero thickness.',
    steps: [
      {
        number: 1,
        title: 'Span length and breadth',
        pseudocode: 'SURFACE := region(A, B, C, D)',
        justification: 'Def. I.5',
        citedIds: ['def-5'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.4, y: 0.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.8, y: 0.3 },
          { kind: 'define-point', id: 'C', label: 'C', x: 4.3, y: 2.3 },
          { kind: 'define-point', id: 'D', label: 'D', x: 0.9, y: 2.3 },
          { kind: 'polygon', id: 'surf', vertices: ['A', 'B', 'C', 'D'], tint: 'blue' },
        ],
      },
    ],
  },

  'def-6': {
    propositionId: 'def-6',
    goalType: 'illustration',
    given: 'A finite two-dimensional surface ABCD.',
    toProve: 'Show its bounding edges are one-dimensional lines.',
    viewport: { minX: -0.9, maxX: 5.1, minY: -0.9, maxY: 3.1 },
    qed: 'Illustrated',
    summaryProof:
      'Just as finite lines end in points (Def. I.3), finite surfaces are enclosed by lines along their perimeter.',
    steps: [
      {
        number: 1,
        title: 'Shade surface ABCD',
        pseudocode: 'GIVEN surface ABCD',
        justification: 'Def. I.5',
        citedIds: ['def-5'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.5, y: 0.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.9, y: 0.3 },
          { kind: 'define-point', id: 'C', label: 'C', x: 4.2, y: 2.2 },
          { kind: 'define-point', id: 'D', label: 'D', x: 0.8, y: 2.2 },
          { kind: 'polygon', id: 'surf', vertices: ['A', 'B', 'C', 'D'], tint: 'teal' },
        ],
      },
      {
        number: 2,
        title: 'Highlight boundary edges',
        pseudocode: 'EDGES(ABCD) = { AB, BC, CD, DA }',
        justification: 'Def. I.6 · Def. I.2',
        citedIds: ['def-6', 'def-2'],
        actions: [
          { kind: 'segment', id: 'e1', from: 'A', to: 'B', style: 'highlight' },
          { kind: 'segment', id: 'e2', from: 'B', to: 'C', style: 'highlight' },
          { kind: 'segment', id: 'e3', from: 'C', to: 'D', style: 'highlight' },
          { kind: 'segment', id: 'e4', from: 'D', to: 'A', style: 'highlight' },
        ],
      },
    ],
  },

  'def-7': {
    propositionId: 'def-7',
    goalType: 'illustration',
    given: 'A flat plane surface.',
    toProve: 'Show straight lines lying completely inside the plane.',
    viewport: { minX: -0.9, maxX: 5.1, minY: -0.9, maxY: 3.1 },
    qed: 'Illustrated',
    summaryProof:
      'A plane surface contains the entire straight line joining any two of its points—ruling out curved surfaces such as spheres or cylinders.',
    steps: [
      {
        number: 1,
        title: 'Define flat plane patch and embedded straight lines',
        pseudocode: '∀ P, Q ∈ Π: straightLine(P, Q) ⊂ Π',
        justification: 'Def. I.7 · Def. I.4',
        citedIds: ['def-7', 'def-4'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.2, y: 0.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.0, y: 0.3 },
          { kind: 'define-point', id: 'C', label: 'C', x: 4.5, y: 2.3 },
          { kind: 'define-point', id: 'D', label: 'D', x: 0.7, y: 2.3 },
          { kind: 'polygon', id: 'plane', vertices: ['A', 'B', 'C', 'D'], tint: 'blue' },
          { kind: 'define-point', id: 'P', label: 'P', x: 0.9, y: 0.8 },
          { kind: 'define-point', id: 'Q', label: 'Q', x: 3.8, y: 1.9 },
          { kind: 'segment', id: 'PQ', from: 'P', to: 'Q', style: 'highlight' },
          { kind: 'define-point', id: 'R', label: 'R', x: 1.3, y: 2.0 },
          { kind: 'define-point', id: 'S', label: 'S', x: 3.4, y: 0.6 },
          { kind: 'segment', id: 'RS', from: 'R', to: 'S', style: 'auxiliary' },
        ],
      },
    ],
  },

  'def-8': {
    propositionId: 'def-8',
    goalType: 'illustration',
    given: 'Two coplanar lines meeting at vertex O.',
    toProve: 'Show the inclination (plane angle) between them.',
    viewport: { minX: -1.0, maxX: 4.8, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Whenever two non-collinear lines meet in a plane, their mutual inclination defines a plane angle ∠AOB.',
    steps: [
      {
        number: 1,
        title: 'Two non-collinear lines meeting at O',
        pseudocode: 'GIVEN vertex O, points A and B not collinear with O',
        justification: 'Def. I.8',
        citedIds: ['def-8'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0.5, y: 0.3 },
          { kind: 'define-point', id: 'A', label: 'A', x: 3.9, y: 0.6 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.6, y: 2.6 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'primary' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'primary' },
          { kind: 'angle-mark', id: 'ang', a: 'A', vertex: 'O', b: 'B', tint: 'gold', radius: 0.9 },
        ],
      },
    ],
  },

  'def-9': {
    propositionId: 'def-9',
    goalType: 'illustration',
    given: 'Two straight rays sharing vertex O.',
    toProve: 'Show a rectilinear angle formed specifically by straight lines.',
    viewport: { minX: -0.9, maxX: 4.8, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Almost every angle in the Elements is rectilinear—contained between two straight rays meeting at a vertex.',
    steps: [
      {
        number: 1,
        title: 'Form rectilinear angle ∠AOB',
        pseudocode: 'ANGLE(ray OA, ray OB)',
        justification: 'Def. I.9 · Def. I.4',
        citedIds: ['def-9', 'def-4'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0.4, y: 0.3 },
          { kind: 'define-point', id: 'A', label: 'A', x: 4.0, y: 0.3 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.2, y: 2.6 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'primary' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'primary' },
          { kind: 'angle-mark', id: 'ang', a: 'A', vertex: 'O', b: 'B', tint: 'teal', radius: 0.85 },
        ],
      },
    ],
  },

  'def-10': {
    propositionId: 'def-10',
    goalType: 'illustration',
    given: 'Line AB and standing straight line CD at C.',
    toProve: 'Adjacent angles ∠ACD and ∠BCD are equal right angles (90°).',
    viewport: { minX: -1.0, maxX: 5.0, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: '∠ACD = 90°', kind: 'right-angle', a: 'A', vertex: 'C', b: 'D' },
      { id: 'v2', label: '∠BCD = 90°', kind: 'right-angle', a: 'B', vertex: 'C', b: 'D' },
      { id: 'v3', label: 'Adjacent angles equal', kind: 'equal-angles', a: 'A', vertex1: 'C', b: 'D', c: 'B', vertex2: 'C', d: 'D' },
    ],
    summaryProof:
      'Euclid defines the right angle symmetrically without mentioning 90°: when a standing line creates two equal adjacent angles, each is right and the line is perpendicular.',
    steps: [
      {
        number: 1,
        title: 'Draw base AB and perpendicular CD at C',
        pseudocode: 'CD ⊥ AB ⇒ ∠ACD = ∠BCD = 90°',
        justification: 'Def. I.10',
        citedIds: ['def-10'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 0 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4, y: 0 },
          { kind: 'define-point', id: 'C', label: 'C', x: 2, y: 0 },
          { kind: 'define-point', id: 'D', label: 'D', x: 2, y: 2.5 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'highlight' },
          { kind: 'angle-mark', id: 'r1', a: 'A', vertex: 'C', b: 'D', tint: 'gold', right: true, radius: 0.45 },
          { kind: 'angle-mark', id: 'r2', a: 'D', vertex: 'C', b: 'B', tint: 'teal', right: true, radius: 0.45 },
        ],
      },
    ],
  },

  'def-11': {
    propositionId: 'def-11',
    goalType: 'illustration',
    given: 'Vertex O and ray OA with dashed 90° reference OR.',
    toProve: 'Show ∠AOB strictly greater than a right angle.',
    viewport: { minX: -2.6, maxX: 3.6, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    summaryProof:
      'An obtuse angle opens wider than a right angle (between 90° and 180°).',
    steps: [
      {
        number: 1,
        title: 'Compare obtuse angle against dashed 90° line',
        pseudocode: '∠AOB > 90° (dashed reference OR)',
        justification: 'Def. I.11 · Def. I.10',
        citedIds: ['def-11', 'def-10'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: 2.8, y: 0 },
          { kind: 'define-point', id: 'R', label: 'R', x: 0, y: 2.4 },
          { kind: 'define-point', id: 'B', label: 'B', x: -1.8, y: 2.0 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'primary' },
          { kind: 'segment', id: 'OR', from: 'O', to: 'R', style: 'dashed' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'highlight' },
          { kind: 'angle-mark', id: 'rt', a: 'A', vertex: 'O', b: 'R', tint: 'blue', right: true, radius: 0.4 },
          { kind: 'angle-mark', id: 'obt', a: 'A', vertex: 'O', b: 'B', tint: 'crimson', radius: 0.85 },
        ],
      },
    ],
  },

  'def-12': {
    propositionId: 'def-12',
    goalType: 'illustration',
    given: 'Vertex O and ray OA with dashed 90° reference OR.',
    toProve: 'Show ∠AOB strictly less than a right angle.',
    viewport: { minX: -1.0, maxX: 3.8, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    summaryProof:
      'An acute angle is narrower than a right angle (strictly between 0° and 90°).',
    steps: [
      {
        number: 1,
        title: 'Compare acute angle against dashed 90° line',
        pseudocode: '∠AOB < 90° (dashed reference OR)',
        justification: 'Def. I.12 · Def. I.10',
        citedIds: ['def-12', 'def-10'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: 3.0, y: 0 },
          { kind: 'define-point', id: 'R', label: 'R', x: 0, y: 2.5 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.0, y: 2.1 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'primary' },
          { kind: 'segment', id: 'OR', from: 'O', to: 'R', style: 'dashed' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'highlight' },
          { kind: 'angle-mark', id: 'rt', a: 'A', vertex: 'O', b: 'R', tint: 'blue', right: true, radius: 0.4 },
          { kind: 'angle-mark', id: 'ac', a: 'A', vertex: 'O', b: 'B', tint: 'teal', radius: 0.85 },
        ],
      },
    ],
  },

  'def-13': {
    propositionId: 'def-13',
    goalType: 'illustration',
    given: 'A bounded segment and a bounded polygon.',
    toProve: 'Highlight the boundary (extremity) of each geometric object.',
    viewport: { minX: -0.9, maxX: 6.2, minY: -0.9, maxY: 3.0 },
    qed: 'Illustrated',
    summaryProof:
      'Boundaries separate the interior of an object from the surrounding space: points bound segments, and curves/segments bound regions.',
    steps: [
      {
        number: 1,
        title: 'Highlight segment endpoints and polygon perimeter',
        pseudocode: 'BOUNDARY(region) = enclosing perimeter',
        justification: 'Def. I.13 · Def. I.3 · Def. I.6',
        citedIds: ['def-13', 'def-3', 'def-6'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 1.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.0, y: 1.2 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'define-point', id: 'P', label: 'P', x: 3.0, y: 0.2 },
          { kind: 'define-point', id: 'Q', label: 'Q', x: 5.5, y: 0.4 },
          { kind: 'define-point', id: 'R', label: 'R', x: 5.0, y: 2.3 },
          { kind: 'define-point', id: 'S', label: 'S', x: 3.2, y: 2.0 },
          { kind: 'polygon', id: 'reg', vertices: ['P', 'Q', 'R', 'S'], tint: 'blue' },
          { kind: 'segment', id: 'b1', from: 'P', to: 'Q', style: 'highlight' },
          { kind: 'segment', id: 'b2', from: 'Q', to: 'R', style: 'highlight' },
          { kind: 'segment', id: 'b3', from: 'R', to: 'S', style: 'highlight' },
          { kind: 'segment', id: 'b4', from: 'S', to: 'P', style: 'highlight' },
        ],
      },
    ],
  },

  'def-14': {
    propositionId: 'def-14',
    goalType: 'illustration',
    given: 'A closed set of boundaries.',
    toProve: 'Show an enclosed planar figure.',
    viewport: { minX: -0.9, maxX: 5.2, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    summaryProof:
      'A figure is any finite portion of the plane completely enclosed by one or more boundaries (such as a circle or polygon).',
    steps: [
      {
        number: 1,
        title: 'Enclose a planar region within a pentagon',
        pseudocode: 'FIGURE := interior(boundary ABCDE)',
        justification: 'Def. I.14 · Def. I.13',
        citedIds: ['def-14', 'def-13'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 2.1, y: 2.6 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.0, y: 1.4 },
          { kind: 'define-point', id: 'C', label: 'C', x: 3.3, y: 0.1 },
          { kind: 'define-point', id: 'D', label: 'D', x: 0.9, y: 0.1 },
          { kind: 'define-point', id: 'E', label: 'E', x: 0.2, y: 1.4 },
          { kind: 'polygon', id: 'fig', vertices: ['A', 'B', 'C', 'D', 'E'], tint: 'gold' },
        ],
      },
    ],
  },

  'def-15': {
    propositionId: 'def-15',
    goalType: 'illustration',
    given: 'Center O and boundary point A.',
    toProve: 'Show every radius from O to the circumference has equal length.',
    viewport: { minX: -3.0, maxX: 3.0, minY: -2.9, maxY: 2.9 },
    qed: 'Illustrated',
    draggablePointIds: ['O', 'A'],
    verifications: [
      { id: 'v1', label: '|OA| = |OB|', kind: 'equal-segments', a: 'O', b: 'A', c: 'O', d: 'B' },
      { id: 'v2', label: '|OA| = |OC|', kind: 'equal-segments', a: 'O', b: 'A', c: 'O', d: 'C' },
    ],
    summaryProof:
      'Every straight segment from the center O to the circumference has the exact same length—the defining property exploited in Proposition I.1.',
    steps: [
      {
        number: 1,
        title: 'Construct circle centered at O through A',
        pseudocode: 'c := circle(center: O, through: A)',
        justification: 'Def. I.15',
        citedIds: ['def-15'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: 2.0, y: 0 },
          { kind: 'circle-from-points', id: 'c', center: 'O', boundary: 'A', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Draw equal radii OA, OB, OC',
        pseudocode: 'ASSERT |OA| = |OB| = |OC|',
        justification: 'Def. I.15',
        citedIds: ['def-15'],
        actions: [
          { kind: 'rotate-point', id: 'B', label: 'B', point: 'A', center: 'O', angleRad: 1.9 },
          { kind: 'rotate-point', id: 'C', label: 'C', point: 'A', center: 'O', angleRad: 4.1 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'highlight' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'highlight' },
          { kind: 'segment', id: 'OC', from: 'O', to: 'C', style: 'highlight' },
          { kind: 'tick-segment', id: 't1', from: 'O', to: 'A', ticks: 1 },
          { kind: 'tick-segment', id: 't2', from: 'O', to: 'B', ticks: 1 },
          { kind: 'tick-segment', id: 't3', from: 'O', to: 'C', ticks: 1 },
        ],
      },
    ],
  },

  'def-16': {
    propositionId: 'def-16',
    goalType: 'illustration',
    given: 'A circle with equidistant interior point O.',
    toProve: 'Highlight O as the unique center of the circle.',
    viewport: { minX: -2.8, maxX: 2.8, minY: -2.7, maxY: 2.7 },
    qed: 'Illustrated',
    summaryProof:
      'Only one point inside a circle lies equidistant from every point of the circumference: its center.',
    steps: [
      {
        number: 1,
        title: 'Draw circle and highlight center O',
        pseudocode: 'CENTER(c) = O',
        justification: 'Def. I.16 · Def. I.15',
        citedIds: ['def-16', 'def-15'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'P', label: 'P', x: 1.9, y: 0 },
          { kind: 'circle-from-points', id: 'c', center: 'O', boundary: 'P', style: 'primary' },
          { kind: 'rotate-point', id: 'Q', label: 'Q', point: 'P', center: 'O', angleRad: Math.PI / 2 },
          { kind: 'rotate-point', id: 'R', label: 'R', point: 'P', center: 'O', angleRad: Math.PI },
          { kind: 'rotate-point', id: 'S', label: 'S', point: 'P', center: 'O', angleRad: (3 * Math.PI) / 2 },
          { kind: 'segment', id: 'r1', from: 'O', to: 'P', style: 'dashed' },
          { kind: 'segment', id: 'r2', from: 'O', to: 'Q', style: 'dashed' },
          { kind: 'segment', id: 'r3', from: 'O', to: 'R', style: 'dashed' },
          { kind: 'segment', id: 'r4', from: 'O', to: 'S', style: 'dashed' },
        ],
      },
    ],
  },

  'def-17': {
    propositionId: 'def-17',
    goalType: 'illustration',
    given: 'Circle centered at O.',
    toProve: 'Show diameter AB passing through O with |OA| = |OB|.',
    viewport: { minX: -2.8, maxX: 2.8, minY: -2.7, maxY: 2.7 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: 'Radii |OA| = |OB|', kind: 'equal-segments', a: 'O', b: 'A', c: 'O', d: 'B' },
    ],
    summaryProof:
      'Any chord passing through the center divides the circle into two congruent semicircles and has length twice the radius.',
    steps: [
      {
        number: 1,
        title: 'Draw circle and chord AB passing through center O',
        pseudocode: 'DRAW diameter(A, B) through O',
        justification: 'Def. I.17 · Def. I.15 · Def. I.16',
        citedIds: ['def-17', 'def-15', 'def-16'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: -1.9, y: 0 },
          { kind: 'define-point', id: 'B', label: 'B', x: 1.9, y: 0 },
          { kind: 'circle-from-points', id: 'c', center: 'O', boundary: 'A', style: 'primary' },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'highlight' },
          { kind: 'tick-segment', id: 't1', from: 'O', to: 'A', ticks: 1 },
          { kind: 'tick-segment', id: 't2', from: 'O', to: 'B', ticks: 1 },
        ],
      },
    ],
  },

  'def-18': {
    propositionId: 'def-18',
    goalType: 'illustration',
    given: 'Circle centered at O with diameter AB.',
    toProve: 'Highlight the semicircle cut off by diameter AB.',
    viewport: { minX: -2.8, maxX: 2.8, minY: -2.7, maxY: 2.7 },
    qed: 'Illustrated',
    summaryProof:
      'A semicircle is bounded by the diameter and one of the two equal arcs it cuts off, sharing the same center O.',
    steps: [
      {
        number: 1,
        title: 'Divide circle into two halves with diameter AB',
        pseudocode: 'SEMICIRCLE := upperHalf(circle O, diameter AB)',
        justification: 'Def. I.18 · Def. I.17',
        citedIds: ['def-18', 'def-17'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'A', label: 'A', x: -2.0, y: 0 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.0, y: 0 },
          { kind: 'circle-from-points', id: 'c', center: 'O', boundary: 'A', style: 'construction' },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'highlight' },
          { kind: 'rotate-point', id: 'P1', label: '', point: 'B', center: 'O', angleRad: Math.PI / 4 },
          { kind: 'rotate-point', id: 'P2', label: '', point: 'B', center: 'O', angleRad: Math.PI / 2 },
          { kind: 'rotate-point', id: 'P3', label: '', point: 'B', center: 'O', angleRad: (3 * Math.PI) / 4 },
          { kind: 'polygon', id: 'semi', vertices: ['A', 'B', 'P1', 'P2', 'P3'], tint: 'gold' },
        ],
      },
    ],
  },

  'def-19': {
    propositionId: 'def-19',
    goalType: 'illustration',
    given: 'Straight segments enclosing planar figures.',
    toProve: 'Compare trilateral (3-sided), quadrilateral (4-sided), and multilateral (5-sided) figures.',
    viewport: { minX: -0.6, maxX: 9.0, minY: -0.6, maxY: 2.9 },
    qed: 'Illustrated',
    summaryProof:
      'Rectilinear figures are polygons classified by how many straight sides enclose them.',
    steps: [
      {
        number: 1,
        title: 'Triangle (3 sides), Quadrilateral (4), Pentagon (5)',
        pseudocode: 'DISPLAY 3-gon, 4-gon, 5-gon',
        justification: 'Def. I.19',
        citedIds: ['def-19'],
        actions: [
          { kind: 'define-point', id: 'a1', label: '', x: 0, y: 0.2 },
          { kind: 'define-point', id: 'a2', label: '', x: 2.1, y: 0.2 },
          { kind: 'define-point', id: 'a3', label: '', x: 1.0, y: 2.1 },
          { kind: 'polygon', id: 'tri', vertices: ['a1', 'a2', 'a3'], tint: 'blue' },
          { kind: 'define-point', id: 'b1', label: '', x: 3.0, y: 0.2 },
          { kind: 'define-point', id: 'b2', label: '', x: 5.0, y: 0.2 },
          { kind: 'define-point', id: 'b3', label: '', x: 4.8, y: 2.1 },
          { kind: 'define-point', id: 'b4', label: '', x: 3.2, y: 1.9 },
          { kind: 'polygon', id: 'quad', vertices: ['b1', 'b2', 'b3', 'b4'], tint: 'gold' },
          { kind: 'define-point', id: 'c1', label: '', x: 6.2, y: 0.2 },
          { kind: 'define-point', id: 'c2', label: '', x: 7.9, y: 0.2 },
          { kind: 'define-point', id: 'c3', label: '', x: 8.4, y: 1.5 },
          { kind: 'define-point', id: 'c4', label: '', x: 7.05, y: 2.3 },
          { kind: 'define-point', id: 'c5', label: '', x: 5.7, y: 1.5 },
          { kind: 'polygon', id: 'pent', vertices: ['c1', 'c2', 'c3', 'c4', 'c5'], tint: 'teal' },
        ],
      },
    ],
  },

  'def-20': {
    propositionId: 'def-20',
    goalType: 'illustration',
    given: 'Three representative triangles.',
    toProve: 'Distinguish equilateral (3 equal), isosceles (2 equal), and scalene (0 equal).',
    viewport: { minX: -0.6, maxX: 9.2, minY: -0.6, maxY: 2.9 },
    qed: 'Illustrated',
    summaryProof:
      'Classifying triangles by side equality partitions every triangle into equilateral, isosceles, or scalene.',
    steps: [
      {
        number: 1,
        title: 'Equilateral, isosceles, and scalene side by side',
        pseudocode: 'COMPARE side counts: 3 equal | 2 equal | 0 equal',
        justification: 'Def. I.20',
        citedIds: ['def-20'],
        actions: [
          // Equilateral
          { kind: 'define-point', id: 'e1', label: '', x: 0, y: 0.2 },
          { kind: 'define-point', id: 'e2', label: '', x: 2.0, y: 0.2 },
          { kind: 'rotate-point', id: 'e3', label: '', point: 'e2', center: 'e1', angleRad: Math.PI / 3 },
          { kind: 'polygon', id: 'eq', vertices: ['e1', 'e2', 'e3'], tint: 'gold' },
          { kind: 'tick-segment', id: 'te1', from: 'e1', to: 'e2', ticks: 1 },
          { kind: 'tick-segment', id: 'te2', from: 'e2', to: 'e3', ticks: 1 },
          { kind: 'tick-segment', id: 'te3', from: 'e3', to: 'e1', ticks: 1 },
          // Isosceles
          { kind: 'define-point', id: 'i1', label: '', x: 3.1, y: 0.2 },
          { kind: 'define-point', id: 'i2', label: '', x: 4.9, y: 0.2 },
          { kind: 'define-point', id: 'i3', label: '', x: 4.0, y: 2.3 },
          { kind: 'polygon', id: 'iso', vertices: ['i1', 'i2', 'i3'], tint: 'blue' },
          { kind: 'tick-segment', id: 'ti1', from: 'i1', to: 'i3', ticks: 2 },
          { kind: 'tick-segment', id: 'ti2', from: 'i2', to: 'i3', ticks: 2 },
          // Scalene
          { kind: 'define-point', id: 's1', label: '', x: 5.9, y: 0.2 },
          { kind: 'define-point', id: 's2', label: '', x: 8.6, y: 0.2 },
          { kind: 'define-point', id: 's3', label: '', x: 6.7, y: 2.0 },
          { kind: 'polygon', id: 'sca', vertices: ['s1', 's2', 's3'], tint: 'teal' },
        ],
      },
    ],
  },

  'def-21': {
    propositionId: 'def-21',
    goalType: 'illustration',
    given: 'Three representative triangles.',
    toProve: 'Distinguish right-angled, obtuse-angled, and acute-angled triangles.',
    viewport: { minX: -0.6, maxX: 9.2, minY: -0.6, maxY: 2.9 },
    qed: 'Illustrated',
    summaryProof:
      'Every triangle is classified by its largest interior angle: exactly 90° (right), > 90° (obtuse), or < 90° (acute).',
    steps: [
      {
        number: 1,
        title: 'Right, obtuse, and acute triangles',
        pseudocode: 'COMPARE max angle: = 90° | > 90° | < 90°',
        justification: 'Def. I.21 · Def. I.10–I.12',
        citedIds: ['def-21', 'def-10', 'def-11', 'def-12'],
        actions: [
          // Right
          { kind: 'define-point', id: 'r1', label: '', x: 0, y: 0.2 },
          { kind: 'define-point', id: 'r2', label: '', x: 2.1, y: 0.2 },
          { kind: 'define-point', id: 'r3', label: '', x: 0, y: 2.0 },
          { kind: 'polygon', id: 'rt', vertices: ['r1', 'r2', 'r3'], tint: 'blue' },
          { kind: 'angle-mark', id: 'm1', a: 'r2', vertex: 'r1', b: 'r3', tint: 'gold', right: true, radius: 0.35 },
          // Obtuse
          { kind: 'define-point', id: 'o1', label: '', x: 3.8, y: 0.2 },
          { kind: 'define-point', id: 'o2', label: '', x: 5.7, y: 0.2 },
          { kind: 'define-point', id: 'o3', label: '', x: 2.9, y: 1.8 },
          { kind: 'polygon', id: 'obt', vertices: ['o1', 'o2', 'o3'], tint: 'crimson' },
          { kind: 'angle-mark', id: 'm2', a: 'o2', vertex: 'o1', b: 'o3', tint: 'crimson', radius: 0.45 },
          // Acute
          { kind: 'define-point', id: 'a1', label: '', x: 6.5, y: 0.2 },
          { kind: 'define-point', id: 'a2', label: '', x: 8.6, y: 0.2 },
          { kind: 'define-point', id: 'a3', label: '', x: 7.4, y: 2.1 },
          { kind: 'polygon', id: 'ac', vertices: ['a1', 'a2', 'a3'], tint: 'teal' },
        ],
      },
    ],
  },

  'def-22': {
    propositionId: 'def-22',
    goalType: 'illustration',
    given: 'Four special quadrilaterals.',
    toProve: 'Contrast square, oblong (rectangle), rhombus, and rhomboid (parallelogram).',
    viewport: { minX: -0.5, maxX: 9.8, minY: -0.5, maxY: 2.6 },
    qed: 'Illustrated',
    summaryProof:
      'Euclid differentiates quadrilaterals by combining equal sides (equilateral) and right angles.',
    steps: [
      {
        number: 1,
        title: 'Square, oblong, rhombus, and rhomboid',
        pseudocode: 'DISPLAY square | rectangle | rhombus | parallelogram',
        justification: 'Def. I.22',
        citedIds: ['def-22'],
        actions: [
          // Square
          { kind: 'define-point', id: 's1', label: '', x: 0, y: 0.2 },
          { kind: 'define-point', id: 's2', label: '', x: 1.6, y: 0.2 },
          { kind: 'define-point', id: 's3', label: '', x: 1.6, y: 1.8 },
          { kind: 'define-point', id: 's4', label: '', x: 0, y: 1.8 },
          { kind: 'polygon', id: 'sq', vertices: ['s1', 's2', 's3', 's4'], tint: 'gold' },
          // Oblong
          { kind: 'define-point', id: 'o1', label: '', x: 2.2, y: 0.2 },
          { kind: 'define-point', id: 'o2', label: '', x: 4.5, y: 0.2 },
          { kind: 'define-point', id: 'o3', label: '', x: 4.5, y: 1.5 },
          { kind: 'define-point', id: 'o4', label: '', x: 2.2, y: 1.5 },
          { kind: 'polygon', id: 'ob', vertices: ['o1', 'o2', 'o3', 'o4'], tint: 'blue' },
          // Rhombus
          { kind: 'define-point', id: 'r1', label: '', x: 5.0, y: 0.2 },
          { kind: 'define-point', id: 'r2', label: '', x: 6.4, y: 0.2 },
          { kind: 'define-point', id: 'r3', label: '', x: 7.0, y: 1.46 },
          { kind: 'define-point', id: 'r4', label: '', x: 5.6, y: 1.46 },
          { kind: 'polygon', id: 'rh', vertices: ['r1', 'r2', 'r3', 'r4'], tint: 'teal' },
          // Rhomboid
          { kind: 'define-point', id: 'p1', label: '', x: 7.4, y: 0.2 },
          { kind: 'define-point', id: 'p2', label: '', x: 9.0, y: 0.2 },
          { kind: 'define-point', id: 'p3', label: '', x: 9.5, y: 1.6 },
          { kind: 'define-point', id: 'p4', label: '', x: 7.9, y: 1.6 },
          { kind: 'polygon', id: 'rm', vertices: ['p1', 'p2', 'p3', 'p4'], tint: 'crimson' },
        ],
      },
    ],
  },

  'def-23': {
    propositionId: 'def-23',
    goalType: 'illustration',
    given: 'Two coplanar lines AB and CD.',
    toProve: 'Verify AB ∥ CD never meet when produced indefinitely.',
    viewport: { minX: -0.9, maxX: 5.4, minY: -0.6, maxY: 2.8 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: 'AB ∥ CD', kind: 'parallel-lines', a: 'A', b: 'B', c: 'C', d: 'D' },
    ],
    summaryProof:
      'Parallel lines lie in the same plane and maintain constant separation in both directions with no intersection.',
    steps: [
      {
        number: 1,
        title: 'Draw coplanar non-intersecting lines AB and CD',
        pseudocode: 'line(A, B) ∩ line(C, D) = ∅',
        justification: 'Def. I.23',
        citedIds: ['def-23'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 1.8 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.5, y: 1.8 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.4 },
          { kind: 'define-point', id: 'D', label: 'D', x: 4.5, y: 0.4 },
          { kind: 'line', id: 'l1', p1: 'A', p2: 'B', style: 'primary' },
          { kind: 'line', id: 'l2', p1: 'C', p2: 'D', style: 'primary' },
        ],
      },
    ],
  },
};

/**
 * Interactive geometric interpretations for all 5 Book I Postulates (Post. 1–5).
 */
const POSTULATE_VISUALS: Record<string, ProofScript> = {
  'post-1': {
    propositionId: 'post-1',
    goalType: 'illustration',
    given: 'Any two distinct points A and B.',
    toProve: 'Join A and B with a unique straight segment.',
    viewport: { minX: -1.0, maxX: 5.0, minY: -1.2, maxY: 2.6 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Postulate 1 authorizes the idealized straightedge: given any two points, you may draw the straight segment connecting them.',
    steps: [
      {
        number: 1,
        title: 'Place any two points A and B',
        pseudocode: 'GIVEN distinct points A, B',
        justification: 'Def. I.1',
        citedIds: ['def-1'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.4, y: 0.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.6, y: 1.6 },
        ],
      },
      {
        number: 2,
        title: 'Draw straight segment AB',
        pseudocode: 'DRAW segment(A, B)',
        justification: 'Postulate 1 · Def. I.4',
        citedIds: ['post-1', 'def-4'],
        actions: [{ kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'highlight' }],
      },
    ],
  },

  'post-2': {
    propositionId: 'post-2',
    goalType: 'illustration',
    given: 'A finite straight segment AB.',
    toProve: 'Extend AB continuously in both directions.',
    viewport: { minX: -2.2, maxX: 6.2, minY: -1.2, maxY: 2.0 },
    qed: 'Illustrated',
    draggablePointIds: ['A', 'B'],
    summaryProof:
      'Postulate 2 ensures straight lines are never arbitrarily cut off: any finite segment can be produced further as far as a construction requires.',
    steps: [
      {
        number: 1,
        title: 'Given finite segment AB',
        pseudocode: 'GIVEN segment(A, B)',
        justification: 'Def. I.3 · Def. I.4',
        citedIds: ['def-3', 'def-4'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.8, y: 0.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.2, y: 0.6 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Produce continuously past A and B',
        pseudocode: 'EXTEND AB → C and BA → D',
        justification: 'Postulate 2',
        citedIds: ['post-2'],
        actions: [
          { kind: 'extend-segment', id: 'C', label: 'C', from: 'A', to: 'B', distance: 1.8 },
          { kind: 'extend-segment', id: 'D', label: 'D', from: 'B', to: 'A', distance: 1.8 },
          { kind: 'segment', id: 'BC', from: 'B', to: 'C', style: 'highlight' },
          { kind: 'segment', id: 'AD', from: 'A', to: 'D', style: 'highlight' },
        ],
      },
    ],
  },

  'post-3': {
    propositionId: 'post-3',
    goalType: 'illustration',
    given: 'A center O and a radius point P.',
    toProve: 'Describe the circle centered at O passing through P.',
    viewport: { minX: -3.0, maxX: 3.0, minY: -2.9, maxY: 2.9 },
    qed: 'Illustrated',
    draggablePointIds: ['O', 'P'],
    summaryProof:
      'Postulate 3 authorizes the idealized compass: given a center and a boundary point, you may sweep out the circle of that radius.',
    steps: [
      {
        number: 1,
        title: 'Choose center O and radius point P',
        pseudocode: 'GIVEN center O, point P',
        justification: 'Def. I.1',
        citedIds: ['def-1'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0, y: 0 },
          { kind: 'define-point', id: 'P', label: 'P', x: 1.9, y: 0.5 },
          { kind: 'segment', id: 'OP', from: 'O', to: 'P', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Sweep circle centered at O through P',
        pseudocode: 'c := circle(center: O, through: P)',
        justification: 'Postulate 3 · Def. I.15 · Def. I.16',
        citedIds: ['post-3', 'def-15', 'def-16'],
        actions: [{ kind: 'circle-from-points', id: 'c', center: 'O', boundary: 'P', style: 'highlight' }],
      },
    ],
  },

  'post-4': {
    propositionId: 'post-4',
    goalType: 'illustration',
    given: 'Two right angles at different locations and orientations.',
    toProve: 'Verify both right angles measure identically (90.00°).',
    viewport: { minX: -0.9, maxX: 7.4, minY: -0.9, maxY: 3.2 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: '∠AOB = 90°', kind: 'right-angle', a: 'A', vertex: 'O', b: 'B' },
      { id: 'v2', label: '∠CQD = 90°', kind: 'right-angle', a: 'C', vertex: 'Q', b: 'D' },
      { id: 'v3', label: '∠AOB = ∠CQD', kind: 'equal-angles', a: 'A', vertex1: 'O', b: 'B', c: 'C', vertex2: 'Q', d: 'D' },
    ],
    summaryProof:
      'Postulate 4 states the Euclidean plane is isotropic and homogeneous: rotating or translating any right angle yields an equal right angle.',
    steps: [
      {
        number: 1,
        title: 'Draw two rotated right angles',
        pseudocode: 'ASSERT rightAngle(O) = rightAngle(Q) = 90°',
        justification: 'Postulate 4 · Def. I.10',
        citedIds: ['post-4', 'def-10'],
        actions: [
          { kind: 'define-point', id: 'O', label: 'O', x: 0.4, y: 0.4 },
          { kind: 'define-point', id: 'A', label: 'A', x: 2.6, y: 0.4 },
          { kind: 'define-point', id: 'B', label: 'B', x: 0.4, y: 2.6 },
          { kind: 'segment', id: 'OA', from: 'O', to: 'A', style: 'primary' },
          { kind: 'segment', id: 'OB', from: 'O', to: 'B', style: 'primary' },
          { kind: 'angle-mark', id: 'r1', a: 'A', vertex: 'O', b: 'B', tint: 'gold', right: true, radius: 0.5 },
          { kind: 'define-point', id: 'Q', label: 'Q', x: 5.0, y: 0.2 },
          { kind: 'define-point', id: 'C', label: 'C', x: 6.6, y: 1.4 },
          { kind: 'rotate-point', id: 'D', label: 'D', point: 'C', center: 'Q', angleRad: Math.PI / 2 },
          { kind: 'segment', id: 'QC', from: 'Q', to: 'C', style: 'highlight' },
          { kind: 'segment', id: 'QD', from: 'Q', to: 'D', style: 'highlight' },
          { kind: 'angle-mark', id: 'r2', a: 'C', vertex: 'Q', b: 'D', tint: 'gold', right: true, radius: 0.5 },
        ],
      },
    ],
  },

  'post-5': {
    propositionId: 'post-5',
    goalType: 'illustration',
    given: 'Two lines cut by transversal EF with interior angles summing to < 180° on the right.',
    toProve: 'Show the two lines meet at intersection point M on the right side.',
    viewport: { minX: -0.6, maxX: 8.6, minY: -0.7, maxY: 3.4 },
    qed: 'Illustrated',
    summaryProof:
      'When co-interior angles sum to strictly less than two right angles, extending the lines forces an intersection on that exact side. Disabling Postulate 5 invalidates 19 of Book I’s 48 propositions (I.29, I.30, I.32–I.48).',
    steps: [
      {
        number: 1,
        title: 'Two lines with right interior angle sum < 180°',
        pseudocode: 'GIVEN ∠BEF + ∠DFE < 2 right angles',
        justification: 'Postulate 5 · Def. I.10',
        citedIds: ['post-5', 'def-10'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0, y: 2.5 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.8, y: 1.8 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0, y: 0.2 },
          { kind: 'define-point', id: 'D', label: 'D', x: 3.8, y: 0.55 },
          { kind: 'define-point', id: 'E', label: 'E', x: 1.2, y: 2.28 },
          { kind: 'define-point', id: 'F', label: 'F', x: 1.2, y: 0.31 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
          { kind: 'segment', id: 'EF', from: 'E', to: 'F', style: 'highlight' },
          { kind: 'angle-mark', id: 'a1', a: 'F', vertex: 'E', b: 'B', tint: 'gold', radius: 0.48 },
          { kind: 'angle-mark', id: 'a2', a: 'D', vertex: 'F', b: 'E', tint: 'crimson', radius: 0.48 },
        ],
      },
      {
        number: 2,
        title: 'Extend lines until they meet at M',
        pseudocode: 'M := intersect(line(A, B), line(C, D))',
        justification: 'Postulate 5',
        citedIds: ['post-5'],
        actions: [
          { kind: 'line', id: 'l1', p1: 'A', p2: 'B', style: 'dashed' },
          { kind: 'line', id: 'l2', p1: 'C', p2: 'D', style: 'dashed' },
          { kind: 'intersect-lines', id: 'M', label: 'M', lineA: 'l1', lineB: 'l2' },
        ],
      },
    ],
  },
};

/**
 * Interactive geometric interpretations for all 5 Book I Common Notions (C.N. 1–5).
 */
const COMMON_NOTION_VISUALS: Record<string, ProofScript> = {
  'cn-1': {
    propositionId: 'cn-1',
    goalType: 'illustration',
    given: 'Segments A, B, and C with |A| = |C| and |B| = |C|.',
    toProve: 'Verify |A| = |B| by transitivity.',
    viewport: { minX: -0.6, maxX: 4.8, minY: -0.6, maxY: 2.8 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: '|A| = |C|', kind: 'equal-segments', a: 'A1', b: 'A2', c: 'C1', d: 'C2' },
      { id: 'v2', label: '|B| = |C|', kind: 'equal-segments', a: 'B1', b: 'B2', c: 'C1', d: 'C2' },
      { id: 'v3', label: 'Therefore |A| = |B|', kind: 'equal-segments', a: 'A1', b: 'A2', c: 'B1', d: 'B2' },
    ],
    summaryProof:
      'Used right in Proposition I.1: since AC = AB and BC = AB, transitivity immediately yields AC = BC.',
    steps: [
      {
        number: 1,
        title: 'Compare A and B against reference segment C',
        pseudocode: '|A|=|C| ∧ |B|=|C| ⇒ |A|=|B|',
        justification: 'Common Notion 1',
        citedIds: ['cn-1'],
        actions: [
          { kind: 'define-point', id: 'A1', label: 'A₁', x: 0.4, y: 2.1 },
          { kind: 'define-point', id: 'A2', label: 'A₂', x: 3.4, y: 2.1 },
          { kind: 'define-point', id: 'C1', label: 'C₁', x: 0.4, y: 1.1 },
          { kind: 'define-point', id: 'C2', label: 'C₂', x: 3.4, y: 1.1 },
          { kind: 'define-point', id: 'B1', label: 'B₁', x: 0.4, y: 0.1 },
          { kind: 'define-point', id: 'B2', label: 'B₂', x: 3.4, y: 0.1 },
          { kind: 'segment', id: 'sA', from: 'A1', to: 'A2', style: 'primary' },
          { kind: 'segment', id: 'sC', from: 'C1', to: 'C2', style: 'highlight' },
          { kind: 'segment', id: 'sB', from: 'B1', to: 'B2', style: 'primary' },
          { kind: 'tick-segment', id: 'tA', from: 'A1', to: 'A2', ticks: 1 },
          { kind: 'tick-segment', id: 'tC', from: 'C1', to: 'C2', ticks: 1 },
          { kind: 'tick-segment', id: 'tB', from: 'B1', to: 'B2', ticks: 1 },
        ],
      },
    ],
  },

  'cn-2': {
    propositionId: 'cn-2',
    goalType: 'illustration',
    given: 'Equal bases AB = CD and equal extensions BE = DF.',
    toProve: 'Verify total wholes satisfy |AE| = |CF|.',
    viewport: { minX: -0.6, maxX: 5.4, minY: -0.6, maxY: 2.4 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: '|AB| = |CD|', kind: 'equal-segments', a: 'A', b: 'B', c: 'C', d: 'D' },
      { id: 'v2', label: '|BE| = |DF|', kind: 'equal-segments', a: 'B', b: 'E', c: 'D', d: 'F' },
      { id: 'v3', label: 'Wholes |AE| = |CF|', kind: 'equal-segments', a: 'A', b: 'E', c: 'C', d: 'F' },
    ],
    summaryProof:
      'Adding identical magnitudes to identical magnitudes always produces identical sums—essential for angle and area proofs.',
    steps: [
      {
        number: 1,
        title: 'Start with equal segments AB and CD',
        pseudocode: 'GIVEN |AB| = |CD|',
        justification: 'Common Notion 2',
        citedIds: ['cn-2'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.2, y: 1.5 },
          { kind: 'define-point', id: 'B', label: 'B', x: 2.6, y: 1.5 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0.2, y: 0.3 },
          { kind: 'define-point', id: 'D', label: 'D', x: 2.6, y: 0.3 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'primary' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'primary' },
        ],
      },
      {
        number: 2,
        title: 'Append equal lengths BE and DF',
        pseudocode: 'ADD |BE| = |DF| ⇒ |AE| = |CF|',
        justification: 'Common Notion 2',
        citedIds: ['cn-2'],
        actions: [
          { kind: 'define-point', id: 'E', label: 'E', x: 4.4, y: 1.5 },
          { kind: 'define-point', id: 'F', label: 'F', x: 4.4, y: 0.3 },
          { kind: 'segment', id: 'BE', from: 'B', to: 'E', style: 'highlight' },
          { kind: 'segment', id: 'DF', from: 'D', to: 'F', style: 'highlight' },
          { kind: 'tick-segment', id: 't1', from: 'A', to: 'B', ticks: 1 },
          { kind: 'tick-segment', id: 't2', from: 'C', to: 'D', ticks: 1 },
          { kind: 'tick-segment', id: 't3', from: 'B', to: 'E', ticks: 2 },
          { kind: 'tick-segment', id: 't4', from: 'D', to: 'F', ticks: 2 },
        ],
      },
    ],
  },

  'cn-3': {
    propositionId: 'cn-3',
    goalType: 'illustration',
    given: 'Equal wholes AE = CF with equal cut parts AB = CD.',
    toProve: 'Verify remainders satisfy |BE| = |DF|.',
    viewport: { minX: -0.6, maxX: 5.4, minY: -0.6, maxY: 2.4 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: 'Wholes |AE| = |CF|', kind: 'equal-segments', a: 'A', b: 'E', c: 'C', d: 'F' },
      { id: 'v2', label: 'Cut |AB| = |CD|', kind: 'equal-segments', a: 'A', b: 'B', c: 'C', d: 'D' },
      { id: 'v3', label: 'Remainders |BE| = |DF|', kind: 'equal-segments', a: 'B', b: 'E', c: 'D', d: 'F' },
    ],
    summaryProof:
      'Subtracting equal lengths, angles, or areas from equals preserves equality—powering I.2, I.5, I.14, I.15, I.35, and I.43.',
    steps: [
      {
        number: 1,
        title: 'Cut equal dashed parts AB and CD from equal wholes',
        pseudocode: '|AE| - |AB| = |CF| - |CD| ⇒ |BE| = |DF|',
        justification: 'Common Notion 3',
        citedIds: ['cn-3'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.2, y: 1.5 },
          { kind: 'define-point', id: 'B', label: 'B', x: 1.8, y: 1.5 },
          { kind: 'define-point', id: 'E', label: 'E', x: 4.5, y: 1.5 },
          { kind: 'define-point', id: 'C', label: 'C', x: 0.2, y: 0.3 },
          { kind: 'define-point', id: 'D', label: 'D', x: 1.8, y: 0.3 },
          { kind: 'define-point', id: 'F', label: 'F', x: 4.5, y: 0.3 },
          { kind: 'segment', id: 'AB', from: 'A', to: 'B', style: 'dashed' },
          { kind: 'segment', id: 'CD', from: 'C', to: 'D', style: 'dashed' },
          { kind: 'segment', id: 'BE', from: 'B', to: 'E', style: 'highlight' },
          { kind: 'segment', id: 'DF', from: 'D', to: 'F', style: 'highlight' },
          { kind: 'tick-segment', id: 't1', from: 'B', to: 'E', ticks: 2 },
          { kind: 'tick-segment', id: 't2', from: 'D', to: 'F', ticks: 2 },
        ],
      },
    ],
  },

  'cn-4': {
    propositionId: 'cn-4',
    goalType: 'illustration',
    given: 'Triangle △ABC and its rigid translate △DEF.',
    toProve: 'Verify coincidence implies equal sides and equal area.',
    viewport: { minX: -0.6, maxX: 8.2, minY: -0.6, maxY: 3.1 },
    qed: 'Illustrated',
    verifications: [
      { id: 'v1', label: 'Area(△ABC) = Area(△DEF)', kind: 'equal-triangle-areas', a1: 'A', b1: 'B', c1: 'C', a2: 'D', b2: 'E', c2: 'F' },
      { id: 'v2', label: '|AB| = |DE|', kind: 'equal-segments', a: 'A', b: 'B', c: 'D', d: 'E' },
    ],
    summaryProof:
      'Euclid’s method of superposition: two figures that match point-for-point after rigid motion are congruent and equal.',
    steps: [
      {
        number: 1,
        title: 'Rigidly translate △ABC onto △DEF',
        pseudocode: 'SUPERPOSE(△ABC → △DEF) ⇒ △ABC = △DEF',
        justification: 'Common Notion 4',
        citedIds: ['cn-4'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.2, y: 0.2 },
          { kind: 'define-point', id: 'B', label: 'B', x: 3.0, y: 0.2 },
          { kind: 'define-point', id: 'C', label: 'C', x: 1.2, y: 2.3 },
          { kind: 'polygon', id: 't1', vertices: ['A', 'B', 'C'], tint: 'blue' },
          { kind: 'translate-point', id: 'D', label: 'D', point: 'A', dx: 4.3, dy: 0 },
          { kind: 'translate-point', id: 'E', label: 'E', point: 'B', dx: 4.3, dy: 0 },
          { kind: 'translate-point', id: 'F', label: 'F', point: 'C', dx: 4.3, dy: 0 },
          { kind: 'polygon', id: 't2', vertices: ['D', 'E', 'F'], tint: 'gold' },
          { kind: 'tick-segment', id: 'tAB', from: 'A', to: 'B', ticks: 1 },
          { kind: 'tick-segment', id: 'tDE', from: 'D', to: 'E', ticks: 1 },
        ],
      },
    ],
  },

  'cn-5': {
    propositionId: 'cn-5',
    goalType: 'illustration',
    given: 'Whole segment AB with interior split point C.',
    toProve: 'Show whole AB strictly contains proper part AC (|AB| > |AC|).',
    viewport: { minX: -0.6, maxX: 5.4, minY: -0.7, maxY: 1.8 },
    qed: 'Illustrated',
    summaryProof:
      'Because AC is strictly contained inside AB with remaining positive part CB, the whole AB must exceed its part AC—the engine behind every contradiction proof in Book I.',
    steps: [
      {
        number: 1,
        title: 'Split whole AB into proper part AC and remainder CB',
        pseudocode: 'WHOLE(AB) = PART(AC) + PART(CB) ⇒ |AB| > |AC|',
        justification: 'Common Notion 5',
        citedIds: ['cn-5'],
        actions: [
          { kind: 'define-point', id: 'A', label: 'A', x: 0.2, y: 0.6 },
          { kind: 'define-point', id: 'B', label: 'B', x: 4.6, y: 0.6 },
          { kind: 'point-on-segment', id: 'C', label: 'C', from: 'A', to: 'B', t: 0.6 },
          { kind: 'segment', id: 'AC', from: 'A', to: 'C', style: 'highlight' },
          { kind: 'segment', id: 'CB', from: 'C', to: 'B', style: 'dashed' },
        ],
      },
    ],
  },
};

/** Immutable geometric interpretation scripts for all 23 Book I Definitions. */
export const BOOK1_DEFINITION_VISUALS: Readonly<Record<string, ProofScript>> =
  Object.freeze(DEFINITION_VISUALS);

/** Immutable geometric interpretation scripts for all 5 Book I Postulates. */
export const BOOK1_POSTULATE_VISUALS: Readonly<Record<string, ProofScript>> =
  Object.freeze(POSTULATE_VISUALS);

/** Immutable geometric interpretation scripts for all 5 Book I Common Notions. */
export const BOOK1_COMMON_NOTION_VISUALS: Readonly<Record<string, ProofScript>> =
  Object.freeze(COMMON_NOTION_VISUALS);
