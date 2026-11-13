import type { AccentTint, ProofViewport, SceneState } from '../../domain';

interface MiniGeometryThumbProps {
  /** Resolved final geometric scene for an entry. */
  readonly scene: SceneState;
  /** World-coordinate viewing box framing the diagram. */
  readonly viewport: ProofViewport;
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

/**
 * Lightweight static SVG thumbnail preview of any Book I construction or illustration.
 * Uses CSS custom properties so it adapts cleanly between light parchment and dark blueprint themes.
 */
export function MiniGeometryThumb({ scene, viewport }: MiniGeometryThumbProps) {
  const width = viewport.maxX - viewport.minX;
  const height = viewport.maxY - viewport.minY;
  const unit = Math.max(width, height) / 10;

  return (
    <svg
      className="graph-thumb"
      viewBox={`${viewport.minX} ${-viewport.maxY} ${width} ${height}`}
      aria-hidden="true"
    >
      {scene.polygons.map((poly) => (
        <polygon
          key={poly.id}
          points={poly.vertices.map((v) => `${v.x},${-v.y}`).join(' ')}
          fill={TINT_FILL[poly.tint]}
          stroke={TINT_STROKE[poly.tint]}
          strokeWidth={0.9}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {Array.from(scene.circles.values()).map((entry) => (
        <circle
          key={entry.id}
          cx={entry.circle.center.x}
          cy={-entry.circle.center.y}
          r={entry.circle.radius}
          fill="none"
          stroke={entry.style === 'highlight' ? 'var(--svg-accent)' : 'var(--svg-construction)'}
          strokeWidth={1.1}
          strokeDasharray={entry.style === 'construction' || entry.style === 'auxiliary' ? '3 2' : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {scene.segments.map((seg) => (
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
          strokeWidth={seg.style === 'highlight' ? 1.8 : 1.3}
          strokeDasharray={seg.style === 'dashed' ? '3 2' : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {Array.from(scene.points.values()).map((pt) => (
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
}
