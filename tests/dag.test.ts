import { describe, expect, it, vi } from 'vitest';
import * as dataModule from '../src/data';
import type { EuclidElement } from '../src/data';
import {
  buildDependencyGraph,
  buildLineageSubgraph,
  filterElements,
  findShortestDependencyPath,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
  getWorkspaceOverview,
  validateCatalogElements,
} from '../src/domain';

function makeEntry(overrides: Partial<EuclidElement> & { id: string }): EuclidElement {
  return {
    book: 1,
    number: 1,
    kind: 'definition',
    code: 'Def. I.1',
    title: 'Sample',
    statement: 'Sample statement.',
    explanation: 'Sample explanation.',
    dependencies: [],
    ...overrides,
  };
}

describe('Catalog integrity validation', () => {
  it('validates the full Book I roots catalog with zero errors', () => {
    const snapshot = dataModule.loadCatalogSnapshot();
    const res = validateCatalogElements(snapshot.elements);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).toHaveLength(81);
    }
  });

  it('rejects malformed, duplicate, cyclic, and dangling catalog entries', () => {
    expect(validateCatalogElements([makeEntry({ id: 'bad' })])).toMatchObject({
      ok: false,
      code: 'INVALID_ELEMENT_ID',
    });
    expect(
      validateCatalogElements([makeEntry({ id: 'def-1' }), makeEntry({ id: 'def-1' })]),
    ).toMatchObject({ ok: false, code: 'DUPLICATE_ID' });
    expect(
      validateCatalogElements([makeEntry({ id: 'def-1', kind: 'axiom' as EuclidElement['kind'] })]),
    ).toMatchObject({ ok: false, code: 'INVALID_KIND' });
    expect(validateCatalogElements([makeEntry({ id: 'def-1', book: 0 })])).toMatchObject({
      ok: false,
      code: 'INVALID_BOOK',
    });
    expect(validateCatalogElements([makeEntry({ id: 'def-1', number: -1 })])).toMatchObject({
      ok: false,
      code: 'INVALID_NUMBER',
    });
    expect(validateCatalogElements([makeEntry({ id: 'def-1', title: '   ' })])).toMatchObject({
      ok: false,
      code: 'EMPTY_METADATA',
    });
    expect(validateCatalogElements([makeEntry({ id: 'def-1', statement: '' })])).toMatchObject({
      ok: false,
      code: 'EMPTY_TEXT',
    });
    expect(
      validateCatalogElements([makeEntry({ id: 'def-1', dependencies: ['def-1'] })]),
    ).toMatchObject({ ok: false, code: 'SELF_DEPENDENCY' });
    expect(
      validateCatalogElements([
        makeEntry({ id: 'def-1' }),
        makeEntry({ id: 'def-2', dependencies: ['def-1', 'def-1'] }),
      ]),
    ).toMatchObject({ ok: false, code: 'DUPLICATE_DEPENDENCY' });
    expect(
      validateCatalogElements([makeEntry({ id: 'def-1', dependencies: ['def-99'] })]),
    ).toMatchObject({ ok: false, code: 'MISSING_DEPENDENCY' });
  });
});

describe('Dependency DAG engine', () => {
  it('handles empty catalogs and detects cycles', () => {
    const empty = buildDependencyGraph([]);
    expect(empty.ok).toBe(true);
    if (empty.ok) {
      expect(empty.value.topologicalOrder).toEqual([]);
      expect(empty.value.layers).toEqual([]);
      expect(getGraphLayers(empty.value)).toEqual([]);
    }

    const invalid = buildDependencyGraph([makeEntry({ id: 'def-1', dependencies: ['def-99'] })]);
    expect(invalid).toMatchObject({ ok: false, code: 'MISSING_DEPENDENCY' });

    const cyclic = buildDependencyGraph([
      makeEntry({ id: 'def-1', dependencies: ['def-2'] }),
      makeEntry({ id: 'def-2', dependencies: ['def-1'] }),
    ]);
    expect(cyclic).toMatchObject({ ok: false, code: 'CYCLE_DETECTED' });
  });

  it('computes topological order, layers, ancestors, and descendants on Book I roots', () => {
    const snapshot = dataModule.loadCatalogSnapshot();
    const graphResult = buildDependencyGraph(snapshot.elements);
    expect(graphResult.ok).toBe(true);
    if (!graphResult.ok) return;

    const graph = graphResult.value;
    expect(graph.depthById.get('def-1')).toBe(0);
    expect(graph.depthById.get('cn-1')).toBe(0);

    // Every edge must point forward in topological order
    const pos = new Map<string, number>();
    graph.topologicalOrder.forEach((id, index) => pos.set(id, index));
    for (const edge of snapshot.edges) {
      expect(pos.get(edge.fromId)!).toBeLessThan(pos.get(edge.toId)!);
    }

    // Postulate 5 depends transitively on Def. 1, 2, 4, 5, 7, 8, 9, 10, 23
    const p5Ancestors = getAncestors(graph, 'post-5');
    expect(p5Ancestors.ok).toBe(true);
    if (p5Ancestors.ok) {
      expect(p5Ancestors.value).toContain('def-1');
      expect(p5Ancestors.value).toContain('def-10');
      expect(p5Ancestors.value).toContain('def-23');
      expect(p5Ancestors.value).not.toContain('post-5');
    }

    // Def. 1 feeds into almost all geometric definitions & postulates
    const def1Desc = getDescendants(graph, 'def-1');
    expect(def1Desc.ok).toBe(true);
    if (def1Desc.ok) {
      expect(def1Desc.value).toContain('def-4');
      expect(def1Desc.value).toContain('post-1');
      expect(def1Desc.value).toContain('post-3');
      expect(def1Desc.value).toContain('post-5');
      expect(def1Desc.value).not.toContain('cn-1');
    }

    // Common Notion 1 is now used by Prop. I.1 and downstream proofs
    const cn1Desc = getDescendants(graph, 'cn-1');
    expect(cn1Desc.ok).toBe(true);
    if (cn1Desc.ok) {
      expect(cn1Desc.value).toContain('prop-I-1');
      expect(cn1Desc.value).toContain('prop-I-15');
    }

    // Invalid lookups return structured failures without throwing
    expect(getElementById(graph, 'bad')).toMatchObject({ ok: false, code: 'INVALID_ELEMENT_ID' });
    expect(getElementById(graph, 'post-99')).toMatchObject({ ok: false, code: 'NOT_FOUND' });
    expect(getAncestors(graph, 'post-99')).toMatchObject({ ok: false, code: 'NOT_FOUND' });
    expect(getDescendants(graph, 'post-99')).toMatchObject({ ok: false, code: 'NOT_FOUND' });

    // Layer filtering preserves true depth
    const allLayers = getGraphLayers(graph);
    expect(allLayers.length).toBeGreaterThanOrEqual(5);
    const onlyPost5 = getGraphLayers(graph, new Set(['post-5']));
    expect(onlyPost5).toHaveLength(1);
    expect(onlyPost5[0]!.depth).toBe(graph.depthById.get('post-5'));
  });

  it('guards getWorkspaceOverview if static catalog data is corrupted', () => {
    const spy = vi
      .spyOn(dataModule, 'loadCatalogSnapshot')
      .mockReturnValueOnce(
        dataModule.createCatalogSnapshot('Corrupt', [1], [
          makeEntry({ id: 'def-1', dependencies: ['def-404'] }),
        ]),
      );
    expect(() => getWorkspaceOverview()).toThrowError(/Invalid built-in Euclid catalog/);
    spy.mockRestore();
  });
});

