import type { EuclidElement } from '../../data';
import type { DependencyGraph } from '../../domain';

interface LocalDependencySvgProps {
  /** Currently selected entry shown at the center row. */
  readonly element: EuclidElement;
  /** Full validated dependency graph. */
  readonly graph: DependencyGraph;
  /** Navigation callback invoked when a connected node is clicked. */
  readonly onSelect: (id: string) => void;
}

interface PositionedNode {
  readonly element: EuclidElement;
  readonly x: number;
  readonly y: number;
}

/**
 * Computes evenly spaced horizontal node positions inside a fixed SVG viewBox.
 */
function layoutRow(
  ids: readonly string[],
  graph: DependencyGraph,
  y: number,
  width: number,
): PositionedNode[] {
  if (ids.length === 0) return [];
  const gap = width / (ids.length + 1);
  return ids.map((id, index) => ({
    element: graph.nodesById.get(id)!,
    x: gap * (index + 1),
    y,
  }));
}

/** Returns the accent stroke/fill color corresponding to an entry's kind. */
function kindColor(kind: EuclidElement['kind']): string {
  switch (kind) {
    case 'definition':
      return '#1b365d';
    case 'postulate':
      return '#9b6b2f';
    case 'common-notion':
      return '#2d6a5a';
    case 'proposition':
      return '#6d2f3b';
  }
}

/**
 * Interactive SVG diagram displaying direct prerequisites above the selected node
 * and direct dependents below it. Every connected node can be clicked to navigate.
 */
export function LocalDependencySvg({ element, graph, onSelect }: LocalDependencySvgProps) {
  const prereqIds = graph.prerequisites.get(element.id) ?? [];
  const dependentIds = graph.dependents.get(element.id) ?? [];

  const maxRow = Math.max(1, prereqIds.length, dependentIds.length);
  const width = Math.max(540, maxRow * 108);
  const height = 230;
  const centerX = width / 2;
  const centerY = 115;

  const prereqNodes = layoutRow(prereqIds, graph, 36, width);
  const depNodes = layoutRow(dependentIds, graph, 194, width);

  const boxWidth = 92;
  const boxHeight = 32;

  return (
    <div className="dep-svg-wrap" aria-label={`Dependency diagram for ${element.code}`}>
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        className="dep-svg"
        role="img"
      >
        <defs>
          <marker
            id="arrow-blue"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#2c4f7c" />
          </marker>
          <marker
            id="arrow-brass"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#9b6b2f" />
          </marker>
        </defs>

        {/* Row labels */}
        <text x="12" y="20" className="dep-svg__tier-label">
          Prerequisites ({prereqNodes.length})
        </text>
        <text x="12" y="220" className="dep-svg__tier-label">
          Direct Dependents ({depNodes.length})
        </text>

        {/* Incoming edges from prerequisites */}
        {prereqNodes.map((node) => (
          <line
            key={`in-${node.element.id}`}
            x1={node.x}
            y1={node.y + boxHeight / 2}
            x2={centerX}
            y2={centerY - 22}
            stroke="#2c4f7c"
            strokeWidth="1.4"
            markerEnd="url(#arrow-blue)"
          />
        ))}

        {/* Outgoing edges to dependents */}
        {depNodes.map((node) => (
          <line
            key={`out-${node.element.id}`}
            x1={centerX}
            y1={centerY + 22}
            x2={node.x}
            y2={node.y - boxHeight / 2}
            stroke="#9b6b2f"
            strokeWidth="1.4"
            markerEnd="url(#arrow-brass)"
          />
        ))}

        {/* Prerequisite nodes */}
        {prereqNodes.map((node) => (
          <g
            key={node.element.id}
            className="dep-svg__node"
            onClick={() => onSelect(node.element.id)}
            role="button"
            tabIndex={0}
            aria-label={`Open ${node.element.code}: ${node.element.title}`}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(node.element.id);
              }
            }}
          >
            <rect
              x={node.x - boxWidth / 2}
              y={node.y - boxHeight / 2}
              width={boxWidth}
              height={boxHeight}
              rx="3"
              fill="var(--parchment-light)"
              stroke={kindColor(node.element.kind)}
              strokeWidth="1.5"
            />
            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              className="dep-svg__node-text"
              fill="var(--blueprint-ink)"
            >
              {node.element.code}
            </text>
          </g>
        ))}

        {/* Center active node */}
        <g>
          <rect
            x={centerX - 66}
            y={centerY - 20}
            width={132}
            height={40}
            rx="4"
            fill={kindColor(element.kind)}
            stroke="var(--parchment-light)"
            strokeWidth="2"
          />
          <text
            x={centerX}
            y={centerY + 5}
            textAnchor="middle"
            className="dep-svg__center-text"
          >
            {element.code}
          </text>
        </g>

        {/* Dependent nodes */}
        {depNodes.map((node) => (
          <g
            key={node.element.id}
            className="dep-svg__node"
            onClick={() => onSelect(node.element.id)}
            role="button"
            tabIndex={0}
            aria-label={`Open ${node.element.code}: ${node.element.title}`}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(node.element.id);
              }
            }}
          >
            <rect
              x={node.x - boxWidth / 2}
              y={node.y - boxHeight / 2}
              width={boxWidth}
              height={boxHeight}
              rx="3"
              fill="var(--parchment-light)"
              stroke={kindColor(node.element.kind)}
              strokeWidth="1.5"
            />
            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              className="dep-svg__node-text"
              fill="var(--blueprint-ink)"
            >
              {node.element.code}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
