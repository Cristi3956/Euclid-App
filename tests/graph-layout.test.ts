import { describe, expect, it } from 'vitest';
import { loadCatalogSnapshot } from '../src/data';
import {
  buildDependencyGraph,
  clampGraphZoom,
  computeFitTransform,
  computeFullGraphLayout,
  MAX_GRAPH_ZOOM,
  MIN_GRAPH_ZOOM,
} from '../src/domain';

describe('Full dependency graph layout engine', () => {
  it('clamps zoom bounds and guards invalid fit dimensions safely', () => {
    expect(clampGraphZoom(Number.NaN)).toBe(1);
    expect(clampGraphZoom(0.01)).toBe(MIN_GRAPH_ZOOM);
    expect(clampGraphZoom(10)).toBe(MAX_GRAPH_ZOOM);
    expect(clampGraphZoom(0.8)).toBe(0.8);

    expect(computeFitTransform(0, 100, 800, 600)).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(computeFitTransform(1000, 1000, 0, 600)).toEqual({ x: 0, y: 0, zoom: 1 });

    const fit = computeFitTransform(2000, 1000, 1000, 600);
    expect(fit.zoom).toBeCloseTo(0.47, 2);
    expect(fit.x).toBeGreaterThan(0);
    expect(fit.y).toBeGreaterThan(0);
  });

  it('handles an empty dependency graph gracefully', () => {
    const emptyGraph = buildDependencyGraph([]);
    expect(emptyGraph.ok).toBe(true);
    if (!emptyGraph.ok) return;

    const layout = computeFullGraphLayout(emptyGraph.value);
    expect(layout.nodes).toEqual([]);
    expect(layout.edges).toEqual([]);
    expect(layout.layers).toEqual([]);
    expect(layout.width).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(0);
  });

  it('lays out all 81 Book I nodes and 273 directed edges top-to-bottom without overlap', () => {
    const snapshot = loadCatalogSnapshot();
    const graphRes = buildDependencyGraph(snapshot.elements);
    expect(graphRes.ok).toBe(true);
    if (!graphRes.ok) return;

    const layout = computeFullGraphLayout(graphRes.value);
    expect(layout.nodes).toHaveLength(81);
    expect(layout.edges).toHaveLength(snapshot.edges.length);
    expect(layout.layers.length).toBe(graphRes.value.layers.length);

    // Every edge must flow strictly downward from prerequisite layer to dependent layer
    for (const edge of layout.edges) {
      expect(edge.y1).toBeLessThan(edge.y2);
    }

    // No two nodes may overlap horizontally on the same layer
    for (const band of layout.layers) {
      const rowNodes = layout.nodes
        .filter((n) => n.depth === band.depth)
        .sort((a, b) => a.x - b.x);
      for (let i = 1; i < rowNodes.length; i += 1) {
        expect(rowNodes[i]!.x).toBeGreaterThanOrEqual(rowNodes[i - 1]!.x + rowNodes[i - 1]!.width);
      }
    }
  });

  it('orders multi-layer barycenters cleanly including ties and zero-prerequisite nodes', () => {
    const res = buildDependencyGraph([
      {
        id: 'def-1',
        book: 1,
        number: 1,
        kind: 'definition',
        code: 'D1',
        title: 'Root A',
        statement: 'S',
        explanation: 'E',
        dependencies: [],
      },
      {
        id: 'def-2',
        book: 1,
        number: 2,
        kind: 'definition',
        code: 'D2',
        title: 'Root B',
        statement: 'S',
        explanation: 'E',
        dependencies: [],
      },
      {
        id: 'def-3',
        book: 1,
        number: 3,
        kind: 'definition',
        code: 'D3',
        title: 'Child B',
        statement: 'S',
        explanation: 'E',
        dependencies: ['def-2'],
      },
      {
        id: 'def-4',
        book: 1,
        number: 4,
        kind: 'definition',
        code: 'D4',
        title: 'Child A',
        statement: 'S',
        explanation: 'E',
        dependencies: ['def-1'],
      },
      {
        id: 'def-5',
        book: 1,
        number: 5,
        kind: 'definition',
        code: 'D5',
        title: 'Child A2',
        statement: 'S',
        explanation: 'E',
        dependencies: ['def-1'],
      },
    ]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const layout = computeFullGraphLayout(res.value);
    const layer1 = layout.nodes.filter((n) => n.depth === 1).sort((a, b) => a.x - b.x);
    // Child A and Child A2 sit left of Child B due to barycenter ordering
    expect(layer1.map((n) => n.id)).toEqual(['def-4', 'def-5', 'def-3']);
  });
});
