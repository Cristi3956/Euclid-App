import { useRef, useState } from 'react';
import {
  addSandboxCircle,
  addSandboxLine,
  addSandboxMidpoint,
  addSandboxPoint,
  addSandboxSegment,
  createEmptySandbox,
  createI1SandboxPreset,
  intersectSandboxCurves,
  measureSandboxAngle,
  measureSandboxDistance,
  type SandboxCurveRef,
  type SandboxState,
  type SandboxTool,
} from '../../domain';

interface SandboxWorkspaceProps {
  /** Closes the sandbox and returns to the active detail pane. */
  readonly onClose: () => void;
}

const TOOL_OPTIONS: readonly { readonly id: SandboxTool; readonly label: string; readonly hint: string }[] = [
  { id: 'point', label: 'Point', hint: 'Click anywhere on the drafting sheet to stamp a new point.' },
  { id: 'segment', label: 'Segment', hint: 'Post. 1: Click two existing points to join them.' },
  { id: 'line', label: 'Line', hint: 'Post. 2: Click two existing points to draw an infinite line.' },
  { id: 'circle', label: 'Circle', hint: 'Post. 3: Click a center point, then a boundary point.' },
  { id: 'intersect', label: 'Intersect', hint: 'Click two lines or circles to stamp their intersection point(s).' },
  { id: 'midpoint', label: 'Midpoint', hint: 'Click two points to construct their exact midpoint.' },
  { id: 'measure', label: 'Measure', hint: 'Click 2 points for distance, or 3 points (arm-vertex-arm) for angle.' },
];

const VIEWPORT = { minX: -6, maxX: 6, minY: -4.2, maxY: 4.2 };

/** Computes endpoints of an infinite line clipped cleanly past the sandbox viewport. */
function clipSandboxLine(a: number, b: number, c: number) {
  const span = 24;
  const px = -c * a;
  const py = -c * b;
  const tx = -b;
  const ty = a;
  return {
    x1: px - tx * span,
    y1: -(py - ty * span),
    x2: px + tx * span,
    y2: -(py + ty * span),
  };
}

/**
 * Free-form Compass & Straightedge Sandbox powered entirely by `@euclid/math-core`
 * through the Domain sandbox engine, with undo history, snapping, and live measurements.
 */
