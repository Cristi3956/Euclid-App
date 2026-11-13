import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getProofScript } from '../../data';
import {
  clampGraphZoom,
  computeFitTransform,
  computeFullGraphLayout,
  executeProofUpTo,
  getAncestors,
  getDescendants,
  type DependencyGraph,
  type DisabledImpactReport,
  type GraphTransform,
  type ProofScript,
  type SceneState,
} from '../../domain';
import { MiniGeometryThumb } from './MiniGeometryThumb';

interface FullGraphExplorerProps {
  /** Full validated Book I dependency graph. */
  readonly graph: DependencyGraph;
  /** Currently selected entry identifier (highlighted inside the graph). */
  readonly selectedId: string | null;
  /** Live cascading impact report for disabled nodes. */
  readonly impact: DisabledImpactReport;
  /** Opens an entry's detailed proof view. */
  readonly onSelectElement: (id: string) => void;
  /** Toggles disabled status for an entry in the dependency graph. */
  readonly onToggleDisabled: (id: string) => void;
  /** Clears all disabled nodes. */
  readonly onClearDisabled: () => void;
  /** Closes the full graph explorer and returns to the detail pane. */
  readonly onClose: () => void;
}

interface ThumbEntry {
  readonly script: ProofScript;
  readonly scene: SceneState;
}

/**
 * Interactive zoomable, pannable full dependency graph displaying all 81 Book I entries
 * with live miniature geometric thumbnails, smart edge highlighting, and cascading
 * "Break / Disable" impact visualization.
 */
