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
}

const TINT_FILL: Readonly<Record<AccentTint, string>> = {
  gold: 'rgba(155, 107, 47, 0.16)',
  blue: 'rgba(27, 54, 93, 0.13)',
  teal: 'rgba(45, 106, 90, 0.15)',
  crimson: 'rgba(139, 38, 29, 0.14)',
};

const TINT_STROKE: Readonly<Record<AccentTint, string>> = {
  gold: '#9b6b2f',
  blue: '#1b365d',
  teal: '#2d6a5a',
  crimson: '#8b261d',
};

/** Maps mathematical coordinates (+Y up) into SVG coordinates (+Y down). */
function toSvgY(y: number): number {
  return -y;
}

/** Resolves stroke color and dash pattern for segments, lines, and circles. */
function strokeProps(style: StrokeStyle, isActive: boolean) {
  if (isActive && style !== 'dashed') {
    return {
      stroke: '#9b6b2f',
      strokeWidth: style === 'primary' || style === 'highlight' ? 2.8 : 2.1,
      strokeDasharray: style === 'construction' ? '6 3' : undefined,
    };
  }
  switch (style) {
    case 'primary':
      return { stroke: '#1b365d', strokeWidth: 2.3, strokeDasharray: undefined };
    case 'highlight':
      return { stroke: '#9b6b2f', strokeWidth: 3.1, strokeDasharray: undefined };
    case 'construction':
      return { stroke: '#2c4f7c', strokeWidth: 1.4, strokeDasharray: '6 3' };
    case 'auxiliary':
      return { stroke: '#5e4f3f', strokeWidth: 1.3, strokeDasharray: '4 3' };
    case 'dashed':
      return { stroke: '#7b6c5c', strokeWidth: 1.2, strokeDasharray: '5 4' };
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

/**
 * Interactive SVG compass-and-straightedge canvas that renders any {@link SceneState}
 * produced by the Domain proof interpreter with active-step highlights and draggable free points.
 */
export function ProofCanvas({
  scene,
  viewport,
  label,
  draggablePointIds,
  onPointDrag,
}: ProofCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const width = viewport.maxX - viewport.minX;
  const height = viewport.maxY - viewport.minY;
  const unit = Math.max(width, height) / 10;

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

  return (
    <div className="proof-canvas-wrap" aria-label={label}>
      <svg
        ref={svgRef}
        className={`proof-canvas${draggingId ? ' proof-canvas--dragging' : ''}`}
        viewBox={`${viewport.minX} ${toSvgY(viewport.maxY)} ${width} ${height}`}
        role="img"
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerLeave={stopDragging}
        onPointerCancel={stopDragging}
      >
        {/* Shaded polygons */}
        {scene.polygons.map((poly) => {
          const isActive = scene.activeIds.has(poly.id);
          const pts = poly.vertices.map((v) => `${v.x},${toSvgY(v.y)}`).join(' ');
          return (
            <polygon
              key={poly.id}
              points={pts}
              fill={TINT_FILL[poly.tint]}
              stroke={isActive ? '#9b6b2f' : TINT_STROKE[poly.tint]}
              strokeWidth={isActive ? 1.8 : 0.8}
              vectorEffect="non-scaling-stroke"
              className={isActive ? 'proof-fade-in' : undefined}
            />
          );
        })}

        {/* Angle arcs & right-angle squares */}
        {scene.angles.map((angle) => {
          const isActive = scene.activeIds.has(angle.id);
          return (
            <path
              key={angle.id}
              d={buildAnglePath(angle)}
              fill="none"
              stroke={isActive ? '#9b6b2f' : TINT_STROKE[angle.tint]}
              strokeWidth={isActive ? 2.6 : 1.9}
              vectorEffect="non-scaling-stroke"
              className={isActive ? 'proof-fade-in' : undefined}
            />
          );
        })}

        {/* Infinite lines */}
        {Array.from(scene.lines.values()).map((entry) => {
          const [p1, p2] = clipLine(entry.line.a, entry.line.b, entry.line.c, viewport);
          const isActive = scene.activeIds.has(entry.id);
          const sp = strokeProps(entry.style, isActive);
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
              className={isActive ? 'proof-fade-in' : undefined}
            />
          );
        })}

        {/* Construction circles */}
        {Array.from(scene.circles.values()).map((entry) => {
          const isActive = scene.activeIds.has(entry.id);
          const sp = strokeProps(entry.style, isActive);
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
              className={isActive ? 'proof-fade-in' : undefined}
            />
          );
        })}

        {/* Finite segments */}
        {scene.segments.map((seg) => {
          const isActive = scene.activeIds.has(seg.id);
          const sp = strokeProps(seg.style, isActive);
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
              className={isActive ? 'proof-fade-in' : undefined}
            />
          );
        })}

        {/* Segment equality tick marks */}
        {scene.ticks.map((tick) => {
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

          return (
            <g key={tick.id}>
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
                    stroke="#8b261d"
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

          return (
            <g
              key={pt.id}
              className={`${isActive ? 'proof-fade-in ' : ''}${isDraggable ? 'draggable-point' : ''}`}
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
                  fill="rgba(155, 107, 47, 0.16)"
                  stroke="#9b6b2f"
                  strokeWidth={1.2}
                  strokeDasharray="2 2"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              <circle
                cx={pt.position.x}
                cy={toSvgY(pt.position.y)}
                r={isActive || isDraggable ? unit * 0.11 : unit * 0.08}
                fill={isDraggable ? '#9b6b2f' : isActive ? '#9b6b2f' : '#1b365d'}
                stroke="#f6f1e4"
                strokeWidth={unit * 0.025}
              />
              <text
                x={pt.position.x + unit * 0.15}
                y={toSvgY(pt.position.y) - unit * 0.13}
                fontSize={unit * 0.34}
                fontFamily="Georgia, serif"
                fontWeight="700"
                fill={isDraggable ? '#7b4f18' : isActive ? '#7b4f18' : '#1b365d'}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
