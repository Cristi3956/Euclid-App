import { describe, expect, it } from 'vitest';
import {
  BOOK1_COMMON_NOTIONS,
  BOOK1_DEFINITIONS,
  BOOK1_POSTULATES,
  BOOK1_PROPOSITIONS_1_15,
  BOOK1_PROPOSITIONS_16_26,
  BOOK1_PROPOSITIONS_27_34,
  BOOK1_PROPOSITIONS_35_48,
  createCatalogSnapshot,
  deriveDependencyEdges,
  loadCatalogSnapshot,
  type EuclidElement,
} from '../src/data';
import {
  getWorkspaceOverview,
  summarizeCatalog,
  validateElementId,
  validateKindFilter,
  validateSearchQuery,
} from '../src/domain';

describe('Data tier Book I roots catalog', () => {
  it('loads all 23 definitions, 5 postulates, 5 common notions, and all 48 propositions', () => {
    expect(BOOK1_DEFINITIONS).toHaveLength(23);
    expect(BOOK1_POSTULATES).toHaveLength(5);
    expect(BOOK1_COMMON_NOTIONS).toHaveLength(5);
    expect(BOOK1_PROPOSITIONS_1_15).toHaveLength(15);
    expect(BOOK1_PROPOSITIONS_16_26).toHaveLength(11);
    expect(BOOK1_PROPOSITIONS_27_34).toHaveLength(8);
    expect(BOOK1_PROPOSITIONS_35_48).toHaveLength(14);

    const snapshot = loadCatalogSnapshot();
    expect(snapshot.books).toEqual([1]);
    expect(snapshot.elements).toHaveLength(81);
    expect(snapshot.edges.length).toBeGreaterThan(200);
    expect(Object.isFrozen(snapshot)).toBe(true);
  });

  it('derives directed dependency edges from element prerequisites', () => {
    const sample: readonly EuclidElement[] = [
      {
        id: 'post-1',
        book: 1,
        number: 1,
        kind: 'postulate',
        code: 'Post. 1',
        title: 'Postulate 1',
        statement: 'To draw a straight line from any point to any point.',
        explanation: 'Draws a straight segment between two points.',
        dependencies: [],
      },
      {
        id: 'prop-I-1',
        book: 1,
        number: 1,
        kind: 'proposition',
        code: 'Prop. I.1',
        title: 'Proposition I.1',
        statement: 'To construct an equilateral triangle on a given finite straight line.',
        explanation: 'Uses two circles and transitivity of equality.',
        dependencies: ['post-1', 'post-3'],
      },
    ];

    expect(deriveDependencyEdges(sample)).toEqual([
      { fromId: 'post-1', toId: 'prop-I-1' },
      { fromId: 'post-3', toId: 'prop-I-1' },
    ]);

    const snapshot = createCatalogSnapshot('Sample', [1], sample);
    expect(snapshot.elements).toHaveLength(2);
    expect(snapshot.edges).toHaveLength(2);
  });
});

describe('Domain tier overview and catalog summary', () => {
  it('returns workspace overview wired to math-core and validated DAG', () => {
    const overview = getWorkspaceOverview();
    expect(overview.title).toBe("Euclid's Elements");
    expect(overview.stageLabel).toContain('Book I Complete');
    expect(overview.summary.mathEngine).toBe('@euclid/math-core v0.1.0');
    expect(overview.summary.totalElements).toBe(81);
    expect(overview.summary.byKind).toEqual({
      definition: 23,
      postulate: 5,
      'common-notion': 5,
      proposition: 48,
    });
    expect(overview.graph.topologicalOrder).toHaveLength(81);
  });

  it('counts every ElementKind accurately', () => {
    const snapshot = createCatalogSnapshot('Test Edition', [1], [
      { id: 'def-1', book: 1, number: 1, kind: 'definition', code: 'D1', title: 'D1', statement: 'S', explanation: 'E', dependencies: [] },
      { id: 'post-1', book: 1, number: 1, kind: 'postulate', code: 'P1', title: 'P1', statement: 'S', explanation: 'E', dependencies: [] },
      { id: 'cn-1', book: 1, number: 1, kind: 'common-notion', code: 'C1', title: 'C1', statement: 'S', explanation: 'E', dependencies: [] },
      { id: 'prop-I-1', book: 1, number: 1, kind: 'proposition', code: 'Pr1', title: 'Pr1', statement: 'S', explanation: 'E', dependencies: ['post-1'] },
    ]);

    const summary = summarizeCatalog(snapshot);
    expect(summary.totalElements).toBe(4);
    expect(summary.totalDependencies).toBe(1);
    expect(summary.byKind).toEqual({
      definition: 1,
      postulate: 1,
      'common-notion': 1,
      proposition: 1,
    });
  });
});

describe('Domain tier validation guards', () => {
  it('validates and trims search queries safely', () => {
    expect(validateSearchQuery('  equilateral  ')).toEqual({ ok: true, value: 'equilateral' });
    expect(validateSearchQuery('')).toEqual({ ok: true, value: '' });
    expect(validateSearchQuery(42)).toEqual({
      ok: false,
      code: 'INVALID_TYPE',
      message: 'Search query must be a string.',
    });
    expect(validateSearchQuery('a'.repeat(121))).toMatchObject({
      ok: false,
      code: 'QUERY_TOO_LONG',
    });
    expect(validateSearchQuery('abcd', 3)).toMatchObject({
      ok: false,
      code: 'QUERY_TOO_LONG',
    });
  });

  it('validates canonical element identifiers and kind filters', () => {
    expect(validateElementId('post-1')).toEqual({ ok: true, value: 'post-1' });
    expect(validateElementId(' prop-I-47 ')).toEqual({ ok: true, value: 'prop-I-47' });
    expect(validateElementId(null)).toMatchObject({ ok: false, code: 'INVALID_TYPE' });
    expect(validateElementId('')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });
    expect(validateElementId('bad id!')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });

    expect(validateKindFilter('all')).toEqual({ ok: true, value: 'all' });
    expect(validateKindFilter('postulate')).toEqual({ ok: true, value: 'postulate' });
    expect(validateKindFilter(123)).toMatchObject({ ok: false, code: 'INVALID_TYPE' });
    expect(validateKindFilter('lemma')).toMatchObject({ ok: false, code: 'INVALID_KIND_FILTER' });
  });
});
