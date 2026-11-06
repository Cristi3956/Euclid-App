/**
 * Public entry point for the Business Logic (Domain) tier.
 * @packageDocumentation
 */
export { getWorkspaceOverview, summarizeCatalog } from './app-info';
export type { CatalogSummary, WorkspaceOverview } from './app-info';
export {
  buildDependencyGraph,
  filterElements,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
} from './dag';
export type { DependencyGraph, GraphLayer } from './dag';
export {
  fail,
  ok,
  validateCatalogElements,
  validateElementId,
  validateKindFilter,
  validateSearchQuery,
} from './validation';
export type {
  KindFilter,
  ValidationFailure,
  ValidationResult,
  ValidationSuccess,
} from './validation';
