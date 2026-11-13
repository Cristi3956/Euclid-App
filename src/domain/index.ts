/**
 * Public entry point for the Business Logic (Domain) tier.
 * @packageDocumentation
 */
export { getWorkspaceOverview, summarizeCatalog } from './app-info';
export type { CatalogSummary, WorkspaceOverview } from './app-info';
export {
  buildDependencyGraph,
  filterElements,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
} from './dag';
export type { DependencyGraph, GraphLayer } from './dag';
export {
  fail,
  ok,
  validateCatalogElements,
  validateElementId,
  validateKindFilter,
  validateSearchQuery,
} from './validation';
export type {
  KindFilter,
  ValidationFailure,
  ValidationResult,
  ValidationSuccess,
} from './validation';
export {
  clampStepIndex,
  createEmptyScene,
  createPlaybackState,
  evaluateAllSteps,
  executeProofStep,
  executeProofUpTo,
  getStepIntervalMs,
  jumpToStep,
  MAX_PLAYBACK_SPEED,
  MIN_PLAYBACK_SPEED,
  resetPlayback,
  setPlaybackSpeed,
  stepBackward,
  stepForward,
  togglePlaying,
} from './proof-engine';
export type {
  AccentTint,
  IntersectionPick,
  PlaybackState,
  ProofScript,
  ProofStep,
  ProofStepAction,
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
} from './proof-engine';
