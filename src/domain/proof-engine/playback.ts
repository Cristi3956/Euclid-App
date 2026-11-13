import { fail, ok, type ValidationResult } from '../validation';

/** Minimum allowed playback speed multiplier. */
export const MIN_PLAYBACK_SPEED = 0.25;

/** Maximum allowed playback speed multiplier. */
export const MAX_PLAYBACK_SPEED = 4;

/** Immutable state snapshot controlling step-by-step proof playback. */
export interface PlaybackState {
  /** Zero-based index of the currently displayed proof step. */
  readonly stepIndex: number;
  /** Total number of steps in the active proof script. */
  readonly totalSteps: number;
  /** Whether automatic step advancement is currently running. */
  readonly isPlaying: boolean;
  /** Playback speed multiplier within `[0.25, 4]`. */
  readonly speed: number;
}

/**
 * Creates a validated initial {@link PlaybackState} paused at step `0`
 * (or `-1` if `totalSteps === 0`).
 *
 * @param totalSteps - Non-negative integer count of proof steps.
 * @param speed - Initial speed multiplier (defaults to `1`).
 * @returns Initial playback state or validation failure.
 */
export function createPlaybackState(
  totalSteps: number,
  speed: number = 1,
): ValidationResult<PlaybackState> {
  if (!Number.isInteger(totalSteps) || totalSteps < 0) {
    return fail('INVALID_STEP_COUNT', 'Total steps must be a non-negative integer.');
  }
  if (!Number.isFinite(speed) || speed < MIN_PLAYBACK_SPEED || speed > MAX_PLAYBACK_SPEED) {
    return fail(
      'INVALID_SPEED',
      `Playback speed must be between ${String(MIN_PLAYBACK_SPEED)} and ${String(MAX_PLAYBACK_SPEED)}.`,
    );
  }
  return ok(
    Object.freeze({
      stepIndex: totalSteps === 0 ? -1 : 0,
      totalSteps,
      isPlaying: false,
      speed,
    }),
  );
}

/** Clamps a candidate step index safely into `[-1, totalSteps - 1]` (or `[0, totalSteps - 1]` when non-empty). */
export function clampStepIndex(index: number, totalSteps: number): number {
  if (totalSteps <= 0) return -1;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(totalSteps - 1, Math.trunc(index)));
}

/** Advances playback by one step, pausing automatically on the final step. */
export function stepForward(state: PlaybackState): PlaybackState {
  if (state.totalSteps === 0) return state;
  const nextIndex = Math.min(state.totalSteps - 1, state.stepIndex + 1);
  return Object.freeze({
    ...state,
    stepIndex: nextIndex,
    isPlaying: nextIndex < state.totalSteps - 1 ? state.isPlaying : false,
  });
}

/** Moves playback backward by one step and pauses auto-play. */
export function stepBackward(state: PlaybackState): PlaybackState {
  if (state.totalSteps === 0) return state;
  return Object.freeze({
    ...state,
    stepIndex: Math.max(0, state.stepIndex - 1),
    isPlaying: false,
  });
}

/** Jumps directly to a validated/clamped step index. */
export function jumpToStep(state: PlaybackState, targetIndex: number): PlaybackState {
  return Object.freeze({
    ...state,
    stepIndex: clampStepIndex(targetIndex, state.totalSteps),
  });
}

/** Resets playback to the first step and stops auto-play. */
export function resetPlayback(state: PlaybackState): PlaybackState {
  return Object.freeze({
    ...state,
    stepIndex: state.totalSteps === 0 ? -1 : 0,
    isPlaying: false,
  });
}

/**
 * Toggles automatic playback. If paused on the final step, restarts from step `0`.
 */
export function togglePlaying(state: PlaybackState): PlaybackState {
  if (state.totalSteps <= 1) {
    return Object.freeze({ ...state, isPlaying: false });
  }
  if (!state.isPlaying && state.stepIndex >= state.totalSteps - 1) {
    return Object.freeze({ ...state, stepIndex: 0, isPlaying: true });
  }
  return Object.freeze({ ...state, isPlaying: !state.isPlaying });
}

/** Updates playback speed after strict range validation. */
export function setPlaybackSpeed(
  state: PlaybackState,
  rawSpeed: unknown,
): ValidationResult<PlaybackState> {
  if (
    typeof rawSpeed !== 'number' ||
    !Number.isFinite(rawSpeed) ||
    rawSpeed < MIN_PLAYBACK_SPEED ||
    rawSpeed > MAX_PLAYBACK_SPEED
  ) {
    return fail(
      'INVALID_SPEED',
      `Playback speed must be a finite number between ${String(MIN_PLAYBACK_SPEED)} and ${String(MAX_PLAYBACK_SPEED)}.`,
    );
  }
  return ok(Object.freeze({ ...state, speed: rawSpeed }));
}

/** Computes the timer delay in milliseconds for a given playback speed. */
export function getStepIntervalMs(speed: number, baseMs: number = 1400): number {
  const safeSpeed = Math.max(MIN_PLAYBACK_SPEED, Math.min(MAX_PLAYBACK_SPEED, speed));
  return Math.round(baseMs / safeSpeed);
}
