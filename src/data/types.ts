/**
 * Data-tier domain model types representing entries from Euclid's Elements
 * and their directed dependency relationships.
 */

/** Category of an entry inside Euclid's Elements. */
export type ElementKind = 'definition' | 'postulate' | 'common-notion' | 'proposition';

/** Catalog entry representing a definition, postulate, common notion, or proposition. */
export interface EuclidElement {
  /** Stable identifier such as `def-1`, `post-1`, `cn-1`, or `prop-I-1`. */
  readonly id: string;
  /** Book number in Euclid's Elements (Book I = 1). */
  readonly book: number;
  /** Traditional numbering within its category inside the book. */
  readonly number: number;
  /** Kind of Euclidean entry. */
  readonly kind: ElementKind;
  /** Traditional compact citation code (for example `Def. I.1`, `Post. 3`, `C.N. 1`). */
  readonly code: string;
  /** Concise display title. */
  readonly title: string;
  /** Classical English statement (following standard Heath numbering). */
  readonly statement: string;
  /** Concise modern geometric explanation describing its role in Book I. */
  readonly explanation: string;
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
