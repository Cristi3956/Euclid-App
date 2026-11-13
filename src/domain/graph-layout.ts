import type { DependencyGraph } from './dag';

/** Standard card width (px) in the full Book I dependency graph. */
export const GRAPH_NODE_WIDTH = 204;

/** Base card height (px) excluding wrapped title lines (header + vector thumbnail + padding). */
export const GRAPH_NODE_BASE_HEIGHT = 114;

/** Line height (px) allocated per wrapped title line inside a node card. */
export const GRAPH_TITLE_LINE_HEIGHT = 14;

/** Maximum characters per wrapped title line inside a card. */
export const GRAPH_TITLE_MAX_CHARS = 24;

/** Horizontal spacing (px) between sibling cards on the same topological layer. */
export const GRAPH_COL_GAP = 30;

/** Vertical spacing (px) between consecutive topological layers. */
export const GRAPH_ROW_GAP = 86;

/** Outer margin (px) surrounding the laid-out graph canvas. */
export const GRAPH_PADDING = 72;

/** Minimum allowed zoom factor in the interactive graph viewport. */
export const MIN_GRAPH_ZOOM = 0.14;

/** Maximum allowed zoom factor in the interactive graph viewport. */
export const MAX_GRAPH_ZOOM = 3.0;

/** Default starting zoom factor when opening the full graph explorer. */
export const DEFAULT_GRAPH_ZOOM = 0.5;

/** Positioned node card inside the full dependency graph canvas. */
export interface GraphNodeLayout {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  /** Word-wrapped title lines guaranteeing zero truncation inside the SVG card. */
  readonly titleLines: readonly string[];
}

/** Directed edge endpoints connecting prerequisite bottom-center to dependent top-center. */
export interface GraphEdgeLayout {
  readonly fromId: string;
  readonly toId: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

/** Vertical label anchor marking each topological depth layer. */
export interface GraphLayerBand {
  readonly depth: number;
  readonly y: number;
  readonly height: number;
  readonly count: number;
}

/** Complete immutable spatial layout for rendering the full Book I DAG. */
export interface FullGraphLayout {
  readonly nodes: readonly GraphNodeLayout[];
  readonly nodeById: ReadonlyMap<string, GraphNodeLayout>;
  readonly edges: readonly GraphEdgeLayout[];
  readonly layers: readonly GraphLayerBand[];
  readonly width: number;
  readonly height: number;
}

/** Pan/zoom transform mapping graph world coordinates to viewport CSS pixels. */
export interface GraphTransform {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

/**
 * Word-wraps a node title into balanced lines without truncating any characters.
 *
 * @param text - Display title to wrap.
 * @param maxChars - Soft character cap per line (defaults to {@link GRAPH_TITLE_MAX_CHARS}).
 * @returns Immutable array of wrapped lines (at least 1 line).
 */
export function wrapTitleLines(
  text: string,
  maxChars: number = GRAPH_TITLE_MAX_CHARS,
): readonly string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return Object.freeze(['']);
  }

  const lines: string[] = [];
  let current = words[0]!;

