import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getProofScript, type EuclidElement } from '../../data';
import {
  clampGraphZoom,
  computeFitTransform,
  computeFullGraphLayout,
  computeInitialTransform,
  DEFAULT_GRAPH_ZOOM,
  executeProofUpTo,
  getAncestors,
  getDescendants,
  GRAPH_TITLE_LINE_HEIGHT,
  type AccentTint,
  type DependencyGraph,
  type DisabledImpactReport,
  type GraphTransform,
  type ProofScript,
  type SceneState,
} from '../../domain';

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

const TINT_FILL: Readonly<Record<AccentTint, string>> = {
  gold: 'var(--tint-gold-fill)',
  blue: 'var(--tint-blue-fill)',
  teal: 'var(--tint-teal-fill)',
  crimson: 'var(--tint-crimson-fill)',
};

const TINT_STROKE: Readonly<Record<AccentTint, string>> = {
  gold: 'var(--svg-accent)',
  blue: 'var(--svg-blue)',
  teal: 'var(--svg-teal)',
  crimson: 'var(--svg-crimson)',
};

/** Resolves the category pill background color matching Light/Dark CSS variables. */
function kindBadgeFill(kind: EuclidElement['kind']): string {
  switch (kind) {
    case 'definition':
      return 'var(--badge-def-bg)';
    case 'postulate':
      return 'var(--badge-post-bg)';
    case 'common-notion':
      return 'var(--badge-cn-bg)';
    case 'proposition':
      return 'var(--badge-prop-bg)';
  }
}

