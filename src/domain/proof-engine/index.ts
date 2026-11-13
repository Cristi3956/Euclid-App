/**
 * Public entry point for the Proof Engine module.
 * @packageDocumentation
 */
export {
  createEmptyScene,
  evaluateAllSteps,
  executeProofStep,
  executeProofUpTo,
} from './interpreter';
export {
  clampStepIndex,
  createPlaybackState,
  getStepIntervalMs,
  jumpToStep,
  MAX_PLAYBACK_SPEED,
  MIN_PLAYBACK_SPEED,
  resetPlayback,
  setPlaybackSpeed,
  stepBackward,
  stepForward,
  togglePlaying,
} from './playback';
export type { PlaybackState } from './playback';
export type {
  AccentTint,
  IntersectionPick,
  ProofScript,
  ProofStep,
  ProofStepAction,
  ProofVerification,
  ProofViewport,
  SceneAngleMark,
  SceneCircle,
  SceneLine,
  ScenePoint,
  ScenePolygon,
  SceneSegment,
  SceneState,
  SceneTick,
  StrokeStyle,
} from './types';
export { evaluateVerification, verifyScene } from './verifier';
export type { VerificationOutcome, VerificationStatus } from './verifier';
