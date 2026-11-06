import type { EuclidElement } from '../types';

/**
 * Euclid's Elements — Book I, Common Notions 1–5 (standard Heath numbering).
 *
 * Common notions are general axioms of equality, magnitude, addition, subtraction,
 * and superposition used throughout Book I proofs.
 */
export const BOOK1_COMMON_NOTIONS: readonly EuclidElement[] = Object.freeze([
  Object.freeze({
    id: 'cn-1',
    book: 1,
    number: 1,
    kind: 'common-notion',
    code: 'C.N. 1',
    title: 'Transitivity of equality',
    statement: 'Things which equal the same thing also equal one another.',
    explanation: 'If A = C and B = C, then A = B. Used in Proposition I.1 to deduce AC = BC from AC = AB and BC = AB.',
    dependencies: Object.freeze([]),
  }),
  Object.freeze({
    id: 'cn-2',
    book: 1,
    number: 2,
    kind: 'common-notion',
    code: 'C.N. 2',
    title: 'Addition of equals',
    statement: 'If equals are added to equals, then the wholes are equal.',
    explanation: 'If A = B and C = D, then A + C = B + D.',
    dependencies: Object.freeze([]),
  }),
  Object.freeze({
    id: 'cn-3',
    book: 1,
    number: 3,
    kind: 'common-notion',
    code: 'C.N. 3',
    title: 'Subtraction of equals',
    statement: 'If equals are subtracted from equals, then the remainders are equal.',
    explanation: 'If A = B and C = D, then A − C = B − D.',
    dependencies: Object.freeze([]),
  }),
  Object.freeze({
    id: 'cn-4',
    book: 1,
    number: 4,
    kind: 'common-notion',
    code: 'C.N. 4',
    title: 'Coincidence implies equality',
    statement: 'Things which coincide with one another equal one another.',
    explanation: 'Justifies congruence by rigid superposition (matching lengths, angles, and figures).',
    dependencies: Object.freeze([]),
  }),
  Object.freeze({
    id: 'cn-5',
    book: 1,
    number: 5,
    kind: 'common-notion',
    code: 'C.N. 5',
    title: 'Whole greater than part',
    statement: 'The whole is greater than the part.',
    explanation: 'A strict proper part of a positive magnitude (length, angle, or area) is strictly smaller than the whole.',
    dependencies: Object.freeze([]),
  }),
]);