/**
 * Pure-vector SVG Book I Dependency Graph Explorer displaying all 81 entries
 * with crisp scalable thumbnails, adaptive wrapped-title cards, wheel/button zoom,
 * pointer drag panning, smart edge highlighting, and cascading Impact Mode.
 *
 * Uses an SVG `viewBox` (zero CSS `transform: scale()` bitmap caching) so text
 * and geometry stay razor-sharp at any zoom level.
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
  const [viewportSize, setViewportSize] = useState({ width: 960, height: 640 });
  const [transform, setTransform] = useState<GraphTransform>({
    x: 0,
    y: 12,
    zoom: DEFAULT_GRAPH_ZOOM,
  });
  const [initialized, setInitialized] = useState(false);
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

  // Precompute static final-step geometric scenes once for all 81 entries.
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

  // Keep viewportSize synchronized accurately with container resizing / fullscreen toggle.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isFullscreen]);

  // Start cleanly at 50% zoom centered near Layer 0 roots once container dimensions are known.
  useEffect(() => {
    if (initialized || viewportSize.width <= 0) return;
    setTransform(computeInitialTransform(layout.width, viewportSize.width, DEFAULT_GRAPH_ZOOM));
    setInitialized(true);
  }, [initialized, layout.width, viewportSize.width]);

  const fitToViewport = useCallback(() => {
    setTransform(
      computeFitTransform(layout.width, layout.height, viewportSize.width, viewportSize.height),
    );
  }, [layout.width, layout.height, viewportSize.width, viewportSize.height]);

  const setCenteredZoom = useCallback(
    (zoomLevel: number) => {
      setTransform(computeInitialTransform(layout.width, viewportSize.width, zoomLevel));
    },
    [layout.width, viewportSize.width],
  );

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

    const factor = event.deltaY < 0 ? 1.15 : 0.87;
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
    const cx = viewportSize.width / 2;
    const cy = viewportSize.height / 2;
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

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    if (target.closest('[data-graph-interactive="true"]')) return;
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
    if (Math.hypot(dx, dy) > 4 && !panState.moved) {
      setPanState((prev) => (prev ? { ...prev, moved: true } : null));
    }
    setTransform((prev) => ({
      ...prev,
      x: panState.originX + dx,
      y: panState.originY + dy,
    }));
  };

  const stopPan = () => setPanState(null);

  // Convert pan/zoom transform into exact SVG viewBox coordinates (pure vector rendering!).
  const vbX = -transform.x / transform.zoom;
  const vbY = -transform.y / transform.zoom;
  const vbW = viewportSize.width / transform.zoom;
  const vbH = viewportSize.height / transform.zoom;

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
          <button type="button" className="graph-tool-btn" onClick={() => setCenteredZoom(0.5)}>
            50%
          </button>
          <button type="button" className="graph-tool-btn" onClick={() => setCenteredZoom(1)}>
            100%
          </button>
          <button type="button" className="graph-tool-btn" onClick={fitToViewport}>
            Fit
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

      {/* Pure vector SVG pan/zoom viewport */}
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
        <svg
          className="full-graph__svg"
          width="100%"
          height="100%"
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Vector Book I dependency graph with 81 nodes and 273 directed edges"
        >
          {/* Layer divider bands and left margin labels */}
          {layout.layers.map((band) => (
            <g key={band.depth} className="svg-layer-band">
              <line
                x1={0}
                y1={band.y - 16}
                x2={layout.width}
                y2={band.y - 16}
                stroke="var(--blueprint-grid-major)"
                strokeWidth={1.2}
                strokeDasharray="6 6"
              />
              <text
                x={18}
                y={band.y + 4}
                className="svg-layer-label"
              >
                L{band.depth}{band.depth === 0 ? ' · Roots' : ''}
              </text>
            </g>
          ))}

          {/* Bezier directed edges rendered cleanly behind all cards */}
          <g className="svg-edges-layer">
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
          </g>

          {/* Pure vector node cards with adaptive wrapped-title heights */}
          <g className="svg-nodes-layer">
            {layout.nodes.map((node) => {
              const element = graph.nodesById.get(node.id)!;
              const thumb = thumbnails.get(node.id);
              const isDisabled = impact.disabledIds.has(node.id);
              const isBroken = impact.brokenIds.has(node.id);
              const isFocused = node.id === focusId;
              const isAncestor = focusId !== null && !isFocused && focusAncestors.has(node.id);
              const isDescendant = focusId !== null && !isFocused && focusDescendants.has(node.id);

              const pad = 7;
              const headerH = 22;
              const thumbY = node.y + pad + headerH + 4;
              const thumbW = node.width - pad * 2;
              const thumbH = 72;
              const titleStartY = thumbY + thumbH + 14;

              let strokeColor = 'var(--blueprint-ink-soft)';
              let strokeWidth = 1.4;
              let dashArray: string | undefined;
              let cardFill = 'var(--parchment-light)';
              let opacity = 1;

              if (isDisabled) {
                strokeColor = 'var(--svg-crimson)';
                strokeWidth = 2.6;
                cardFill = 'var(--card-broken-bg)';
              } else if (isBroken) {
                strokeColor = 'var(--svg-crimson)';
                strokeWidth = 2;
                dashArray = '6 4';
                cardFill = 'var(--card-broken-bg)';
                opacity = 0.92;
              } else if (isFocused) {
                strokeColor = 'var(--svg-accent)';
                strokeWidth = 2.8;
                cardFill = 'var(--surface-card-active)';
              } else if (isAncestor) {
                strokeColor = 'var(--svg-blue)';
                strokeWidth = 2.1;
                cardFill = 'var(--surface-card-active)';
              } else if (isDescendant) {
                strokeColor = 'var(--svg-accent)';
                strokeWidth = 2.1;
                cardFill = 'var(--surface-card-active)';
              } else if (focusId !== null) {
                opacity = 0.48;
              }

              const handleNodeClick = () => {
                if (impactMode) onToggleDisabled(element.id);
                else onSelectElement(element.id);
              };

              const badgeW = Math.max(54, element.code.length * 6.8 + 12);
              const disableX = node.x + node.width - pad - 18;
              const disableY = node.y + pad;

              return (
                <g
                  key={node.id}
                  data-graph-interactive="true"
                  opacity={opacity}
                  className="svg-node-group"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                >
                  {/* Card outer frame */}
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.width}
                    height={node.height}
                    rx={5}
                    fill={cardFill}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dashArray}
                    onClick={handleNodeClick}
                    className="svg-node-hit"
                  />

                  {/* Code badge pill */}
                  <rect
                    x={node.x + pad}
                    y={node.y + pad}
                    width={badgeW}
                    height={18}
                    rx={2.5}
                    fill={kindBadgeFill(element.kind)}
                    onClick={handleNodeClick}
                    className="svg-node-hit"
                  />
                  <text
                    x={node.x + pad + badgeW / 2}
                    y={node.y + pad + 12.5}
                    textAnchor="middle"
                    className="svg-node-code"
                    onClick={handleNodeClick}
                  >
                    {element.code}
                  </text>

                  {/* ⊘ Disable / ↺ Re-enable vector button */}
                  <g
                    className="svg-disable-btn"
                    role="button"
                    tabIndex={0}
                    aria-label={isDisabled ? `Re-enable ${element.code}` : `Disable ${element.code}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleDisabled(element.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onToggleDisabled(element.id);
                      }
                    }}
                  >
                    <rect
                      x={disableX}
                      y={disableY}
                      width={18}
                      height={18}
                      rx={2.5}
                      fill={isDisabled ? 'var(--svg-crimson)' : 'var(--parchment-aged)'}
                      stroke={isDisabled ? 'var(--svg-crimson)' : 'var(--parchment-edge)'}
                      strokeWidth={1}
                    />
                    <text
                      x={disableX + 9}
                      y={disableY + 13}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={700}
                      fill={isDisabled ? '#ffffff' : 'var(--sepia-muted)'}
                    >
                      {isDisabled ? '↺' : '⊘'}
                    </text>
                  </g>

                  {/* Nested crisp vector thumbnail frame */}
                  <rect
                    x={node.x + pad}
                    y={thumbY}
                    width={thumbW}
                    height={thumbH}
                    rx={2.5}
                    fill="var(--parchment-base)"
                    stroke="var(--parchment-edge)"
                    strokeWidth={0.9}
                    onClick={handleNodeClick}
                    className="svg-node-hit"
                  />

                  {thumb && (() => {
                    const vp = thumb.script.viewport;
                    const vw = vp.maxX - vp.minX;
                    const vh = vp.maxY - vp.minY;
                    const unit = Math.max(vw, vh) / 10;
                    const s = thumb.scene;
                    return (
                      <svg
                        x={node.x + pad + 2}
                        y={thumbY + 2}
                        width={thumbW - 4}
                        height={thumbH - 4}
                        viewBox={`${vp.minX} ${-vp.maxY} ${vw} ${vh}`}
                        preserveAspectRatio="xMidYMid meet"
                        onClick={handleNodeClick}
                        className="svg-node-hit"
                      >
                        {s.polygons.map((poly) => (
                          <polygon
                            key={poly.id}
                            points={poly.vertices.map((v) => `${v.x},${-v.y}`).join(' ')}
                            fill={TINT_FILL[poly.tint]}
                            stroke={TINT_STROKE[poly.tint]}
                            strokeWidth={unit * 0.08}
                          />
                        ))}
                        {Array.from(s.circles.values()).map((entry) => (
                          <circle
                            key={entry.id}
                            cx={entry.circle.center.x}
                            cy={-entry.circle.center.y}
                            r={entry.circle.radius}
                            fill="none"
                            stroke={
                              entry.style === 'highlight'
                                ? 'var(--svg-accent)'
                                : 'var(--svg-construction)'
                            }
                            strokeWidth={unit * 0.09}
                            strokeDasharray={
                              entry.style === 'construction' || entry.style === 'auxiliary'
                                ? `${unit * 0.25} ${unit * 0.16}`
                                : undefined
                            }
                          />
                        ))}
                        {s.segments.map((seg) => (
                          <line
                            key={seg.id}
                            x1={seg.start.x}
                            y1={-seg.start.y}
                            x2={seg.end.x}
                            y2={-seg.end.y}
                            stroke={
                              seg.style === 'highlight'
                                ? 'var(--svg-accent)'
                                : seg.style === 'dashed'
                                  ? 'var(--svg-dashed)'
                                  : 'var(--svg-primary)'
                            }
                            strokeWidth={seg.style === 'highlight' ? unit * 0.14 : unit * 0.1}
                            strokeDasharray={
                              seg.style === 'dashed' ? `${unit * 0.22} ${unit * 0.16}` : undefined
                            }
                          />
                        ))}
                        {Array.from(s.points.values()).map((pt) => (
                          <circle
                            key={pt.id}
                            cx={pt.position.x}
                            cy={-pt.position.y}
                            r={unit * 0.14}
                            fill="var(--svg-primary)"
                          />
                        ))}
                      </svg>
                    );
                  })()}

                  {/* Full wrapped title — zero truncation */}
                  <text
                    x={node.x + node.width / 2}
                    y={titleStartY}
                    textAnchor="middle"
                    className="svg-node-title"
                    onClick={handleNodeClick}
                  >
                    {node.titleLines.map((lineText, idx) => (
                      <tspan
                        key={idx}
                        x={node.x + node.width / 2}
                        dy={idx === 0 ? 0 : GRAPH_TITLE_LINE_HEIGHT}
                      >
                        {lineText}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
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
