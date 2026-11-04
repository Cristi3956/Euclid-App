import { describe, expect, it } from 'vitest';
import { deriveDependencyEdges, loadCatalogSnapshot, type EuclidElement } from '../src/data';
import {
  getWorkspaceOverview,
  summarizeCatalog,
  validateElementId,
  validateSearchQuery,
} from '../src/domain';

describe('Data tier catalog scaffold', () => {
  it('loads an empty immutable Book I Wave 1 snapshot', () => {
    const snapshot = loadCatalogSnapshot();
    expect(snapshot.books).toEqual([1]);
    expect(snapshot.elements).toEqual([]);
    expect(snapshot.edges).toEqual([]);
    expect(Object.isFrozen(snapshot)).toBe(true);
  });

  it('derives directed dependency edges from element prerequisites', () => {
    const sample: readonly EuclidElement[] = [
      {
        id: 'post-1',
        book: 1,
        number: 1,
        kind: 'postulate',
        title: 'Postulate 1',
        statement: 'To draw a straight line from any point to any point.',
        dependencies: [],
      },
      {
        id: 'prop-I-1',
        book: 1,
        number: 1,
        kind: 'proposition',
        title: 'Proposition I.1',
        statement: 'To construct an equilateral triangle on a given finite straight line.',
        dependencies: ['post-1', 'post-3'],
      },
    ];

    expect(deriveDependencyEdges(sample)).toEqual([
      { fromId: 'post-1', toId: 'prop-I-1' },
      { fromId: 'post-3', toId: 'prop-I-1' },
    ]);
  });
});

describe('Domain tier overview and catalog summary', () => {
  it('returns workspace overview wired to the standalone math-core package', () => {
    const overview = getWorkspaceOverview();
    expect(overview.title).toBe("Euclid's Elements");
    expect(overview.summary.mathEngine).toBe('@euclid/math-core v0.1.0');
    expect(overview.summary.totalElements).toBe(0);
    expect(overview.summary.totalDependencies).toBe(0);
  });

  it('counts every ElementKind accurately', () => {
    const snapshot = {
      edition: 'Test Edition',
      books: [1],
      elements: [
        { id: 'def-1', book: 1, number: 1, kind: 'definition' as const, title: 'D1', statement: 'S', dependencies: [] },
        { id: 'post-1', book: 1, number: 1, kind: 'postulate' as const, title: 'P1', statement: 'S', dependencies: [] },
        { id: 'cn-1', book: 1, number: 1, kind: 'common-notion' as const, title: 'C1', statement: 'S', dependencies: [] },
        { id: 'prop-I-1', book: 1, number: 1, kind: 'proposition' as const, title: 'Pr1', statement: 'S', dependencies: ['post-1'] },
      ],
      edges: [{ fromId: 'post-1', toId: 'prop-I-1' }],
    };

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

  it('validates canonical element identifiers', () => {
    expect(validateElementId('post-1')).toEqual({ ok: true, value: 'post-1' });
    expect(validateElementId(' prop-I-47 ')).toEqual({ ok: true, value: 'prop-I-47' });
    expect(validateElementId(null)).toMatchObject({ ok: false, code: 'INVALID_TYPE' });
    expect(validateElementId('')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });
    expect(validateElementId('bad id!')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });
    expect(validateElementId('123-abc')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });
  });
});
