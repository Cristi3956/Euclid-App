import type { EuclidElement } from '../types';

/**
 * Euclid's Elements — Book I, Propositions I.27–I.34 (standard Heath numbering).
 * Introduces the theory of parallels (first invoking Postulate 5 in I.29),
 * the 180° triangle angle sum, and basic properties of parallelograms.
 */
export const BOOK1_PROPOSITIONS_27_34: readonly EuclidElement[] = Object.freeze([
  Object.freeze({
    id: 'prop-I-27',
    book: 1,
    number: 27,
    kind: 'proposition',
    code: 'Prop. I.27',
    title: 'Alternate angles imply parallel lines',
    statement:
      'If a straight line falling on two straight lines makes the alternate angles equal to one another, then the straight lines are parallel to one another.',
    explanation: 'If the lines met, they would form a triangle violating the exterior angle inequality (I.16).',
    dependencies: Object.freeze(['def-23', 'prop-I-16']),
  }),
  Object.freeze({
    id: 'prop-I-28',
    book: 1,
    number: 28,
    kind: 'proposition',
    code: 'Prop. I.28',
    title: 'Corresponding or co-interior angles imply parallels',
    statement:
      'If a straight line falling on two straight lines makes the exterior angle equal to the interior and opposite angle on the same side, or the sum of the interior angles on the same side equal to two right angles, then the straight lines are parallel to one another.',
    explanation: 'Reduces both conditions to equal alternate angles using vertical angles (I.15) or linear pairs (I.13) and invokes I.27.',
    dependencies: Object.freeze(['cn-1', 'cn-3', 'prop-I-13', 'prop-I-15', 'prop-I-27']),
  }),
  Object.freeze({
    id: 'prop-I-29',
    book: 1,
    number: 29,
    kind: 'proposition',
    code: 'Prop. I.29',
    title: 'Parallel lines make equal alternate angles',
    statement:
      'A straight line falling on parallel straight lines makes the alternate angles equal to one another, the exterior angle equal to the interior and opposite angle, and the sum of the interior angles on the same side equal to two right angles.',
    explanation: 'Landmark first use of the Parallel Postulate (Postulate 5) in Euclid’s Elements.',
    dependencies: Object.freeze(['post-5', 'cn-1', 'cn-2', 'prop-I-13', 'prop-I-15']),
  }),
  Object.freeze({
    id: 'prop-I-30',
    book: 1,
    number: 30,
    kind: 'proposition',
    code: 'Prop. I.30',
    title: 'Transitivity of parallelism',
    statement:
      'Straight lines parallel to the same straight line are also parallel to one another.',
    explanation: 'Cuts all three lines with a single transversal and chains alternate-angle equality via I.29 and I.27.',
    dependencies: Object.freeze(['cn-1', 'prop-I-27', 'prop-I-29']),
  }),
  Object.freeze({
    id: 'prop-I-31',
    book: 1,
    number: 31,
    kind: 'proposition',
    code: 'Prop. I.31',
    title: 'Draw a parallel through a point',
    statement:
      'To draw a straight line through a given point parallel to a given straight line.',
    explanation: 'Joins the given point to the line and copies the alternate interior angle using I.23; parallelism follows from I.27.',
    dependencies: Object.freeze(['post-1', 'post-2', 'prop-I-23', 'prop-I-27']),
  }),
  Object.freeze({
    id: 'prop-I-32',
    book: 1,
    number: 32,
    kind: 'proposition',
    code: 'Prop. I.32',
    title: 'Triangle angle sum equals two right angles',
    statement:
      'In any triangle, if one of the sides is produced, then the exterior angle equals the sum of the two interior and opposite angles, and the sum of the three interior angles of the triangle equals two right angles.',
    explanation: 'Draws a parallel through a vertex (I.31) to split the exterior angle into the two opposite interior angles (I.29), then invokes I.13.',
    dependencies: Object.freeze(['post-2', 'cn-1', 'cn-2', 'prop-I-13', 'prop-I-29', 'prop-I-31']),
  }),
  Object.freeze({
    id: 'prop-I-33',
    book: 1,
    number: 33,
    kind: 'proposition',
    code: 'Prop. I.33',
    title: 'Lines joining equal parallels are equal and parallel',
    statement:
      'Straight lines which join the ends of equal and parallel straight lines in the same directions are themselves equal and parallel.',
    explanation: 'A diagonal splits the quadrilateral into two SAS-congruent triangles via I.29 and I.4, yielding I.27 parallelism.',
    dependencies: Object.freeze(['post-1', 'prop-I-4', 'prop-I-27', 'prop-I-29']),
  }),
  Object.freeze({
    id: 'prop-I-34',
    book: 1,
    number: 34,
    kind: 'proposition',
    code: 'Prop. I.34',
    title: 'Opposite sides and angles of parallelograms',
    statement:
      'In parallelogrammic areas the opposite sides and angles equal one another, and the diameter bisects the areas.',
    explanation: 'A diagonal creates two ASA-congruent triangles via I.29 and I.26, proving opposite sides, angles, and equal halved areas.',
    dependencies: Object.freeze(['cn-2', 'prop-I-4', 'prop-I-26', 'prop-I-29']),
  }),
]);
