import type { EuclidElement } from '../types';

/**
 * Euclid's Elements — Book I, Propositions I.16–I.26 (standard Heath numbering).
 * Covers triangle inequalities, angle copying, and ASA/AAS congruence.
 */
export const BOOK1_PROPOSITIONS_16_26: readonly EuclidElement[] = Object.freeze([
  Object.freeze({
    id: 'prop-I-16',
    book: 1,
    number: 16,
    kind: 'proposition',
    code: 'Prop. I.16',
    title: 'Exterior angle inequality',
    statement:
      'In any triangle, if one of the sides is produced, then the exterior angle is greater than either of the interior and opposite angles.',
    explanation: 'Proves the strict exterior angle bound using median bisection, extension, SAS, and vertical angles.',
    dependencies: Object.freeze(['post-1', 'post-2', 'cn-5', 'prop-I-3', 'prop-I-4', 'prop-I-10', 'prop-I-15']),
  }),
  Object.freeze({
    id: 'prop-I-17',
    book: 1,
    number: 17,
    kind: 'proposition',
    code: 'Prop. I.17',
    title: 'Two angles less than two right angles',
    statement:
      'In any triangle the sum of any two angles is less than two right angles.',
    explanation: 'Follows immediately by adding the remaining base angle to the exterior angle inequality (I.16) and applying I.13.',
    dependencies: Object.freeze(['post-2', 'prop-I-13', 'prop-I-16']),
  }),
  Object.freeze({
    id: 'prop-I-18',
    book: 1,
    number: 18,
    kind: 'proposition',
    code: 'Prop. I.18',
    title: 'Greater side subtends greater angle',
    statement:
      'In any triangle the angle opposite the greater side is greater.',
    explanation: 'Cuts the shorter side from the longer to build an isosceles sub-triangle, then combines I.5 and I.16.',
    dependencies: Object.freeze(['prop-I-3', 'prop-I-5', 'prop-I-16']),
  }),
  Object.freeze({
    id: 'prop-I-19',
    book: 1,
    number: 19,
    kind: 'proposition',
    code: 'Prop. I.19',
    title: 'Greater angle subtends greater side',
    statement:
      'In any triangle the side opposite the greater angle is greater.',
    explanation: 'Converse of I.18 proved by ruling out equality (I.5) and smaller length (I.18).',
    dependencies: Object.freeze(['prop-I-5', 'prop-I-18']),
  }),
  Object.freeze({
    id: 'prop-I-20',
    book: 1,
    number: 20,
    kind: 'proposition',
    code: 'Prop. I.20',
    title: 'Triangle inequality',
    statement:
      'In any triangle the sum of any two sides is greater than the remaining one.',
    explanation: 'Extends one side by the length of another to form an isosceles triangle and applies I.19.',
    dependencies: Object.freeze(['post-2', 'prop-I-3', 'prop-I-5', 'prop-I-19']),
  }),
  Object.freeze({
    id: 'prop-I-21',
    book: 1,
    number: 21,
    kind: 'proposition',
    code: 'Prop. I.21',
    title: 'Inner triangle inequality',
    statement:
      'If from the ends of one of the sides of a triangle two straight lines are constructed meeting within the triangle, then the sum of the straight lines so constructed is less than the sum of the remaining two sides of the triangle, but the constructed straight lines contain a greater angle than the angle contained by the remaining two sides.',
    explanation: 'Applies I.20 twice for the perimeter bound and I.16 twice for the obtuse-angle increase.',
    dependencies: Object.freeze(['post-2', 'prop-I-16', 'prop-I-20']),
  }),
  Object.freeze({
    id: 'prop-I-22',
    book: 1,
    number: 22,
    kind: 'proposition',
    code: 'Prop. I.22',
    title: 'Construct a triangle from three sides',
    statement:
      'To construct a triangle out of three straight lines which equal three given straight lines: thus it is necessary that the sum of any two of the straight lines should be greater than the remaining one.',
    explanation: 'Lays the three lengths end-to-end on a line and intersects two circles of radii a and c around the middle base b.',
    dependencies: Object.freeze(['def-15', 'post-1', 'post-3', 'cn-1', 'prop-I-3', 'prop-I-20']),
  }),
  Object.freeze({
    id: 'prop-I-23',
    book: 1,
    number: 23,
    kind: 'proposition',
    code: 'Prop. I.23',
    title: 'Copy an angle onto a line',
    statement:
      'On a given straight line and at a point on it to construct a rectilinear angle equal to a given rectilinear angle.',
    explanation: 'Forms a reference triangle around the source angle and copies its three side lengths onto the target line using I.22.',
    dependencies: Object.freeze(['post-1', 'prop-I-8', 'prop-I-22']),
  }),
  Object.freeze({
    id: 'prop-I-24',
    book: 1,
    number: 24,
    kind: 'proposition',
    code: 'Prop. I.24',
    title: 'Hinge theorem (SAS inequality)',
    statement:
      'If two triangles have two sides equal to two sides respectively, but have one of the angles contained by the equal straight lines greater than the other, then they also have the base greater than the base.',
    explanation: 'Copies the larger angle onto the smaller triangle and uses an isosceles triangle with I.19 to compare bases.',
    dependencies: Object.freeze(['prop-I-3', 'prop-I-4', 'prop-I-5', 'prop-I-19', 'prop-I-23']),
  }),
  Object.freeze({
    id: 'prop-I-25',
    book: 1,
    number: 25,
    kind: 'proposition',
    code: 'Prop. I.25',
    title: 'Converse of the hinge theorem',
    statement:
      'If two triangles have two sides equal to two sides respectively, but have the base greater than the base, then they also have the one of the angles contained by the equal straight lines greater than the other.',
    explanation: 'Proved directly by trichotomy from SAS congruence (I.4) and the hinge theorem (I.24).',
    dependencies: Object.freeze(['prop-I-4', 'prop-I-24']),
  }),
  Object.freeze({
    id: 'prop-I-26',
    book: 1,
    number: 26,
    kind: 'proposition',
    code: 'Prop. I.26',
    title: 'ASA and AAS congruence',
    statement:
      'If two triangles have two angles equal to two angles respectively, and one side equal to one side, namely, either the side adjoining the equal angles, or that opposite one of the equal angles, then the remaining sides equal the remaining sides and the remaining angle equals the remaining angle.',
    explanation: 'Establishes the remaining classical congruence rules (ASA and AAS) by contradiction via I.3, I.4, and I.16.',
    dependencies: Object.freeze(['prop-I-3', 'prop-I-4', 'prop-I-16']),
  }),
]);
