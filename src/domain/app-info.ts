import { MATH_CORE_INFO } from '@euclid/math-core';
import { loadCatalogSnapshot, type CatalogSnapshot, type ElementKind } from '../data';

/** Summary counts displayed in the master column sub-footer and status bar. */
export interface CatalogSummary {
  /** Human-readable edition label. */
  readonly edition: string;
  /** Total entries currently loaded. */
  readonly totalElements: number;
  /** Total dependency edges currently loaded. */
  readonly totalDependencies: number;
  /** Breakdown of loaded entries by {@link ElementKind}. */
  readonly byKind: Readonly<Record<ElementKind, number>>;
  /** Connected standalone math framework label. */
  readonly mathEngine: string;
}

/** High-level metadata exposed to the presentation tier. */
export interface WorkspaceOverview {
  /** Application title displayed in the viewport header. */
  readonly title: string;
  /** Subtitle displayed beneath the main title. */
  readonly subtitle: string;
  /** Active build wave label. */
  readonly stageLabel: string;
  /** Current catalog summary derived from the Data tier. */
  readonly summary: CatalogSummary;
}

/**
 * Computes summary counts from an immutable {@link CatalogSnapshot}.
 *
 * @param snapshot - Snapshot loaded from the Data tier.
 * @returns Aggregated counts and connected math-engine metadata.
 */
export function summarizeCatalog(snapshot: CatalogSnapshot): CatalogSummary {
  const counts: Record<ElementKind, number> = {
    definition: 0,
    postulate: 0,
    'common-notion': 0,
    proposition: 0,
  };

  for (const element of snapshot.elements) {
    counts[element.kind] += 1;
  }

  return Object.freeze({
    edition: snapshot.edition,
    totalElements: snapshot.elements.length,
    totalDependencies: snapshot.edges.length,
    byKind: Object.freeze(counts),
    mathEngine: `${MATH_CORE_INFO.name} v${MATH_CORE_INFO.version}`,
  });
}

/**
 * Builds the initial overview model consumed by the Wave 1 presentation shell.
 *
 * @returns Immutable {@link WorkspaceOverview} object.
 */
export function getWorkspaceOverview(): WorkspaceOverview {
  const snapshot = loadCatalogSnapshot();
  return Object.freeze({
    title: "Euclid's Elements",
    subtitle: 'Interactive Geometric Proof Explorer · Book I',
    stageLabel: 'Wave 1 · Architecture & Blueprint Shell',
    summary: summarizeCatalog(snapshot),
  });
}
