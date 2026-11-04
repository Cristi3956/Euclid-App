/**
 * Public entry point for the Business Logic (Domain) tier.
 * @packageDocumentation
 */
export { getWorkspaceOverview, summarizeCatalog } from './app-info';
export type { CatalogSummary, WorkspaceOverview } from './app-info';
export { fail, ok, validateElementId, validateSearchQuery } from './validation';
export type { ValidationFailure, ValidationResult, ValidationSuccess } from './validation';
