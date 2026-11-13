import { useEffect, useMemo, useState } from 'react';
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
  type DependencyGraph,
  type ProofScript,
} from '../../domain';
import { ProofCanvas } from './ProofCanvas';

interface ProofPlayerProps {
  /** Executable proof script for the selected proposition. */
  readonly script: ProofScript;
  /** Validated dependency DAG used to label cited references. */
  readonly graph: DependencyGraph;
  /** Callback allowing users to jump straight to any cited definition, postulate, or proposition. */
  readonly onSelectElement: (id: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

/**
 * Interactive algorithmic proof player pairing the animated SVG compass-and-straightedge
 * construction canvas with a clickable pseudocode stepper and playback toolbar.
 */
export function ProofPlayer({ script, graph, onSelectElement }: ProofPlayerProps) {
  const [playback, setPlayback] = useState(() => {
    const init = createPlaybackState(script.steps.length, 1);
    return init.ok
      ? init.value
      : { stepIndex: 0, totalSteps: script.steps.length, isPlaying: false, speed: 1 };
  });

  // Reset playback cleanly whenever the user switches to a different proposition.
  useEffect(() => {
    const next = createPlaybackState(script.steps.length, 1);
    if (next.ok) {
      setPlayback(next.value);
    }
  }, [script]);

  // Automatic step advancement timer while playing.
  useEffect(() => {
    if (!playback.isPlaying) return undefined;
    const delay = getStepIntervalMs(playback.speed, 1350);
    const timer = window.setInterval(() => {
      setPlayback((prev) => stepForward(prev));
    }, delay);
    return () => window.clearInterval(timer);
  }, [playback.isPlaying, playback.speed]);

  const sceneResult = useMemo(
    () => executeProofUpTo(script, playback.stepIndex),
    [script, playback.stepIndex],
  );

  const activeStep = script.steps[playback.stepIndex] ?? script.steps[0];

  return (
    <section className="proof-player" aria-label="Interactive proof player">
      <div className="proof-meta-grid">
        <div className="proof-meta-box">
          <span className="proof-meta-box__label">Given</span>
          <span className="proof-meta-box__text">{script.given}</span>
        </div>
        <div className="proof-meta-box">
          <span className="proof-meta-box__label">
            {script.goalType === 'construction' ? 'To Construct' : 'To Prove'}
          </span>
          <span className="proof-meta-box__text">{script.toProve}</span>
        </div>
      </div>

      <div className="proof-player__grid">
        <div className="proof-player__canvas-col">
          {sceneResult.ok ? (
            <ProofCanvas
              scene={sceneResult.value}
              viewport={script.viewport}
              label={`Step ${String(playback.stepIndex + 1)} of ${String(script.steps.length)}`}
            />
          ) : (
            <div className="master-column__error" role="alert">
              {sceneResult.message}
            </div>
          )}

          {/* Playback controls bar */}
          <div className="playback-bar" role="group" aria-label="Proof animation controls">
            <button
              type="button"
              className="playback-btn"
              onClick={() => setPlayback((prev) => resetPlayback(prev))}
              title="Reset to step 1"
              aria-label="Reset proof"
            >
              |◀
            </button>
            <button
              type="button"
              className="playback-btn"
              onClick={() => setPlayback((prev) => stepBackward(prev))}
              disabled={playback.stepIndex <= 0}
              title="Previous step"
              aria-label="Previous step"
            >
              ◀
            </button>
            <button
              type="button"
              className="playback-btn playback-btn--primary"
              onClick={() => setPlayback((prev) => togglePlaying(prev))}
              aria-label={playback.isPlaying ? 'Pause proof animation' : 'Play proof animation'}
            >
              {playback.isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="playback-btn"
              onClick={() => setPlayback((prev) => stepForward(prev))}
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

        {/* Algorithmic pseudocode stepper */}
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
                  onClick={() =>
                    setPlayback((prev) => ({
                      ...jumpToStep(prev, index),
                      isPlaying: false,
                    }))
                  }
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

      {activeStep && (
        <div className="proof-summary-box">
          <div className="proof-summary-box__header">
            <span>Classical Proof Summary</span>
            <span className="qed-seal">{script.qed}</span>
          </div>
          <p className="detail-body-text">{script.summaryProof}</p>
        </div>
      )}
    </section>
  );
}
