/**
 * Data-tier domain model types representing entries from Euclid's Elements
 * and their directed dependency relationships.
 */

/** Category of an entry inside Euclid's Elements. */
export type ElementKind = 'definition' | 'postulate' | 'common-notion' | 'proposition';

/** Minimal catalog entry representing a definition, postulate, common notion, or proposition. */
export interface EuclidElement {
  /** Stable identifier such as `def-1`, `post-1`, `cn-1`, or `prop-I-1`. */
  readonly id: string;
  /** Book number in Euclid's Elements (Wave 1+ targets Book I). */
  readonly book: number;
  /** Traditional numbering within its category inside the book. */
  readonly number: number;
  /** Kind of Euclidean entry. */
  readonly kind: ElementKind;
  /** Concise display title. */
  readonly title: string;
  /** Classical English statement. */
  readonly statement: string;
  /** Identifiers of prerequisite entries this entry directly depends upon. */
  readonly dependencies: readonly string[];
}

/** Directed edge pointing from a prerequisite entry to a dependent entry. */
export interface DependencyEdge {
  /** Identifier of the prerequisite node. */
  readonly fromId: string;
  /** Identifier of the dependent node. */
  readonly toId: string;
}

/** Immutable snapshot of the loaded catalog. */
export interface CatalogSnapshot {
  /** Catalog release label. */
  readonly edition: string;
  /** Book numbers included in this snapshot. */
  readonly books: readonly number[];
  /** Ordered list of catalog entries. */
  readonly elements: readonly EuclidElement[];
  /** Derived directed dependency edges. */
  readonly edges: readonly DependencyEdge[];
}
