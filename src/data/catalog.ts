import { BOOK1_COMMON_NOTIONS } from './book1/common-notions';
import { BOOK1_DEFINITIONS } from './book1/definitions';
import { BOOK1_POSTULATES } from './book1/postulates';
import { BOOK1_PROPOSITIONS_1_15 } from './book1/propositions-1-15';
import { BOOK1_PROPOSITIONS_16_26 } from './book1/propositions-16-26';
import { BOOK1_PROPOSITIONS_27_34 } from './book1/propositions-27-34';
import { BOOK1_PROPOSITIONS_35_48 } from './book1/propositions-35-48';
import type { CatalogSnapshot, DependencyEdge, EuclidElement } from './types';

/**
 * Complete Book I catalog:
 * 23 Definitions + 5 Postulates + 5 Common Notions + all 48 Propositions (81 entries).
 */
const BOOK1_ELEMENTS: readonly EuclidElement[] = Object.freeze([
  ...BOOK1_DEFINITIONS,
  ...BOOK1_POSTULATES,
  ...BOOK1_COMMON_NOTIONS,
  ...BOOK1_PROPOSITIONS_1_15,
  ...BOOK1_PROPOSITIONS_16_26,
  ...BOOK1_PROPOSITIONS_27_34,
  ...BOOK1_PROPOSITIONS_35_48,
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
 * Returns an immutable snapshot of the complete Book I Euclid catalog.
 *
 * @returns Current {@link CatalogSnapshot} containing all 81 entries.
 */
export function loadCatalogSnapshot(): CatalogSnapshot {
  return createCatalogSnapshot(
    'Book I Complete · 23 Defs, 5 Posts, 5 C.N., 48 Props',
    [1],
    BOOK1_ELEMENTS,
  );
}