  for (let i = 1; i < words.length; i += 1) {
    const word = words[i]!;
    if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  lines.push(current);
  return Object.freeze(lines);
}

/**
 * Clamps a candidate zoom scale safely into `[MIN_GRAPH_ZOOM, MAX_GRAPH_ZOOM]`.
 *
 * @param rawZoom - Unvalidated zoom multiplier.
 * @returns Finite clamped zoom multiplier.
 */
export function clampGraphZoom(rawZoom: number): number {
  if (!Number.isFinite(rawZoom)) {
    return 1;
  }
  return Math.max(MIN_GRAPH_ZOOM, Math.min(MAX_GRAPH_ZOOM, rawZoom));
}

/**
 * Computes a centered pan/zoom transform fitting the full graph inside a viewport.
 *
 * @param layoutWidth - Logical width of the graph canvas.
 * @param layoutHeight - Logical height of the graph canvas.
 * @param viewportWidth - Available container width in CSS pixels.
 * @param viewportHeight - Available container height in CSS pixels.
 * @returns Safe {@link GraphTransform} framing the entire graph with margin.
 */
export function computeFitTransform(
  layoutWidth: number,
  layoutHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): GraphTransform {
  if (
    !Number.isFinite(layoutWidth) ||
    !Number.isFinite(layoutHeight) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    layoutWidth <= 0 ||
    layoutHeight <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return Object.freeze({ x: 0, y: 0, zoom: 1 });
  }

  const scaleX = (viewportWidth * 0.94) / layoutWidth;
  const scaleY = (viewportHeight * 0.92) / layoutHeight;
  const zoom = clampGraphZoom(Math.min(scaleX, scaleY));
  const x = (viewportWidth - layoutWidth * zoom) / 2;
  const y = (viewportHeight - layoutHeight * zoom) / 2;
  return Object.freeze({ x, y, zoom });
}

/**
 * Computes an initial top-anchored transform at a chosen zoom level (default 50%),
 * horizontally centered on the graph canvas so Layer 0 roots greet the user clearly.
 *
 * @param layoutWidth - Logical width of the graph canvas.
 * @param viewportWidth - Available container width in CSS pixels.
 * @param zoom - Starting zoom multiplier (defaults to {@link DEFAULT_GRAPH_ZOOM}).
 * @returns Centered top-anchored {@link GraphTransform}.
 */
export function computeInitialTransform(
  layoutWidth: number,
  viewportWidth: number,
  zoom: number = DEFAULT_GRAPH_ZOOM,
): GraphTransform {
  const safeZoom = clampGraphZoom(zoom);
  if (!Number.isFinite(layoutWidth) || !Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return Object.freeze({ x: 0, y: 0, zoom: safeZoom });
  }
  const x = (viewportWidth - layoutWidth * safeZoom) / 2;
  return Object.freeze({ x, y: 12, zoom: safeZoom });
}

/**
 * Computes a top-to-bottom layered spatial layout for the entire {@link DependencyGraph}
 * with adaptive per-node heights based on wrapped title length and one-pass barycenter ordering.
 *
 * @param graph - Validated immutable Book I dependency graph.
 * @returns Complete {@link FullGraphLayout} ready for pure-vector SVG rendering.
 */
export function computeFullGraphLayout(graph: DependencyGraph): FullGraphLayout {
  if (graph.layers.length === 0) {
    return Object.freeze({
      nodes: Object.freeze([]),
      nodeById: new Map<string, GraphNodeLayout>(),
      edges: Object.freeze([]),
      layers: Object.freeze([]),
      width: GRAPH_PADDING * 2,
      height: GRAPH_PADDING * 2,
    });
  }

  let maxRowCount = 1;
  for (const layerIds of graph.layers) {
    maxRowCount = Math.max(maxRowCount, layerIds.length);
  }
  const contentWidth =
    maxRowCount * GRAPH_NODE_WIDTH + Math.max(0, maxRowCount - 1) * GRAPH_COL_GAP;
  const totalWidth = contentWidth + GRAPH_PADDING * 2;

  const nodes: GraphNodeLayout[] = [];
  const nodeById = new Map<string, GraphNodeLayout>();
  const layerBands: GraphLayerBand[] = [];
  const centerXById = new Map<string, number>();

  let currentY = GRAPH_PADDING;

  for (let depth = 0; depth < graph.layers.length; depth += 1) {
    const rawIds = graph.layers[depth]!;
    const orderedIds = [...rawIds];

    if (depth > 0) {
      orderedIds.sort((idA, idB) => {
        const prereqsA = graph.prerequisites.get(idA)!;
        const prereqsB = graph.prerequisites.get(idB)!;

        // Every node at depth > 0 has at least one prerequisite placed in an earlier layer.
        const avgA =
          prereqsA.reduce((sum, pid) => sum + centerXById.get(pid)!, 0) / prereqsA.length;
        const avgB =
          prereqsB.reduce((sum, pid) => sum + centerXById.get(pid)!, 0) / prereqsB.length;

        if (avgA !== avgB) {
          return avgA - avgB;
        }
        return rawIds.indexOf(idA) - rawIds.indexOf(idB);
      });
    }

    const rowWidth =
      orderedIds.length * GRAPH_NODE_WIDTH + Math.max(0, orderedIds.length - 1) * GRAPH_COL_GAP;
    const startX = (totalWidth - rowWidth) / 2;

    let rowMaxHeight = GRAPH_NODE_BASE_HEIGHT + GRAPH_TITLE_LINE_HEIGHT;
    const rowNodes: GraphNodeLayout[] = [];

    orderedIds.forEach((id, index) => {
      const element = graph.nodesById.get(id)!;
      const titleLines = wrapTitleLines(element.title);
      const height = GRAPH_NODE_BASE_HEIGHT + titleLines.length * GRAPH_TITLE_LINE_HEIGHT;
      rowMaxHeight = Math.max(rowMaxHeight, height);

      const x = startX + index * (GRAPH_NODE_WIDTH + GRAPH_COL_GAP);
      const layoutNode: GraphNodeLayout = Object.freeze({
        id,
        x,
        y: currentY,
        width: GRAPH_NODE_WIDTH,
        height,
        depth,
        titleLines,
      });
      rowNodes.push(layoutNode);
      nodes.push(layoutNode);
      nodeById.set(id, layoutNode);
      centerXById.set(id, x + GRAPH_NODE_WIDTH / 2);
    });

    layerBands.push(
      Object.freeze({
        depth,
        y: currentY,
        height: rowMaxHeight,
        count: rowNodes.length,
      }),
    );

    currentY += rowMaxHeight + GRAPH_ROW_GAP;
  }

  const totalHeight = currentY - GRAPH_ROW_GAP + GRAPH_PADDING;

  const edges: GraphEdgeLayout[] = [];
  for (const node of nodes) {
    const prereqs = graph.prerequisites.get(node.id)!;
    for (const fromId of prereqs) {
      const fromNode = nodeById.get(fromId)!;
      edges.push(
        Object.freeze({
          fromId,
          toId: node.id,
          x1: fromNode.x + fromNode.width / 2,
          y1: fromNode.y + fromNode.height,
          x2: node.x + node.width / 2,
          y2: node.y,
        }),
      );
    }
  }

  return Object.freeze({
    nodes: Object.freeze(nodes),
    nodeById,
    edges: Object.freeze(edges),
    layers: Object.freeze(layerBands),
    width: totalWidth,
    height: totalHeight,
  });
}
