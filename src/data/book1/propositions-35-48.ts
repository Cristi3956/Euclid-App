import type { EuclidElement } from '../types';

/**
 * Euclid's Elements — Book I, Propositions I.35–I.48 (standard Heath numbering).
 * Develops equality of areas without arithmetic, culminating in the Pythagorean
 * theorem (I.47) and its converse (I.48).
 */
export const BOOK1_PROPOSITIONS_35_48: readonly EuclidElement[] = Object.freeze([
  Object.freeze({
    id: 'prop-I-35',
    book: 1,
    number: 35,
    kind: 'proposition',
    code: 'Prop. I.35',
    title: 'Parallelograms on same base & parallels',
    statement:
      'Parallelograms which are on the same base and in the same parallels equal one another.',
    explanation: 'Shearing a parallelogram along parallel rails preserves its exact area (dissection via I.29, I.4, C.N. 2 & 3).',
    dependencies: Object.freeze(['cn-1', 'cn-2', 'cn-3', 'prop-I-4', 'prop-I-29', 'prop-I-34']),
  }),
  Object.freeze({
    id: 'prop-I-36',
    book: 1,
    number: 36,
    kind: 'proposition',
    code: 'Prop. I.36',
    title: 'Parallelograms on equal bases & parallels',
    statement:
      'Parallelograms which are on equal bases and in the same parallels equal one another.',
    explanation: 'Bridges both figures with an auxiliary parallelogram via I.33 and applies I.35 twice with C.N. 1.',
    dependencies: Object.freeze(['cn-1', 'prop-I-33', 'prop-I-34', 'prop-I-35']),
  }),
  Object.freeze({
    id: 'prop-I-37',
    book: 1,
    number: 37,
    kind: 'proposition',
    code: 'Prop. I.37',
    title: 'Triangles on same base & parallels',
    statement:
      'Triangles which are on the same base and in the same parallels equal one another.',
    explanation: 'Completes each triangle into a parallelogram (I.31, I.34) and takes half of equal areas from I.35.',
    dependencies: Object.freeze(['post-2', 'prop-I-31', 'prop-I-34', 'prop-I-35']),
  }),
  Object.freeze({
    id: 'prop-I-38',
    book: 1,
    number: 38,
    kind: 'proposition',
    code: 'Prop. I.38',
    title: 'Triangles on equal bases & parallels',
    statement:
      'Triangles which are on equal bases and in the same parallels equal one another.',
    explanation: 'Generalizes I.37 to congruent bases using I.36 instead of I.35.',
    dependencies: Object.freeze(['post-2', 'prop-I-31', 'prop-I-34', 'prop-I-36']),
  }),
  Object.freeze({
    id: 'prop-I-39',
    book: 1,
    number: 39,
    kind: 'proposition',
    code: 'Prop. I.39',
    title: 'Equal triangles on same base imply parallels',
    statement:
      'Equal triangles which are on the same base and on the same side are also in the same parallels.',
    explanation: 'Converse of I.37 proved by contradiction using a parallel through one apex and Common Notion 5.',
    dependencies: Object.freeze(['post-1', 'cn-1', 'cn-5', 'prop-I-31', 'prop-I-37']),
  }),
  Object.freeze({
    id: 'prop-I-40',
    book: 1,
    number: 40,
    kind: 'proposition',
    code: 'Prop. I.40',
    title: 'Equal triangles on equal bases imply parallels',
    statement:
      'Equal triangles which are on equal bases and on the same side are also in the same parallels.',
    explanation: 'Converse of I.38 following the same contradiction argument via I.31 and I.38.',
    dependencies: Object.freeze(['post-1', 'cn-1', 'cn-5', 'prop-I-31', 'prop-I-38']),
  }),
  Object.freeze({
    id: 'prop-I-41',
    book: 1,
    number: 41,
    kind: 'proposition',
    code: 'Prop. I.41',
    title: 'Parallelogram is double the triangle',
    statement:
      'If a parallelogram has the same base with a triangle and is in the same parallels, then the parallelogram is double the triangle.',
    explanation: 'Key bridge used in Euclid’s windmill proof of Pythagoras (I.47): area(parallelogram) = 2 × area(triangle).',
    dependencies: Object.freeze(['post-1', 'prop-I-34', 'prop-I-37']),
  }),
  Object.freeze({
    id: 'prop-I-42',
    book: 1,
    number: 42,
    kind: 'proposition',
    code: 'Prop. I.42',
    title: 'Construct parallelogram equal to triangle',
    statement:
      'To construct a parallelogram equal to a given triangle in a given rectilinear angle.',
    explanation: 'Bisects the triangle’s base (I.10), copies the target angle (I.23), and completes parallels (I.31).',
    dependencies: Object.freeze(['post-1', 'prop-I-10', 'prop-I-23', 'prop-I-31', 'prop-I-38', 'prop-I-41']),
  }),
  Object.freeze({
    id: 'prop-I-43',
    book: 1,
    number: 43,
    kind: 'proposition',
    code: 'Prop. I.43',
    title: 'Complements of a parallelogram are equal',
    statement:
      'In any parallelogram the complements of the parallelograms about the diameter equal one another.',
    explanation: 'Subtracts the two smaller half-parallelograms from the large halves created by the main diagonal (I.34, C.N. 3).',
    dependencies: Object.freeze(['cn-3', 'prop-I-34']),
  }),
  Object.freeze({
    id: 'prop-I-44',
    book: 1,
    number: 44,
    kind: 'proposition',
    code: 'Prop. I.44',
    title: 'Apply parallelogram to a segment',
    statement:
      'To a given straight line in a given rectilinear angle, to apply a parallelogram equal to a given triangle.',
    explanation: 'Uses I.42 and the gnomon complements theorem (I.43) to reshape an area onto any specified base length.',
    dependencies: Object.freeze(['post-1', 'post-2', 'post-5', 'cn-1', 'prop-I-15', 'prop-I-29', 'prop-I-31', 'prop-I-42', 'prop-I-43']),
  }),
  Object.freeze({
    id: 'prop-I-45',
    book: 1,
    number: 45,
    kind: 'proposition',
    code: 'Prop. I.45',
    title: 'Construct parallelogram equal to polygon',
    statement:
      'To construct a parallelogram equal to a given rectilinear figure in a given rectilinear angle.',
    explanation: 'Triangulates the polygon and iteratively merges equal-area parallelograms using I.42 and I.44.',
    dependencies: Object.freeze(['post-1', 'cn-1', 'cn-2', 'prop-I-14', 'prop-I-29', 'prop-I-30', 'prop-I-33', 'prop-I-42', 'prop-I-44']),
  }),
  Object.freeze({
    id: 'prop-I-46',
    book: 1,
    number: 46,
    kind: 'proposition',
    code: 'Prop. I.46',
    title: 'Construct a square on a segment',
    statement: 'To describe a square on a given straight line.',
    explanation: 'Erects a perpendicular (I.11), copies the segment length (I.3), and closes the square with parallels (I.31).',
    dependencies: Object.freeze(['def-22', 'prop-I-3', 'prop-I-11', 'prop-I-29', 'prop-I-31', 'prop-I-34']),
  }),
  Object.freeze({
    id: 'prop-I-47',
    book: 1,
    number: 47,
    kind: 'proposition',
    code: 'Prop. I.47',
    title: 'Pythagorean theorem',
    statement:
      'In right-angled triangles the square on the side opposite the right angle equals the sum of the squares on the sides containing the right angle.',
    explanation: 'Euclid’s iconic windmill proof splits the hypotenuse square by an altitude and equates each rectangle to a leg square via I.4 and I.41.',
    dependencies: Object.freeze(['def-22', 'post-1', 'post-4', 'cn-1', 'cn-2', 'prop-I-4', 'prop-I-14', 'prop-I-31', 'prop-I-41', 'prop-I-46']),
  }),
  Object.freeze({
    id: 'prop-I-48',
    book: 1,
    number: 48,
    kind: 'proposition',
    code: 'Prop. I.48',
    title: 'Converse of the Pythagorean theorem',
    statement:
      'If in a triangle the square on one of the sides equals the sum of the squares on the remaining two sides of the triangle, then the angle contained by the remaining two sides of the triangle is right.',
    explanation: 'Erects a right triangle with identical legs using I.11 and I.3, applies I.47 to match the hypotenuse, and concludes by SSS (I.8).',
    dependencies: Object.freeze(['cn-1', 'cn-2', 'prop-I-3', 'prop-I-8', 'prop-I-11', 'prop-I-47']),
  }),
]);
