/**
 * Public entry point for the Data tier.
 * @packageDocumentation
 */
export { BOOK1_COMMON_NOTIONS } from './book1/common-notions';
export { BOOK1_DEFINITIONS } from './book1/definitions';
export { BOOK1_POSTULATES } from './book1/postulates';
export {
  BOOK1_COMMON_NOTION_VISUALS,
  BOOK1_DEFINITION_VISUALS,
  BOOK1_POSTULATE_VISUALS,
} from './book1/foundations-visuals';
export { ALL_BOOK1_PROOFS, ALL_BOOK1_VISUALS, getProofScript } from './book1/proofs';
export { BOOK1_PROOFS_1_15 } from './book1/proofs-1-15';
export { BOOK1_PROOFS_16_26 } from './book1/proofs-16-26';
export { BOOK1_PROOFS_27_34 } from './book1/proofs-27-34';
export { BOOK1_PROOFS_35_48 } from './book1/proofs-35-48';
export { BOOK1_PROPOSITIONS_1_15 } from './book1/propositions-1-15';
export { BOOK1_PROPOSITIONS_16_26 } from './book1/propositions-16-26';
export { BOOK1_PROPOSITIONS_27_34 } from './book1/propositions-27-34';
export { BOOK1_PROPOSITIONS_35_48 } from './book1/propositions-35-48';
export { createCatalogSnapshot, deriveDependencyEdges, loadCatalogSnapshot } from './catalog';
export type {
  AccentTint,
  IntersectionPick,
  ProofScript,
  ProofStep,
  ProofStepAction,
  ProofVerification,
  ProofViewport,
  StrokeStyle,
} from './proof-types';
export type { CatalogSnapshot, DependencyEdge, ElementKind, EuclidElement } from './types';
