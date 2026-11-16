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
  computeInitialTransform,
  DEFAULT_GRAPH_ZOOM,
  GRAPH_COL_GAP,
  GRAPH_NODE_BASE_HEIGHT,
  GRAPH_NODE_WIDTH,
  GRAPH_PADDING,
  GRAPH_ROW_GAP,
  GRAPH_TITLE_LINE_HEIGHT,
  GRAPH_TITLE_MAX_CHARS,
  MAX_GRAPH_ZOOM,
  MIN_GRAPH_ZOOM,
  wrapTitleLines,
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
  buildLineageSubgraph,
  computeDisabledImpact,
  filterElements,
  findShortestDependencyPath,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
} from './dag';
export type { DependencyGraph, DisabledImpactReport, GraphLayer } from './dag';
export {
  addSandboxCircle,
  addSandboxLine,
  addSandboxMidpoint,
  addSandboxPoint,
  addSandboxSegment,
  createEmptySandbox,
  createI1SandboxPreset,
  formatSandboxLabel,
  intersectSandboxCurves,
  measureSandboxAngle,
  measureSandboxDistance,
} from './sandbox';
export type {
  SandboxCircle,
  SandboxCurveRef,
  SandboxLine,
  SandboxMeasurement,
  SandboxPoint,
  SandboxSegment,
  SandboxState,
  SandboxTool,
} from './sandbox';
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