export function FullGraphExplorer({
  graph,
  selectedId,
  impact,
  onSelectElement,
  onToggleDisabled,
  onClearDisabled,
  onClose,
}: FullGraphExplorerProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<GraphTransform>({ x: 24, y: 24, zoom: 0.35 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [impactMode, setImpactMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [panState, setPanState] = useState<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const layout = useMemo(() => computeFullGraphLayout(graph), [graph]);

  // Precompute static final-step geometric thumbnails once for all 81 entries.
  const thumbnails = useMemo(() => {
    const map = new Map<string, ThumbEntry>();
    for (const id of graph.topologicalOrder) {
      const script = getProofScript(id);
      if (!script) continue;
      const evaluated = executeProofUpTo(script, script.steps.length - 1);
      if (evaluated.ok) {
        map.set(id, { script, scene: evaluated.value });
      }
    }
    return map;
  }, [graph.topologicalOrder]);

  const fitToViewport = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTransform(computeFitTransform(layout.width, layout.height, rect.width, rect.height));
  }, [layout.width, layout.height]);

  useEffect(() => {
    fitToViewport();
    const timer = window.setTimeout(fitToViewport, 60);
    return () => window.clearTimeout(timer);
  }, [fitToViewport, isFullscreen]);

  // Escape exits fullscreen first, otherwise closes the graph explorer.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, onClose]);

  const focusId = hoveredId ?? selectedId;

  const { focusAncestors, focusDescendants } = useMemo(() => {
    if (!focusId) {
      return {
        focusAncestors: new Set<string>(),
        focusDescendants: new Set<string>(),
      };
    }
    const anc = getAncestors(graph, focusId);
    const desc = getDescendants(graph, focusId);
    return {
      focusAncestors: new Set(anc.ok ? anc.value : []),
      focusDescendants: new Set(desc.ok ? desc.value : []),
    };
  }, [graph, focusId]);

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cursorX = event.clientX - rect.left;
    const cursorY = event.clientY - rect.top;

    const factor = event.deltaY < 0 ? 1.14 : 0.88;
    setTransform((prev) => {
      const nextZoom = clampGraphZoom(prev.zoom * factor);
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: cursorX - (cursorX - prev.x) * ratio,
        y: cursorY - (cursorY - prev.y) * ratio,
      };
    });
  };

  const zoomBy = (factor: number) => {
    const el = viewportRef.current;
    const cx = el ? el.clientWidth / 2 : 300;
    const cy = el ? el.clientHeight / 2 : 240;
    setTransform((prev) => {
      const nextZoom = clampGraphZoom(prev.zoom * factor);
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const resetZoom100 = () => {
    const el = viewportRef.current;
    const vw = el ? el.clientWidth : 800;
    const vh = el ? el.clientHeight : 600;
    setTransform({
      zoom: 1,
      x: (vw - layout.width) / 2,
      y: Math.min(24, vh * 0.04),
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;
    setPanState({
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
      moved: false,
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!panState) return;
    const dx = event.clientX - panState.startX;
    const dy = event.clientY - panState.startY;
    setPanState((prev) => (prev ? { ...prev, moved: prev.moved || Math.hypot(dx, dy) > 4 } : null));
    setTransform((prev) => ({
      ...prev,
      x: panState.originX + dx,
      y: panState.originY + dy,
    }));
  };

  const stopPan = () => setPanState(null);

  return (
    <section
      className={`full-graph${isFullscreen ? ' full-graph--fullscreen' : ''}`}
      aria-label="Full Book I dependency graph explorer"
    >
      {/* Toolbar */}
      <div className="full-graph__toolbar">
        <div className="full-graph__toolbar-group">
          <h2 className="full-graph__title">Book I Dependency Graph</h2>
          <span className="full-graph__stats">
            {layout.nodes.length} nodes · {layout.edges.length} edges
          </span>
        </div>

        <div className="full-graph__toolbar-group">
          <button
            type="button"
            className={`graph-tool-btn${impactMode ? ' graph-tool-btn--danger' : ''}`}
            onClick={() => setImpactMode((prev) => !prev)}
            title="When enabled, clicking any node disables or re-enables it to inspect cascading breaks"
          >
            {impactMode ? '⊘ Impact Mode: ON' : '⊘ Impact Mode'}
          </button>

          {impact.disabledIds.size > 0 && (
            <>
              <span className="graph-impact-pill">
                {impact.disabledIds.size} off · {impact.brokenIds.size} broken ·{' '}
                {impact.intactPropositions}/{impact.totalPropositions} intact
              </span>
              <button type="button" className="graph-tool-btn" onClick={onClearDisabled}>
                Restore all
              </button>
            </>
          )}
        </div>

        <div className="full-graph__toolbar-group">
          <button type="button" className="graph-tool-btn" onClick={() => zoomBy(0.8)} aria-label="Zoom out">
            −
          </button>
          <span className="graph-zoom-label">{Math.round(transform.zoom * 100)}%</span>
          <button type="button" className="graph-tool-btn" onClick={() => zoomBy(1.25)} aria-label="Zoom in">
            +
          </button>
          <button type="button" className="graph-tool-btn" onClick={fitToViewport}>
            Fit
          </button>
          <button type="button" className="graph-tool-btn" onClick={resetZoom100}>
            100%
          </button>
          <button
            type="button"
            className="graph-tool-btn"
            onClick={() => setIsFullscreen((prev) => !prev)}
          >
            {isFullscreen ? 'Exit Full' : 'Expand'}
          </button>
          <button type="button" className="graph-tool-btn graph-tool-btn--primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {/* Interactive pan/zoom canvas */}
      <div
        ref={viewportRef}
        className={`full-graph__viewport${panState ? ' full-graph__viewport--panning' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPan}
        onPointerLeave={stopPan}
        onPointerCancel={stopPan}
      >
        <div
          className="full-graph__stage"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.zoom})`,
          }}
        >
          {/* Subtle horizontal layer bands and left rail labels */}
          {layout.layers.map((band) => (
            <div
              key={band.depth}
              className="graph-layer-band"
              style={{ top: band.y - 14, height: band.height + 28 }}
            >
              <span className="graph-layer-band__label">
                L{band.depth} {band.depth === 0 ? '· Roots' : ''}
              </span>
            </div>
          ))}

          {/* SVG Bezier edges */}
          <svg
            className="full-graph__edges"
            width={layout.width}
            height={layout.height}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            {layout.edges.map((edge) => {
              const midY = (edge.y1 + edge.y2) / 2;
              const d = `M ${edge.x1} ${edge.y1} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2}`;

              const isBrokenEdge =
                impact.disabledIds.has(edge.fromId) ||
                impact.brokenIds.has(edge.fromId) ||
                impact.disabledIds.has(edge.toId) ||
                impact.brokenIds.has(edge.toId);

              const isIncomingToFocus =
                focusId !== null &&
                (edge.toId === focusId ||
                  (focusAncestors.has(edge.fromId) && focusAncestors.has(edge.toId)));
              const isOutgoingFromFocus =
                focusId !== null &&
                (edge.fromId === focusId ||
                  (focusDescendants.has(edge.fromId) && focusDescendants.has(edge.toId)));

              let cls = 'graph-edge';
              if (isBrokenEdge) cls += ' graph-edge--broken';
              else if (isIncomingToFocus) cls += ' graph-edge--ancestor';
              else if (isOutgoingFromFocus) cls += ' graph-edge--descendant';
              else if (focusId !== null) cls += ' graph-edge--dim';

              return <path key={`${edge.fromId}-${edge.toId}`} d={d} className={cls} />;
            })}
          </svg>

          {/* HTML node cards for sharp typography & miniature SVG previews */}
          {layout.nodes.map((node) => {
            const element = graph.nodesById.get(node.id)!;
            const thumb = thumbnails.get(node.id);
            const isDisabled = impact.disabledIds.has(node.id);
            const isBroken = impact.brokenIds.has(node.id);
            const isFocused = node.id === focusId;
            const isAncestor = focusId !== null && !isFocused && focusAncestors.has(node.id);
            const isDescendant = focusId !== null && !isFocused && focusDescendants.has(node.id);

            const classes = ['graph-node'];
            if (isFocused) classes.push('graph-node--focus');
            if (isDisabled) classes.push('graph-node--disabled');
            else if (isBroken) classes.push('graph-node--broken');
            else if (isAncestor) classes.push('graph-node--ancestor');
            else if (isDescendant) classes.push('graph-node--descendant');
            else if (focusId !== null) classes.push('graph-node--dim');

            return (
              <div
                key={node.id}
                className={classes.join(' ')}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                }}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
              >
                <div className="graph-node__head">
                  <button
                    type="button"
                    className={`entry-code entry-code--${element.kind} graph-node__code-btn`}
                    onClick={() => {
                      if (impactMode) onToggleDisabled(element.id);
                      else onSelectElement(element.id);
                    }}
                  >
                    {element.code}
                  </button>
                  <button
                    type="button"
                    className={`graph-node__disable-btn${isDisabled ? ' graph-node__disable-btn--active' : ''}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleDisabled(element.id);
                    }}
                    title={isDisabled ? `Re-enable ${element.code}` : `Disable ${element.code}`}
                    aria-label={isDisabled ? `Re-enable ${element.code}` : `Disable ${element.code}`}
                  >
                    {isDisabled ? '↺' : '⊘'}
                  </button>
                </div>

                <button
                  type="button"
                  className="graph-node__body"
                  onClick={() => {
                    if (impactMode) onToggleDisabled(element.id);
                    else onSelectElement(element.id);
                  }}
                >
                  <div className="graph-node__thumb-box">
                    {thumb && (
                      <MiniGeometryThumb scene={thumb.scene} viewport={thumb.script.viewport} />
                    )}
                  </div>
                  <span className="graph-node__title">{element.title}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom legend */}
      <div className="full-graph__legend">
        <span><i className="legend-swatch legend-swatch--ancestor" /> Prerequisites</span>
        <span><i className="legend-swatch legend-swatch--descendant" /> Dependents</span>
        <span><i className="legend-swatch legend-swatch--broken" /> Disabled / Broken</span>
        <span className="full-graph__hint">
          {impactMode
            ? 'Impact Mode: click any node to disable/re-enable · Drag background to pan · Scroll to zoom'
            : 'Click node to open proof · Click ⊘ to break an axiom · Drag to pan · Scroll to zoom'}
        </span>
      </div>
    </section>
  );
}
