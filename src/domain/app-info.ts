import { MATH_CORE_INFO } from '@euclid/math-core';
import { loadCatalogSnapshot, type CatalogSnapshot, type ElementKind, type EuclidElement } from '../data';
import { buildDependencyGraph, type DependencyGraph } from './dag';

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

/** High-level workspace model exposed to the presentation tier. */
export interface WorkspaceOverview {
  /** Application title displayed in the viewport header. */
  readonly title: string;
  /** Subtitle displayed beneath the main title. */
  readonly subtitle: string;
  /** Active build wave label. */
  readonly stageLabel: string;
  /** Current catalog summary derived from the Data tier. */
  readonly summary: CatalogSummary;
  /** Ordered list of catalog entries. */
  readonly elements: readonly EuclidElement[];
  /** Validated dependency DAG built from `elements`. */
  readonly graph: DependencyGraph;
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
 * Builds the validated workspace overview model consumed by the presentation tier.
 *
 * @returns Immutable {@link WorkspaceOverview} containing catalog summary and DAG.
 * @throws {Error} Never expected for the built-in catalog; guards against corrupted static data.
 */
export function getWorkspaceOverview(): WorkspaceOverview {
  const snapshot = loadCatalogSnapshot();
  const graphResult = buildDependencyGraph(snapshot.elements);
  if (!graphResult.ok) {
    throw new Error(`Invalid built-in Euclid catalog: ${graphResult.message}`);
  }

  return Object.freeze({
    title: "Euclid's Elements",
    subtitle: 'Interactive Geometric Proof Explorer · Book I',
    stageLabel: 'Book I Complete · Proofs, Verifier & Impact Explorer',
    summary: summarizeCatalog(snapshot),
    elements: snapshot.elements,
    graph: graphResult.value,
  });
}
