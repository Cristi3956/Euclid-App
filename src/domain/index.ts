/**
 * Public entry point for the Business Logic (Domain) tier.
 * @packageDocumentation
 */
export { getWorkspaceOverview, summarizeCatalog } from './app-info';
export type { CatalogSummary, WorkspaceOverview } from './app-info';
export {
  clampGraphZoom,
  computeFitTransform,
  computeFullGraphLayout,
  GRAPH_COL_GAP,
  GRAPH_NODE_HEIGHT,
  GRAPH_NODE_WIDTH,
  GRAPH_PADDING,
  GRAPH_ROW_GAP,
  MAX_GRAPH_ZOOM,
  MIN_GRAPH_ZOOM,
} from './graph-layout';
export type {
  FullGraphLayout,
  GraphEdgeLayout,
  GraphLayerBand,
  GraphNodeLayout,
  GraphTransform,
} from './graph-layout';
export {
  buildDependencyGraph,
  computeDisabledImpact,
  filterElements,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
} from './dag';
export type { DependencyGraph, DisabledImpactReport, GraphLayer } from './dag';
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
  evaluateVerification,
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
  verifyScene,
} from './proof-engine';
export type {
  AccentTint,
  IntersectionPick,
  PlaybackState,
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
  VerificationOutcome,
  VerificationStatus,
} from './proof-engine';