describe('Catalog filtering', () => {
  it('filters by query, kind, and validates bad inputs', () => {
    const elements = dataModule.loadCatalogSnapshot().elements;

    const all = filterElements(elements, '', 'all');
    expect(all.ok && all.value).toHaveLength(81);

    const postulates = filterElements(elements, '', 'postulate');
    expect(postulates.ok && postulates.value).toHaveLength(5);

    const circleMatches = filterElements(elements, 'circle', 'definition');
    expect(circleMatches.ok).toBe(true);
    if (circleMatches.ok) {
      expect(circleMatches.value.some((e) => e.id === 'def-15')).toBe(true);
    }

    const byCode = filterElements(elements, 'c.n. 1', 'common-notion');
    expect(byCode.ok && byCode.value.map((e) => e.id)).toEqual(['cn-1']);

    expect(filterElements(elements, 123, 'all')).toMatchObject({ ok: false, code: 'INVALID_TYPE' });
    expect(filterElements(elements, '', 'bogus')).toMatchObject({
      ok: false,
      code: 'INVALID_KIND_FILTER',
    });
  });
});

describe('Shortest dependency path finder and lineage subgraph', () => {
  it('finds shortest directed paths and handles self, invalid, and unreachable pairs', () => {
    const graphRes = buildDependencyGraph(dataModule.loadCatalogSnapshot().elements);
    expect(graphRes.ok).toBe(true);
    if (!graphRes.ok) return;
    const graph = graphRes.value;

    const selfPath = findShortestDependencyPath(graph, 'prop-I-1', 'prop-I-1');
    expect(selfPath).toEqual({ ok: true, value: ['prop-I-1'] });

    const defToPyth = findShortestDependencyPath(graph, 'def-1', 'prop-I-47');
    expect(defToPyth.ok).toBe(true);
    if (defToPyth.ok) {
      expect(defToPyth.value[0]).toBe('def-1');
      expect(defToPyth.value[defToPyth.value.length - 1]).toBe('prop-I-47');
      expect(defToPyth.value.length).toBeGreaterThanOrEqual(3);
    }

    expect(findShortestDependencyPath(graph, 'prop-I-47', 'def-1')).toMatchObject({
      ok: false,
      code: 'PATH_NOT_FOUND',
    });
    expect(findShortestDependencyPath(graph, 'bad', 'def-1')).toMatchObject({
      ok: false,
      code: 'INVALID_ELEMENT_ID',
    });
    expect(findShortestDependencyPath(graph, 'def-1', 'prop-I-99')).toMatchObject({
      ok: false,
      code: 'NOT_FOUND',
    });
  });

  it('builds a clean self-contained lineage subgraph for Prop. I.47', () => {
    const graphRes = buildDependencyGraph(dataModule.loadCatalogSnapshot().elements);
    expect(graphRes.ok).toBe(true);
    if (!graphRes.ok) return;
    const graph = graphRes.value;

    const lineage = buildLineageSubgraph(graph, 'prop-I-47');
    expect(lineage.ok).toBe(true);
    if (lineage.ok) {
      expect(lineage.value.nodesById.has('prop-I-47')).toBe(true);
      expect(lineage.value.nodesById.has('post-5')).toBe(true);
      expect(lineage.value.nodesById.has('def-1')).toBe(true);
      expect(lineage.value.nodesById.has('prop-I-48')).toBe(false);
      expect(lineage.value.nodesById.size).toBeLessThan(81);
    }

    expect(buildLineageSubgraph(graph, 'prop-I-99')).toMatchObject({
      ok: false,
      code: 'NOT_FOUND',
    });
  });
});
