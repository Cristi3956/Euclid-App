import type { CatalogSnapshot, DependencyEdge, EuclidElement } from './types';

/**
 * Initial Wave 1 seed catalog.
 *
 * Wave 1 establishes the layered repository contract; Book I definitions,
 * postulates, common notions, and propositions are populated starting in Wave 3.
 */
const INITIAL_ELEMENTS: readonly EuclidElement[] = Object.freeze([]);

/**
 * Derives directed dependency edges from an ordered list of Euclidean elements.
 *
 * @param elements - Source entries whose `dependencies` define incoming edges.
 * @returns Immutable list of `{ fromId, toId }` directed edges.
 */
export function deriveDependencyEdges(
  elements: readonly EuclidElement[],
): readonly DependencyEdge[] {
  const edges: DependencyEdge[] = [];
  for (const element of elements) {
    for (const dependencyId of element.dependencies) {
      edges.push(Object.freeze({ fromId: dependencyId, toId: element.id }));
    }
  }
  return Object.freeze(edges);
}

/**
 * Returns an immutable snapshot of the loaded Euclid catalog.
 *
 * @returns Current {@link CatalogSnapshot} for Book I.
 */
export function loadCatalogSnapshot(): CatalogSnapshot {
  return Object.freeze({
    edition: 'Book I Foundation (Wave 1 Scaffold)',
    books: Object.freeze([1]),
    elements: INITIAL_ELEMENTS,
    edges: deriveDependencyEdges(INITIAL_ELEMENTS),
  });
}
