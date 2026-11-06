/**
 * Public entry point for the Data tier.
 * @packageDocumentation
 */
export { BOOK1_COMMON_NOTIONS } from './book1/common-notions';
export { BOOK1_DEFINITIONS } from './book1/definitions';
export { BOOK1_POSTULATES } from './book1/postulates';
export { createCatalogSnapshot, deriveDependencyEdges, loadCatalogSnapshot } from './catalog';
export type { CatalogSnapshot, DependencyEdge, ElementKind, EuclidElement } from './types';