export function SandboxWorkspace({ onClose }: SandboxWorkspaceProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [state, setState] = useState<SandboxState>(() => createI1SandboxPreset());
  const [history, setHistory] = useState<readonly SandboxState[]>([]);
  const [tool, setTool] = useState<SandboxTool>('segment');
  const [selectedPointIds, setSelectedPointIds] = useState<readonly string[]>([]);
  const [selectedCurves, setSelectedCurves] = useState<readonly SandboxCurveRef[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Starter Prop. I.1 loaded. Pick a tool above to construct freely.',
  );
  const [isError, setIsError] = useState(false);

  const commitState = (next: SandboxState, message: string) => {
    setHistory((prev) => [...prev, state]);
    setState(next);
    setStatusMessage(message);
    setIsError(false);
  };

  const reportError = (message: string) => {
    setStatusMessage(message);
    setIsError(true);
  };

  const switchTool = (nextTool: SandboxTool) => {
    setTool(nextTool);
    setSelectedPointIds([]);
    setSelectedCurves([]);
    setIsError(false);
    const meta = TOOL_OPTIONS.find((t) => t.id === nextTool);
    if (meta) setStatusMessage(meta.hint);
  };

  const clientToWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const res = pt.matrixTransform(ctm.inverse());
    return {
      x: Math.round(Math.max(VIEWPORT.minX + 0.2, Math.min(VIEWPORT.maxX - 0.2, res.x)) * 20) / 20,
      y: Math.round(Math.max(VIEWPORT.minY + 0.2, Math.min(VIEWPORT.maxY - 0.2, -res.y)) * 20) / 20,
    };
  };

  const handleCanvasClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (tool !== 'point') return;
    const target = event.target as Element;
    if (target.closest('[data-sb-point="true"]')) return;
    const world = clientToWorld(event.clientX, event.clientY);
    if (!world) return;
    const res = addSandboxPoint(state, world.x, world.y);
    if (res.ok) {
      const added = res.value.points[res.value.points.length - 1]!;
      commitState(res.value, `Placed point ${added.label} at (${world.x.toFixed(2)}, ${world.y.toFixed(2)}).`);
    } else {
      reportError(res.message);
    }
  };

  const handlePointClick = (pointId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (tool === 'point' || tool === 'intersect') return;

    const nextSelection = [...selectedPointIds, pointId];

    if (tool === 'segment' && nextSelection.length === 2) {
      const res = addSandboxSegment(state, nextSelection[0]!, nextSelection[1]!);
      if (res.ok) commitState(res.value, 'Drew straight segment (Postulate 1).');
      else reportError(res.message);
      setSelectedPointIds([]);
      return;
    }

    if (tool === 'line' && nextSelection.length === 2) {
      const res = addSandboxLine(state, nextSelection[0]!, nextSelection[1]!);
      if (res.ok) commitState(res.value, 'Drew infinite straight line (Postulate 2).');
      else reportError(res.message);
      setSelectedPointIds([]);
      return;
    }

    if (tool === 'circle' && nextSelection.length === 2) {
      const res = addSandboxCircle(state, nextSelection[0]!, nextSelection[1]!);
      if (res.ok) commitState(res.value, 'Drew circle (Postulate 3).');
      else reportError(res.message);
      setSelectedPointIds([]);
      return;
    }

    if (tool === 'midpoint' && nextSelection.length === 2) {
      const res = addSandboxMidpoint(state, nextSelection[0]!, nextSelection[1]!);
      if (res.ok) {
        const added = res.value.points[res.value.points.length - 1]!;
        commitState(res.value, `Constructed midpoint ${added.label}.`);
      } else {
        reportError(res.message);
      }
      setSelectedPointIds([]);
      return;
    }

    if (tool === 'measure') {
      if (nextSelection.length === 2) {
        const distRes = measureSandboxDistance(state, nextSelection[0]!, nextSelection[1]!);
        if (distRes.ok) {
          setState(distRes.value);
          setStatusMessage(
            `Distance ${distRes.value.lastMeasurement!.label} = ${distRes.value.lastMeasurement!.formatted} (click a 3rd point for angle).`,
          );
          setIsError(false);
        } else {
          reportError(distRes.message);
        }
        setSelectedPointIds(nextSelection);
        return;
      }
      if (nextSelection.length === 3) {
        const angRes = measureSandboxAngle(state, nextSelection[0]!, nextSelection[1]!, nextSelection[2]!);
        if (angRes.ok) {
          setState(angRes.value);
          setStatusMessage(
            `Angle ${angRes.value.lastMeasurement!.label} = ${angRes.value.lastMeasurement!.formatted}.`,
          );
          setIsError(false);
        } else {
          reportError(angRes.message);
        }
        setSelectedPointIds([]);
        return;
      }
    }

    setSelectedPointIds(nextSelection);
    setStatusMessage(`Selected ${nextSelection.length} point${nextSelection.length > 1 ? 's' : ''} — pick next point.`);
    setIsError(false);
  };

  const handleCurveClick = (ref: SandboxCurveRef, event: React.MouseEvent) => {
    event.stopPropagation();
    if (tool !== 'intersect') return;
    const next = [...selectedCurves, ref];
    if (next.length < 2) {
      setSelectedCurves(next);
      setStatusMessage('First curve selected — click a second line or circle to intersect.');
      setIsError(false);
      return;
    }
    const res = intersectSandboxCurves(state, next[0]!, next[1]!);
    if (res.ok) {
      const added = res.value.points.length - state.points.length;
      commitState(res.value, `Stamped ${added} intersection point${added > 1 ? 's' : ''}.`);
    } else {
      reportError(res.message);
    }
    setSelectedCurves([]);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelectedPointIds([]);
    setSelectedCurves([]);
    setStatusMessage('Reverted last construction step.');
    setIsError(false);
  };

  const clearBoard = () => {
    commitState(createEmptySandbox(), 'Cleared drafting sheet. Start by placing points.');
    setSelectedPointIds([]);
    setSelectedCurves([]);
  };

  const loadStarter = () => {
    commitState(createI1SandboxPreset(), 'Loaded Prop. I.1 equilateral triangle starter.');
    setSelectedPointIds([]);
    setSelectedCurves([]);
  };

  const pointById = new Map(state.points.map((p) => [p.id, p]));
  const vbWidth = VIEWPORT.maxX - VIEWPORT.minX;
  const vbHeight = VIEWPORT.maxY - VIEWPORT.minY;

  return (
    <section className="sandbox" aria-label="Compass and Straightedge Sandbox">
      <div className="sandbox__toolbar">
        <div className="sandbox__tools" role="group" aria-label="Sandbox construction tools">
          {TOOL_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`graph-tool-btn${tool === item.id ? ' graph-tool-btn--active' : ''}`}
              onClick={() => switchTool(item.id)}
              title={item.hint}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="sandbox__actions">
          <button
            type="button"
            className="graph-tool-btn"
            onClick={undo}
            disabled={history.length === 0}
          >
            Undo
          </button>
          <button type="button" className="graph-tool-btn" onClick={loadStarter}>
            Load I.1
          </button>
          <button type="button" className="graph-tool-btn" onClick={clearBoard}>
            Clear
          </button>
          <button type="button" className="graph-tool-btn graph-tool-btn--primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className={`sandbox__status${isError ? ' sandbox__status--error' : ''}`} role="status">
        <span>{statusMessage}</span>
        {state.lastMeasurement && (
          <strong className="sandbox__measurement">
            {state.lastMeasurement.label} = {state.lastMeasurement.formatted}
          </strong>
        )}
      </div>

      <div className="sandbox__canvas-wrap">
        <svg
          ref={svgRef}
          className={`sandbox__svg${tool === 'point' ? ' sandbox__svg--crosshair' : ''}`}
          viewBox={`${VIEWPORT.minX} ${-VIEWPORT.maxY} ${vbWidth} ${vbHeight}`}
          onClick={handleCanvasClick}
          role="img"
          aria-label="Free-form Euclidean construction canvas"
        >
          {/* Infinite lines */}
          {state.lines.map((entry) => {
            const c = clipSandboxLine(entry.line.a, entry.line.b, entry.line.c);
            const selected = selectedCurves.some((r) => r.kind === 'line' && r.id === entry.id);
            return (
              <line
                key={entry.id}
                x1={c.x1}
                y1={c.y1}
                x2={c.x2}
                y2={c.y2}
                stroke={selected ? 'var(--svg-teal)' : 'var(--svg-dashed)'}
                strokeWidth={selected ? 3 : 1.5}
                strokeDasharray="6 4"
                vectorEffect="non-scaling-stroke"
                className={tool === 'intersect' ? 'sandbox-curve-hit' : undefined}
                onClick={(e) => handleCurveClick({ kind: 'line', id: entry.id }, e)}
              />
            );
          })}

          {/* Circles */}
          {state.circles.map((entry) => {
            const selected = selectedCurves.some((r) => r.kind === 'circle' && r.id === entry.id);
            return (
              <circle
                key={entry.id}
                cx={entry.circle.center.x}
                cy={-entry.circle.center.y}
                r={entry.circle.radius}
                fill="none"
                stroke={selected ? 'var(--svg-teal)' : 'var(--svg-construction)'}
                strokeWidth={selected ? 3 : 1.6}
                strokeDasharray="5 3"
                vectorEffect="non-scaling-stroke"
                className={tool === 'intersect' ? 'sandbox-curve-hit' : undefined}
                onClick={(e) => handleCurveClick({ kind: 'circle', id: entry.id }, e)}
              />
            );
          })}

          {/* Segments */}
          {state.segments.map((seg) => {
            const from = pointById.get(seg.fromId);
            const to = pointById.get(seg.toId);
            if (!from || !to) return null;
            return (
              <line
                key={seg.id}
                x1={from.position.x}
                y1={-from.position.y}
                x2={to.position.x}
                y2={-to.position.y}
                stroke="var(--svg-primary)"
                strokeWidth={2.4}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          {/* Points */}
          {state.points.map((pt) => {
            const isSelected = selectedPointIds.includes(pt.id);
            return (
              <g
                key={pt.id}
                data-sb-point="true"
                className="sandbox-point"
                onClick={(e) => handlePointClick(pt.id, e)}
              >
                {isSelected && (
                  <circle
                    cx={pt.position.x}
                    cy={-pt.position.y}
                    r={0.24}
                    fill="var(--tint-gold-fill)"
                    stroke="var(--svg-accent)"
                    strokeWidth={1.6}
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                <circle
                  cx={pt.position.x}
                  cy={-pt.position.y}
                  r={0.12}
                  fill={isSelected ? 'var(--svg-accent)' : 'var(--svg-primary)'}
                  stroke="var(--svg-point-ring)"
                  strokeWidth={0.03}
                />
                <text
                  x={pt.position.x + 0.16}
                  y={-pt.position.y - 0.14}
                  fontSize={0.34}
                  fontFamily="Georgia, serif"
                  fontWeight={700}
                  fill={isSelected ? 'var(--svg-accent-text)' : 'var(--svg-primary)'}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sandbox__footer">
        <span>{state.points.length} points</span>
        <span>{state.segments.length} segments</span>
        <span>{state.lines.length} lines</span>
        <span>{state.circles.length} circles</span>
        <span className="sandbox__hint">Powered by @euclid/math-core</span>
      </div>
    </section>
  );
}
