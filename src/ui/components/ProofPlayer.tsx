import { useEffect, useMemo, useState } from 'react';
import type { Point2D } from '@euclid/math-core';
import {
  createPlaybackState,
  executeProofUpTo,
  getStepIntervalMs,
  jumpToStep,
  resetPlayback,
  setPlaybackSpeed,
  stepBackward,
  stepForward,
  togglePlaying,
  verifyScene,
  type DependencyGraph,
  type ProofScript,
} from '../../domain';
import { ProofCanvas } from './ProofCanvas';

interface ProofPlayerProps {
  /** Executable proof script for the selected entry. */
  readonly script: ProofScript;
  /** Validated dependency DAG used to label cited references. */
  readonly graph: DependencyGraph;
  /** Callback allowing users to jump straight to any cited definition, postulate, or proposition. */
  readonly onSelectElement: (id: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

/**
 * Interactive algorithmic proof player pairing the continuously animated, draggable
 * compass-and-straightedge canvas with a live geometric verifier and (for multi-step
 * scripts) a clickable pseudocode stepper and playback toolbar.
 */
export function ProofPlayer({ script, graph, onSelectElement }: ProofPlayerProps) {
  const isSingleStep = script.steps.length <= 1;

  const [playback, setPlayback] = useState(() => {
    const init = createPlaybackState(script.steps.length, 1);
    return init.ok
      ? init.value
      : { stepIndex: 0, totalSteps: script.steps.length, isPlaying: false, speed: 1 };
  });

  const [pointOverrides, setPointOverrides] = useState<ReadonlyMap<string, Point2D>>(
    () => new Map(),
  );
  const [animateActiveStep, setAnimateActiveStep] = useState(true);

  // Reset playback, animation replay, and dragged points when switching entries.
  useEffect(() => {
    const next = createPlaybackState(script.steps.length, 1);
    if (next.ok) {
      setPlayback(next.value);
    }
    setPointOverrides(new Map());
    setAnimateActiveStep(true);
  }, [script]);

  // Automatic step advancement timer while playing — paced to let draw animations complete.
  useEffect(() => {
    if (!playback.isPlaying || isSingleStep) return undefined;
    const delay = getStepIntervalMs(playback.speed, 1750);
    const timer = window.setInterval(() => {
      setAnimateActiveStep(true);
      setPlayback((prev) => stepForward(prev));
    }, delay);
    return () => window.clearInterval(timer);
  }, [playback.isPlaying, playback.speed, isSingleStep]);

  // Respond to global proof keyboard shortcuts (Space, ArrowLeft, ArrowRight, R).
  useEffect(() => {
    if (isSingleStep) return undefined;
    const onShortcut = (event: Event) => {
      const action = (event as CustomEvent<string>).detail;
      setAnimateActiveStep(true);
      if (action === 'toggle-play') setPlayback((prev) => togglePlaying(prev));
      else if (action === 'prev-step') setPlayback((prev) => stepBackward(prev));
      else if (action === 'next-step') setPlayback((prev) => stepForward(prev));
      else if (action === 'reset') setPlayback((prev) => resetPlayback(prev));
    };
    window.addEventListener('euclid-proof-shortcut', onShortcut);
    return () => window.removeEventListener('euclid-proof-shortcut', onShortcut);
  }, [isSingleStep]);

  const draggableSet = useMemo(
    () => new Set(script.draggablePointIds ?? []),
    [script.draggablePointIds],
  );

  const sceneResult = useMemo(
    () => executeProofUpTo(script, playback.stepIndex, pointOverrides),
    [script, playback.stepIndex, pointOverrides],
  );

  const verifications = useMemo(() => {
    if (!sceneResult.ok || !script.verifications || script.verifications.length === 0) {
      return [];
    }
    return verifyScene(sceneResult.value, script.verifications);
  }, [sceneResult, script.verifications]);

  const handlePointDrag = (pointId: string, position: Point2D) => {
    // Keep dragging instantaneous with zero stroke-draw lag.
    setAnimateActiveStep(false);
    setPointOverrides((prev) => {
      const next = new Map(prev);
      next.set(pointId, position);
      return next;
    });
  };

  const resetDraggedPoints = () => {
    setAnimateActiveStep(true);
    setPointOverrides(new Map());
  };

  const animationKey = `${script.propositionId}-s${String(playback.stepIndex)}`;

  const canvasBlock = sceneResult.ok ? (
    <ProofCanvas
      scene={sceneResult.value}
      viewport={script.viewport}
      label={`Step ${String(playback.stepIndex + 1)} of ${String(script.steps.length)}`}
      draggablePointIds={draggableSet}
      onPointDrag={draggableSet.size > 0 ? handlePointDrag : undefined}
      speed={playback.speed}
      animate={animateActiveStep}
      animationKey={animationKey}
    />
  ) : (
    <div className="degenerate-warning" role="alert">
      <strong>Construction guard triggered:</strong> {sceneResult.message}
      {pointOverrides.size > 0 && (
        <button type="button" className="playback-btn" onClick={resetDraggedPoints}>
          Restore valid points
        </button>
      )}
    </div>
  );

  return (
    <section className="proof-player" aria-label="Interactive proof player">
      <div className="proof-meta-grid">
        <div className="proof-meta-box">
          <span className="proof-meta-box__label">Given</span>
          <span className="proof-meta-box__text">{script.given}</span>
        </div>
        <div className="proof-meta-box">
          <span className="proof-meta-box__label">
            {script.goalType === 'construction'
              ? 'To Construct'
              : script.goalType === 'illustration'
                ? 'Geometric Interpretation'
                : 'To Prove'}
          </span>
          <span className="proof-meta-box__text">{script.toProve}</span>
        </div>
      </div>

      {draggableSet.size > 0 && (
        <div className="drag-hint-bar">
          <span>
            Interactive: drag highlighted point{draggableSet.size > 1 ? 's' : ''}{' '}
            <strong>{Array.from(draggableSet).join(', ')}</strong> to recompute the proof live.
          </span>
          {pointOverrides.size > 0 && (
            <button type="button" className="playback-btn" onClick={resetDraggedPoints}>
              Reset Points
            </button>
          )}
        </div>
      )}

      {isSingleStep ? (
        <div className="proof-player__single">{canvasBlock}</div>
      ) : (
        <div className="proof-player__grid">
          <div className="proof-player__canvas-col">
            {canvasBlock}

            {/* Playback controls bar (multi-step scripts only) */}
            <div className="playback-bar" role="group" aria-label="Proof animation controls">
              <button
                type="button"
                className="playback-btn"
                onClick={() => {
                  setAnimateActiveStep(true);
                  setPlayback((prev) => resetPlayback(prev));
                }}
                title="Reset to step 1"
                aria-label="Reset proof"
              >
                |◀
              </button>
              <button
                type="button"
                className="playback-btn"
                onClick={() => {
                  setAnimateActiveStep(true);
                  setPlayback((prev) => stepBackward(prev));
                }}
                disabled={playback.stepIndex <= 0}
                title="Previous step"
                aria-label="Previous step"
              >
                ◀
              </button>
              <button
                type="button"
                className="playback-btn playback-btn--primary"
                onClick={() => {
                  setAnimateActiveStep(true);
                  setPlayback((prev) => togglePlaying(prev));
                }}
                aria-label={playback.isPlaying ? 'Pause proof animation' : 'Play proof animation'}
              >
                {playback.isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                className="playback-btn"
                onClick={() => {
                  setAnimateActiveStep(true);
                  setPlayback((prev) => stepForward(prev));
                }}
                disabled={playback.stepIndex >= playback.totalSteps - 1}
                title="Next step"
                aria-label="Next step"
              >
                ▶
              </button>

              <input
                type="range"
                className="playback-scrubber"
                min={0}
                max={Math.max(0, playback.totalSteps - 1)}
                value={Math.max(0, playback.stepIndex)}
                onChange={(event) => {
                  const index = Number(event.target.value);
                  setAnimateActiveStep(true);
                  setPlayback((prev) => ({
                    ...jumpToStep(prev, index),
                    isPlaying: false,
                  }));
                }}
                aria-label="Scrub proof step"
              />

              <select
                className="playback-speed"
                value={playback.speed}
                onChange={(event) => {
                  const next = setPlaybackSpeed(playback, Number(event.target.value));
                  if (next.ok) setPlayback(next.value);
                }}
                aria-label="Playback speed"
              >
                {SPEED_OPTIONS.map((spd) => (
                  <option key={spd} value={spd}>
                    {spd}×
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Algorithmic pseudocode stepper (multi-step scripts only) */}
          <ol className="algo-stepper" aria-label="Algorithm steps">
            {script.steps.map((step, index) => {
              const isCurrent = index === playback.stepIndex;
              const isDone = index < playback.stepIndex;
              const classes = ['algo-step'];
              if (isCurrent) classes.push('algo-step--current');
              if (isDone) classes.push('algo-step--done');

              return (
                <li key={step.number} className={classes.join(' ')}>
                  <button
                    type="button"
                    className="algo-step__btn"
                    onClick={() => {
                      setAnimateActiveStep(true);
                      setPlayback((prev) => ({
                        ...jumpToStep(prev, index),
                        isPlaying: false,
                      }));
                    }}
                  >
                    <div className="algo-step__head">
                      <span className="algo-step__num">Step {step.number}</span>
                      <span className="algo-step__title">{step.title}</span>
                    </div>
                    <code className="algo-step__code">{step.pseudocode}</code>
                    <span className="algo-step__just">{step.justification}</span>
                  </button>
                  {step.citedIds.length > 0 && (
                    <div className="algo-step__cites">
                      {step.citedIds.map((citeId) => {
                        const target = graph.nodesById.get(citeId);
                        if (!target) return null;
                        return (
                          <button
                            key={citeId}
                            type="button"
                            className="cite-tag"
                            onClick={() => onSelectElement(citeId)}
                          >
                            {target.code}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Live geometric verifier panel */}
      {verifications.length > 0 && (
        <div className="verifier-panel" aria-label="Live geometric verification">
          <h4 className="verifier-panel__heading">Live Geometric Verification (@euclid/math-core)</h4>
          <div className="verifier-grid">
            {verifications.map((item) => (
              <div key={item.id} className={`verifier-row verifier-row--${item.status}`}>
                <span className="verifier-row__badge">
                  {item.status === 'pass' ? 'PASS' : item.status === 'fail' ? 'FAIL' : 'WAIT'}
                </span>
                <span className="verifier-row__label">{item.label}</span>
                <span className="verifier-row__detail">{item.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="proof-summary-box">
        <div className="proof-summary-box__header">
          <span>
            {script.goalType === 'illustration' ? 'Geometric Commentary' : 'Classical Proof Summary'}
          </span>
          <span className="qed-seal">{script.qed}</span>
        </div>
        <p className="detail-body-text">{script.summaryProof}</p>
      </div>
    </section>
  );
}
