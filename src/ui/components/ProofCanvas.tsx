import { useRef, useState } from 'react';
import type { Point2D } from '@euclid/math-core';
import type { AccentTint, ProofViewport, SceneAngleMark, SceneState, StrokeStyle } from '../../domain';

interface ProofCanvasProps {
  /** Resolved immutable scene produced by the Domain proof interpreter. */
  readonly scene: SceneState;
  /** Logical world-coordinate framing box for this proposition. */
  readonly viewport: ProofViewport;
  /** Accessible description of the active step. */
  readonly label: string;
  /** Optional IDs of free initial points that support interactive pointer dragging. */
  readonly draggablePointIds?: ReadonlySet<string> | undefined;
  /** Callback fired while dragging a free point with clamped math coordinates. */
  readonly onPointDrag?: ((pointId: string, position: Point2D) => void) | undefined;
  /** Playback speed multiplier scaling draw animation duration. */
  readonly speed?: number;
  /** When `true`, newly active elements animate continuously; `false` renders instantaneously (e.g., during dragging). */
  readonly animate?: boolean;
  /** Monotonic key incremented on step changes so CSS draw animations replay cleanly. */
  readonly animationKey?: string;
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

/** Maps mathematical coordinates (+Y up) into SVG coordinates (+Y down). */
function toSvgY(y: number): number {
  return -y;
}

/** Resolves stroke color and dash pattern for segments, lines, and circles. */
function strokeProps(style: StrokeStyle, isActive: boolean) {
  if (isActive && style !== 'dashed') {
    return {
      stroke: 'var(--svg-accent)',
      strokeWidth: style === 'primary' || style === 'highlight' ? 2.8 : 2.1,
      strokeDasharray: style === 'construction' ? '6 3' : undefined,
    };
  }
  switch (style) {
    case 'primary':
      return { stroke: 'var(--svg-primary)', strokeWidth: 2.3, strokeDasharray: undefined };
    case 'highlight':
      return { stroke: 'var(--svg-accent)', strokeWidth: 3.1, strokeDasharray: undefined };
    case 'construction':
      return { stroke: 'var(--svg-construction)', strokeWidth: 1.4, strokeDasharray: '6 3' };
    case 'auxiliary':
      return { stroke: 'var(--svg-aux)', strokeWidth: 1.3, strokeDasharray: '4 3' };
    case 'dashed':
      return { stroke: 'var(--svg-dashed)', strokeWidth: 1.2, strokeDasharray: '5 4' };
  }
}

/** Builds an SVG arc path (or right-angle square) for an angle mark. */
function buildAnglePath(mark: SceneAngleMark): string {
  const vaX = mark.a.x - mark.vertex.x;
  const vaY = mark.a.y - mark.vertex.y;
  const vbX = mark.b.x - mark.vertex.x;
  const vbY = mark.b.y - mark.vertex.y;
  const lenA = Math.hypot(vaX, vaY) || 1;
  const lenB = Math.hypot(vbX, vbY) || 1;
  const uaX = vaX / lenA;
  const uaY = vaY / lenA;
  const ubX = vbX / lenB;
  const ubY = vbY / lenB;

  if (mark.right) {
    const r = mark.radius;
    const p1x = mark.vertex.x + uaX * r;
    const p1y = toSvgY(mark.vertex.y + uaY * r);
    const p2x = mark.vertex.x + (uaX + ubX) * r;
    const p2y = toSvgY(mark.vertex.y + (uaY + ubY) * r);
    const p3x = mark.vertex.x + ubX * r;
    const p3y = toSvgY(mark.vertex.y + ubY * r);
    return `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y}`;
  }

  const r = mark.radius;
  const sx = mark.vertex.x + uaX * r;
  const sy = toSvgY(mark.vertex.y + uaY * r);
  const ex = mark.vertex.x + ubX * r;
  const ey = toSvgY(mark.vertex.y + ubY * r);
  const cross = uaX * ubY - uaY * ubX;
  const sweepFlag = cross >= 0 ? 0 : 1;
  return `M ${sx} ${sy} A ${r} ${r} 0 0 ${sweepFlag} ${ex} ${ey}`;
}

/** Computes endpoints of an infinite line clipped safely past the viewport box. */
function clipLine(a: number, b: number, c: number, vp: ProofViewport): [Point2D, Point2D] {
  const span = Math.max(vp.maxX - vp.minX, vp.maxY - vp.minY) * 2;
  const cx = (vp.minX + vp.maxX) / 2;
  const cy = (vp.minY + vp.maxY) / 2;
  const d = a * cx + b * cy + c;
  const px = cx - d * a;
  const py = cy - d * b;
  const tx = -b;
  const ty = a;
  return [
    { x: px - tx * span, y: py - ty * span },
    { x: px + tx * span, y: py + ty * span },
  ];
}

/** Sanitizes an arbitrary ID into a valid SVG `<mask>` element ID. */
function safeMaskId(prefix: string, id: string, animKey: string): string {
  const raw = `${prefix}-${animKey}-${id}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_');
}

/**
 * Interactive SVG compass-and-straightedge canvas that renders any {@link SceneState}
 * with continuous staggered straightedge/compass stroke-draw animations on step changes
 * and instantaneous 60fps updates while dragging free points.
 */
export function ProofCanvas({
  scene,
  viewport,
  label,
  draggablePointIds,
  onPointDrag,
  speed = 1,
  animate = true,
  animationKey = 'step',
}: ProofCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const width = viewport.maxX - viewport.minX;
  const height = viewport.maxY - viewport.minY;
  const unit = Math.max(width, height) / 10;

  // Build deterministic staggered order across active primitives inside this step.
  const activeCount = Math.max(1, scene.activeIds.size);
  const totalBudgetMs = Math.round(920 / Math.max(0.25, Math.min(4, speed)));
  const staggerMs = activeCount > 1 ? Math.min(180, Math.round((totalBudgetMs * 0.45) / activeCount)) : 0;
  const drawDurationMs = Math.max(220, Math.round(totalBudgetMs * 0.62));
  const shouldAnimate = animate && !draggingId;

  const orderIndex = new Map<string, number>();
  let nextSlot = 0;
  const reserveOrder = (id: string): number => {
    if (!shouldAnimate || !scene.activeIds.has(id)) return -1;
    const existing = orderIndex.get(id);
    if (existing !== undefined) return existing;
    const slot = nextSlot;
    nextSlot += 1;
    orderIndex.set(id, slot);
    return slot;
  };

  // Reserve points first, then lines/circles/segments, then polygons/angles/ticks for natural drafting order.
  for (const pt of scene.points.values()) reserveOrder(pt.id);
  for (const line of scene.lines.values()) reserveOrder(line.id);
  for (const circle of scene.circles.values()) reserveOrder(circle.id);
  for (const seg of scene.segments) reserveOrder(seg.id);
  for (const poly of scene.polygons) reserveOrder(poly.id);
  for (const ang of scene.angles) reserveOrder(ang.id);
  for (const tick of scene.ticks) reserveOrder(tick.id);

  const timingStyle = (id: string, durationScale: number = 1) => {
    const slot = orderIndex.get(id);
    if (slot === undefined) return undefined;
    return {
      animationDelay: `${slot * staggerMs}ms`,
      animationDuration: `${Math.round(drawDurationMs * durationScale)}ms`,
    };
  };

  const clientToWorld = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    const clampedX = Math.max(viewport.minX + 0.15, Math.min(viewport.maxX - 0.15, transformed.x));
    const clampedY = Math.max(viewport.minY + 0.15, Math.min(viewport.maxY - 0.15, -transformed.y));
    return { x: clampedX, y: clampedY };
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !onPointDrag) return;
    const world = clientToWorld(event.clientX, event.clientY);
    if (world) {
      onPointDrag(draggingId, world);
    }
  };

  const stopDragging = () => setDraggingId(null);

  const lineEntries = Array.from(scene.lines.values());
  const circleEntries = Array.from(scene.circles.values());

  return (
    <div className="proof-canvas-wrap" aria-label={label}>
      <svg
        ref={svgRef}
        className={`proof-canvas${draggingId ? ' proof-canvas--dragging' : ''}`}
        viewBox={`${viewport.minX} ${toSvgY(viewport.maxY)} ${width} ${height}`}
        role="img"
      >
        {/* Dynamic SVG stroke-reveal masks so BOTH solid and dashed strokes animate cleanly */}
        {shouldAnimate && (
          <defs>
            {lineEntries.map((entry) => {
              if (!scene.activeIds.has(entry.id)) return null;
              const [p1, p2] = clipLine(entry.line.a, entry.line.b, entry.line.c, viewport);
              const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
              const maskId = safeMaskId('mask-line', entry.id, animationKey);
              return (
                <mask
                  key={maskId}
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x={viewport.minX - width}
                  y={toSvgY(viewport.maxY) - height}
                  width={width * 3}
                  height={height * 3}
                >
                  <line
                    x1={p1.x}
                    y1={toSvgY(p1.y)}
                    x2={p2.x}
                    y2={toSvgY(p2.y)}
                    stroke="#ffffff"
                    strokeWidth={unit * 0.45}
                    strokeDasharray={`${len * 1.04} ${len * 1.04}`}
                    className="proof-draw-mask"
                    style={
                      {
                        ...timingStyle(entry.id, 1.0),
                        '--proof-len': `${len * 1.04}`,
                      } as React.CSSProperties
                    }
                  />
                </mask>
              );
            })}

            {circleEntries.map((entry) => {
              if (!scene.activeIds.has(entry.id)) return null;
              const maskId = safeMaskId('mask-circle', entry.id, animationKey);
              const cx = entry.circle.center.x;
              const cy = toSvgY(entry.circle.center.y);
              const circ = 2 * Math.PI * entry.circle.radius;
              return (
                <mask
                  key={maskId}
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x={cx - entry.circle.radius - unit}
                  y={cy - entry.circle.radius - unit}
                  width={entry.circle.radius * 2 + unit * 2}
                  height={entry.circle.radius * 2 + unit * 2}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={entry.circle.radius}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={unit * 0.5}
                    strokeDasharray={`${circ * 1.08} ${circ * 1.08}`}
                    className="proof-draw-mask"
                    style={
                      {
                        ...timingStyle(entry.id, 1.25),
                        '--proof-len': `${circ * 1.08}`,
                      } as React.CSSProperties
                    }
                    transform={`rotate(-90 ${cx} ${cy})`}
                  />
                </mask>
              );
            })}

            {scene.segments.map((seg) => {
              if (!scene.activeIds.has(seg.id)) return null;
              const maskId = safeMaskId('mask-seg', seg.id, animationKey);
              const len = Math.hypot(seg.end.x - seg.start.x, seg.end.y - seg.start.y);
              return (
                <mask
                  key={maskId}
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x={Math.min(seg.start.x, seg.end.x) - unit}
                  y={Math.min(toSvgY(seg.start.y), toSvgY(seg.end.y)) - unit}
                  width={Math.abs(seg.end.x - seg.start.x) + unit * 2}
                  height={Math.abs(toSvgY(seg.end.y) - toSvgY(seg.start.y)) + unit * 2}
                >
                  <line
                    x1={seg.start.x}
                    y1={toSvgY(seg.start.y)}
                    x2={seg.end.x}
                    y2={toSvgY(seg.end.y)}
                    stroke="#ffffff"
                    strokeWidth={unit * 0.45}
                    strokeLinecap="round"
                    strokeDasharray={`${len * 1.08} ${len * 1.08}`}
                    className="proof-draw-mask"
                    style={
                      {
                        ...timingStyle(seg.id, 0.9),
                        '--proof-len': `${len * 1.08}`,
                      } as React.CSSProperties
                    }
                  />
                </mask>
              );
            })}
          </defs>
        )}

        <g
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerLeave={stopDragging}
          onPointerCancel={stopDragging}
        >
          {/* Invisible hit-surface so pointer events continue smoothly while dragging */}
          <rect
            x={viewport.minX}
            y={toSvgY(viewport.maxY)}
            width={width}
            height={height}
            fill="transparent"
          />

          {/* Shaded polygons */}
          {scene.polygons.map((poly) => {
            const isActive = scene.activeIds.has(poly.id);
            const pts = poly.vertices.map((v) => `${v.x},${toSvgY(v.y)}`).join(' ');
            const key = isActive && shouldAnimate ? `${poly.id}-${animationKey}` : poly.id;
            return (
              <polygon
                key={key}
                points={pts}
                fill={TINT_FILL[poly.tint]}
                stroke={isActive ? 'var(--svg-accent)' : TINT_STROKE[poly.tint]}
                strokeWidth={isActive ? 1.8 : 0.8}
                vectorEffect="non-scaling-stroke"
                className={isActive && shouldAnimate ? 'proof-poly-reveal' : undefined}
                style={isActive && shouldAnimate ? timingStyle(poly.id, 0.95) : undefined}
              />
            );
          })}

          {/* Angle arcs & right-angle squares */}
          {scene.angles.map((angle) => {
            const isActive = scene.activeIds.has(angle.id);
            const key = isActive && shouldAnimate ? `${angle.id}-${animationKey}` : angle.id;
            return (
              <path
                key={key}
                d={buildAnglePath(angle)}
                pathLength={1}
                fill="none"
                stroke={isActive ? 'var(--svg-accent)' : TINT_STROKE[angle.tint]}
                strokeWidth={isActive ? 2.6 : 1.9}
                vectorEffect="non-scaling-stroke"
                className={isActive && shouldAnimate ? 'proof-stroke-draw' : undefined}
                style={isActive && shouldAnimate ? timingStyle(angle.id, 0.8) : undefined}
              />
            );
          })}

          {/* Infinite lines */}
          {lineEntries.map((entry) => {
            const [p1, p2] = clipLine(entry.line.a, entry.line.b, entry.line.c, viewport);
            const isActive = scene.activeIds.has(entry.id);
            const sp = strokeProps(entry.style, isActive);
            const maskUrl =
              isActive && shouldAnimate
                ? `url(#${safeMaskId('mask-line', entry.id, animationKey)})`
                : undefined;
            return (
              <line
                key={entry.id}
                x1={p1.x}
                y1={toSvgY(p1.y)}
                x2={p2.x}
                y2={toSvgY(p2.y)}
                stroke={sp.stroke}
                strokeWidth={sp.strokeWidth}
                strokeDasharray={sp.strokeDasharray}
                vectorEffect="non-scaling-stroke"
                mask={maskUrl}
              />
            );
          })}

          {/* Construction circles */}
          {circleEntries.map((entry) => {
            const isActive = scene.activeIds.has(entry.id);
            const sp = strokeProps(entry.style, isActive);
            const maskUrl =
              isActive && shouldAnimate
                ? `url(#${safeMaskId('mask-circle', entry.id, animationKey)})`
                : undefined;
            return (
              <circle
                key={entry.id}
                cx={entry.circle.center.x}
                cy={toSvgY(entry.circle.center.y)}
                r={entry.circle.radius}
                fill="none"
                stroke={sp.stroke}
                strokeWidth={sp.strokeWidth}
                strokeDasharray={sp.strokeDasharray}
                vectorEffect="non-scaling-stroke"
                mask={maskUrl}
              />
            );
          })}

          {/* Finite segments */}
          {scene.segments.map((seg) => {
            const isActive = scene.activeIds.has(seg.id);
            const sp = strokeProps(seg.style, isActive);
            const maskUrl =
              isActive && shouldAnimate
                ? `url(#${safeMaskId('mask-seg', seg.id, animationKey)})`
                : undefined;
            return (
              <line
                key={seg.id}
                x1={seg.start.x}
                y1={toSvgY(seg.start.y)}
                x2={seg.end.x}
                y2={toSvgY(seg.end.y)}
                stroke={sp.stroke}
                strokeWidth={sp.strokeWidth}
                strokeDasharray={sp.strokeDasharray}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                mask={maskUrl}
              />
            );
          })}

          {/* Segment equality tick marks */}
          {scene.ticks.map((tick) => {
            const isActive = scene.activeIds.has(tick.id);
            const dx = tick.end.x - tick.start.x;
            const dy = tick.end.y - tick.start.y;
            const len = Math.hypot(dx, dy) || 1;
            const tx = dx / len;
            const ty = dy / len;
            const nx = -ty;
            const ny = tx;
            const midX = (tick.start.x + tick.end.x) / 2;
            const midY = (tick.start.y + tick.end.y) / 2;
            const spacing = unit * 0.085;
            const halfLen = unit * 0.14;
            const indices =
              tick.ticks === 1 ? [0] : tick.ticks === 2 ? [-0.5, 0.5] : [-1, 0, 1];
            const key = isActive && shouldAnimate ? `${tick.id}-${animationKey}` : tick.id;

            return (
              <g
                key={key}
                className={isActive && shouldAnimate ? 'proof-point-pop' : undefined}
                style={isActive && shouldAnimate ? timingStyle(tick.id, 0.55) : undefined}
              >
                {indices.map((offset) => {
                  const bx = midX + tx * offset * spacing;
                  const by = midY + ty * offset * spacing;
                  return (
                    <line
                      key={offset}
                      x1={bx - nx * halfLen}
                      y1={toSvgY(by - ny * halfLen)}
                      x2={bx + nx * halfLen}
                      y2={toSvgY(by + ny * halfLen)}
                      stroke="var(--svg-crimson)"
                      strokeWidth={1.8}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Points and draggable handles */}
          {Array.from(scene.points.values()).map((pt) => {
            const isActive = scene.activeIds.has(pt.id);
            const isDraggable = Boolean(onPointDrag && draggablePointIds?.has(pt.id));
            const key = isActive && shouldAnimate ? `${pt.id}-${animationKey}` : pt.id;

            return (
              <g
                key={key}
                className={`${isActive && shouldAnimate ? 'proof-point-pop ' : ''}${isDraggable ? 'draggable-point' : ''}`}
                style={isActive && shouldAnimate ? timingStyle(pt.id, 0.55) : undefined}
                onPointerDown={
                  isDraggable
                    ? (event) => {
                        event.preventDefault();
                        event.currentTarget.setPointerCapture?.(event.pointerId);
                        setDraggingId(pt.id);
                      }
                    : undefined
                }
              >
                {isDraggable && (
                  <circle
                    cx={pt.position.x}
                    cy={toSvgY(pt.position.y)}
                    r={unit * 0.22}
                    fill="var(--tint-gold-fill)"
                    stroke="var(--svg-accent)"
                    strokeWidth={1.2}
                    strokeDasharray="2 2"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                <circle
                  cx={pt.position.x}
                  cy={toSvgY(pt.position.y)}
                  r={isActive || isDraggable ? unit * 0.11 : unit * 0.08}
                  fill={isDraggable || isActive ? 'var(--svg-accent)' : 'var(--svg-primary)'}
                  stroke="var(--svg-point-ring)"
                  strokeWidth={unit * 0.025}
                />
                {pt.label && (
                  <text
                    x={pt.position.x + unit * 0.15}
                    y={toSvgY(pt.position.y) - unit * 0.13}
                    fontSize={unit * 0.34}
                    fontFamily="Georgia, serif"
                    fontWeight="700"
                    fill={isDraggable || isActive ? 'var(--svg-accent-text)' : 'var(--svg-primary)'}
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
