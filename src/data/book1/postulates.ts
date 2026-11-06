import type { EuclidElement } from '../types';

/**
 * Euclid's Elements — Book I, Postulates 1–5 (standard Heath numbering).
 *
 * Postulates 1–3 authorize the classical straightedge-and-compass constructions;
 * Postulate 4 asserts homogeneity of right angles; Postulate 5 is the parallel postulate.
 */
export const BOOK1_POSTULATES: readonly EuclidElement[] = Object.freeze([
  Object.freeze({
    id: 'post-1',
    book: 1,
    number: 1,
    kind: 'postulate',
    code: 'Post. 1',
    title: 'Drawing a straight line',
    statement: 'To draw a straight line from any point to any point.',
    explanation: 'Permits joining any two distinct points with a finite straight segment (ideal straightedge).',
    dependencies: Object.freeze(['def-1', 'def-4']),
  }),
  Object.freeze({
    id: 'post-2',
    book: 1,
    number: 2,
    kind: 'postulate',
    code: 'Post. 2',
    title: 'Extending a straight line',
    statement: 'To produce a finite straight line continuously in a straight line.',
    explanation: 'Permits extending any existing segment past either endpoint as far as required.',
    dependencies: Object.freeze(['def-3', 'def-4']),
  }),
  Object.freeze({
    id: 'post-3',
    book: 1,
    number: 3,
    kind: 'postulate',
    code: 'Post. 3',
    title: 'Describing a circle',
    statement: 'To describe a circle with any center and radius.',
    explanation: 'Permits drawing a circle centered at a given point passing through another point (collapsing compass).',
    dependencies: Object.freeze(['def-1', 'def-15', 'def-16']),
  }),
  Object.freeze({
    id: 'post-4',
    book: 1,
    number: 4,
    kind: 'postulate',
    code: 'Post. 4',
    title: 'Equality of right angles',
    statement: 'That all right angles are equal to one another.',
    explanation: 'Establishes a uniform angular unit across the entire plane so right angles serve as an absolute benchmark.',
    dependencies: Object.freeze(['def-10']),
  }),
  Object.freeze({
    id: 'post-5',
    book: 1,
    number: 5,
    kind: 'postulate',
    code: 'Post. 5',
    title: 'Parallel postulate',
    statement:
      'That, if a straight line falling on two straight lines makes the interior angles on the same side less than two right angles, the two straight lines, if produced indefinitely, meet on that side on which are the angles less than the two right angles.',
    explanation: 'The defining axiom of Euclidean geometry, distinguishing the flat plane from hyperbolic and spherical geometries.',
    dependencies: Object.freeze(['def-4', 'def-9', 'def-10', 'def-23']),
  }),
]);
