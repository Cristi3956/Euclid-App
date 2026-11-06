import { BOOK1_COMMON_NOTIONS } from './book1/common-notions';
import { BOOK1_DEFINITIONS } from './book1/definitions';
import { BOOK1_POSTULATES } from './book1/postulates';
import type { CatalogSnapshot, DependencyEdge, EuclidElement } from './types';

/**
 * Combined Wave 3 Book I roots catalog: 23 Definitions, 5 Postulates, and 5 Common Notions.
 * Book I Propositions I.1–I.48 are introduced progressively starting in Wave 4.
 */
const BOOK1_ROOT_ELEMENTS: readonly EuclidElement[] = Object.freeze([
  ...BOOK1_DEFINITIONS,
  ...BOOK1_POSTULATES,
  ...BOOK1_COMMON_NOTIONS,
]);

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
 * Builds an immutable {@link CatalogSnapshot} from arbitrary metadata and element entries.
 *
 * @param edition - Human-readable catalog edition label.
 * @param books - Book numbers represented in the snapshot.
 * @param elements - Ordered catalog entries.
 * @returns Frozen {@link CatalogSnapshot} with derived dependency edges.
 */
export function createCatalogSnapshot(
  edition: string,
  books: readonly number[],
  elements: readonly EuclidElement[],
): CatalogSnapshot {
  const frozenElements = Object.freeze([...elements]);
  return Object.freeze({
    edition,
    books: Object.freeze([...books]),
    elements: frozenElements,
    edges: deriveDependencyEdges(frozenElements),
  });
}

/**
 * Returns an immutable snapshot of the loaded Euclid catalog (Book I roots in Wave 3).
 *
 * @returns Current {@link CatalogSnapshot} for Book I.
 */
export function loadCatalogSnapshot(): CatalogSnapshot {
  return createCatalogSnapshot(
    'Book I Roots · Defs, Postulates & Common Notions',
    [1],
    BOOK1_ROOT_ELEMENTS,
  );
}
