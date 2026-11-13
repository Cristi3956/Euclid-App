import type { Circle2D, Line2D, Point2D } from '@euclid/math-core';
import type { AccentTint, StrokeStyle } from '../../data';

export type {
  AccentTint,
  IntersectionPick,
  ProofScript,
  ProofStep,
  ProofStepAction,
  ProofVerification,
  ProofViewport,
  StrokeStyle,
} from '../../data';

/** Resolved drawable point stored in {@link SceneState}. */
export interface ScenePoint {
  readonly id: string;
  readonly label: string;
  readonly position: Point2D;
}

/** Resolved drawable segment stored in {@link SceneState}. */
export interface SceneSegment {
  readonly id: string;
  readonly start: Point2D;
  readonly end: Point2D;
  readonly style: StrokeStyle;
}

/** Resolved drawable infinite line stored in {@link SceneState}. */
export interface SceneLine {
  readonly id: string;
  readonly line: Line2D;
  readonly style: StrokeStyle;
}

/** Resolved drawable circle stored in {@link SceneState}. */
export interface SceneCircle {
  readonly id: string;
  readonly circle: Circle2D;
  readonly style: StrokeStyle;
}

/** Resolved drawable shaded polygon stored in {@link SceneState}. */
export interface ScenePolygon {
  readonly id: string;
  readonly vertices: readonly Point2D[];
  readonly tint: AccentTint;
}

/** Resolved drawable angle mark stored in {@link SceneState}. */
export interface SceneAngleMark {
  readonly id: string;
  readonly a: Point2D;
  readonly vertex: Point2D;
  readonly b: Point2D;
  readonly tint: AccentTint;
  readonly right: boolean;
  readonly radius: number;
}

/** Resolved drawable equality tick annotation stored in {@link SceneState}. */
export interface SceneTick {
  readonly id: string;
  readonly start: Point2D;
  readonly end: Point2D;
  readonly ticks: 1 | 2 | 3;
}

/** Immutable geometric state produced after executing proof steps `0..stepIndex`. */
export interface SceneState {
  /** Zero-based index of the last executed step (`-1` when empty). */
  readonly stepIndex: number;
  /** Lookup map of constructed points by ID. */
  readonly points: ReadonlyMap<string, ScenePoint>;
  /** Ordered list of constructed segments. */
  readonly segments: readonly SceneSegment[];
  /** Lookup map of named infinite lines by ID. */
  readonly lines: ReadonlyMap<string, SceneLine>;
  /** Lookup map of named circles by ID. */
  readonly circles: ReadonlyMap<string, SceneCircle>;
  /** Ordered list of shaded polygons. */
  readonly polygons: readonly ScenePolygon[];
  /** Ordered list of angle marks. */
  readonly angles: readonly SceneAngleMark[];
  /** Ordered list of segment equality tick marks. */
  readonly ticks: readonly SceneTick[];
  /** Primitive IDs created or updated during the current step (for brass highlight). */
  readonly activeIds: ReadonlySet<string>;
}
