/**
 * Public entry point for the Data tier.
 * @packageDocumentation
 */
export { BOOK1_COMMON_NOTIONS } from './book1/common-notions';
export { BOOK1_DEFINITIONS } from './book1/definitions';
export { BOOK1_POSTULATES } from './book1/postulates';
export { BOOK1_PROOFS_1_15, getProofScript } from './book1/proofs-1-15';
export { BOOK1_PROPOSITIONS_1_15 } from './book1/propositions-1-15';
export { createCatalogSnapshot, deriveDependencyEdges, loadCatalogSnapshot } from './catalog';
export type {
  AccentTint,
  IntersectionPick,
  ProofScript,
  ProofStep,
  ProofStepAction,
  ProofViewport,
  StrokeStyle,
} from './proof-types';
export type { CatalogSnapshot, DependencyEdge, ElementKind, EuclidElement } from './types';
