/**
 * Data-tier specification types for algorithmic compass-and-straightedge proof scripts.
 * Keeping these in `src/data` preserves a strict one-way tier dependency:
 * `@euclid/math-core` -> `src/data` -> `src/domain` -> `src/ui`.
 */

/** Visual stroke role for segments, lines, and circles. */
export type StrokeStyle = 'primary' | 'auxiliary' | 'construction' | 'highlight' | 'dashed';

/** Semantic tint used for shaded polygons and angle arcs. */
export type AccentTint = 'gold' | 'blue' | 'teal' | 'crimson';

/** Cardinal disambiguation when intersecting circles or a line with a circle. */
export type IntersectionPick = 'upper' | 'lower' | 'left' | 'right';

/** Discriminated union of atomic geometric algorithm steps executed by the proof interpreter. */
export type ProofStepAction =
  | {
      readonly kind: 'define-point';
      readonly id: string;
      readonly label: string;
      readonly x: number;
      readonly y: number;
    }
  | {
      readonly kind: 'segment';
      readonly id: string;
      readonly from: string;
      readonly to: string;
      readonly style?: StrokeStyle;
    }
  | {
      readonly kind: 'line';
      readonly id: string;
      readonly p1: string;
      readonly p2: string;
      readonly style?: StrokeStyle;
    }
  | {
      readonly kind: 'circle-from-points';
      readonly id: string;
      readonly center: string;
      readonly boundary: string;
      readonly style?: StrokeStyle;
    }
  | {
      readonly kind: 'circle-radius';
      readonly id: string;
      readonly center: string;
      readonly radiusFrom: string;
      readonly radiusTo: string;
      readonly style?: StrokeStyle;
    }
  | {
      readonly kind: 'intersect-circles';
      readonly id: string;
      readonly label: string;
      readonly circleA: string;
      readonly circleB: string;
      readonly pick: IntersectionPick;
    }
  | {
      readonly kind: 'intersect-line-circle';
      readonly id: string;
      readonly label: string;
      readonly line: string;
      readonly circle: string;
      readonly pick: IntersectionPick;
    }
  | {
      readonly kind: 'intersect-lines';
      readonly id: string;
      readonly label: string;
      readonly lineA: string;
      readonly lineB: string;
    }
  | {
      readonly kind: 'point-on-segment';
      readonly id: string;
      readonly label: string;
      readonly from: string;
      readonly to: string;
      readonly t: number;
    }
  | {
      readonly kind: 'extend-segment';
      readonly id: string;
      readonly label: string;
      readonly from: string;
      readonly to: string;
      readonly distance: number;
    }
  | {
      readonly kind: 'midpoint';
      readonly id: string;
      readonly label: string;
      readonly from: string;
      readonly to: string;
    }
  | {
      readonly kind: 'perpendicular-foot';
      readonly id: string;
      readonly label: string;
      readonly point: string;
      readonly line: string;
    }
  | {
      readonly kind: 'rotate-point';
      readonly id: string;
      readonly label: string;
      readonly point: string;
      readonly center: string;
      readonly angleRad: number;
    }
  | {
      readonly kind: 'translate-point';
      readonly id: string;
      readonly label: string;
      readonly point: string;
      readonly dx: number;
      readonly dy: number;
    }
  | {
      readonly kind: 'polygon';
      readonly id: string;
      readonly vertices: readonly string[];
      readonly tint: AccentTint;
    }
  | {
      readonly kind: 'angle-mark';
      readonly id: string;
      readonly a: string;
      readonly vertex: string;
      readonly b: string;
      readonly tint: AccentTint;
      readonly right?: boolean;
      readonly radius?: number;
    }
  | {
      readonly kind: 'tick-segment';
      readonly id: string;
      readonly from: string;
      readonly to: string;
      readonly ticks: 1 | 2 | 3;
    }
  | {
      readonly kind: 'note';
      readonly id: string;
    };

/** Single numbered algorithmic step in a proposition's proof script. */
export interface ProofStep {
  /** One-based step index for display. */
  readonly number: number;
  /** Concise step heading. */
  readonly title: string;
  /** Formalized algorithmic pseudocode statement. */
  readonly pseudocode: string;
  /** Classical justification citing definitions, postulates, common notions, or prior props. */
  readonly justification: string;
  /** Catalog IDs referenced in this step (clickable in the UI). */
  readonly citedIds: readonly string[];
  /** Atomic geometry commands executed during this step. */
  readonly actions: readonly ProofStepAction[];
}

/** World-coordinate viewing box framing a proof diagram cleanly. */
export interface ProofViewport {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/**
 * Declarative geometric invariant verified numerically against a live {@link SceneState}
 * using `@euclid/math-core` (powers Wave 5 live verification).
 */
export type ProofVerification =
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'equal-segments';
      readonly a: string;
      readonly b: string;
      readonly c: string;
      readonly d: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'equal-angles';
      readonly a: string;
      readonly vertex1: string;
      readonly b: string;
      readonly c: string;
      readonly vertex2: string;
      readonly d: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'right-angle';
      readonly a: string;
      readonly vertex: string;
      readonly b: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'parallel-lines';
      readonly a: string;
      readonly b: string;
      readonly c: string;
      readonly d: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'triangle-inequality';
      readonly a: string;
      readonly b: string;
      readonly c: string;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'angle-sum-pi';
      readonly a: string;
      readonly b: string;
      readonly c: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'equal-triangle-areas';
      readonly a1: string;
      readonly b1: string;
      readonly c1: string;
      readonly a2: string;
      readonly b2: string;
      readonly c2: string;
      readonly tolerance?: number;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly kind: 'pythagorean';
      readonly rightVertex: string;
      readonly b: string;
      readonly c: string;
      readonly tolerance?: number;
    };

/** Complete algorithmic proof specification attached to a Book I proposition. */
export interface ProofScript {
  /** Corresponding proposition ID (e.g., `prop-I-1`). */
  readonly propositionId: string;
  /** Whether the script is a construction (`Q.E.F.`), theorem (`Q.E.D.`), or visual illustration. */
  readonly goalType: 'construction' | 'theorem' | 'illustration';
  /** Given inputs stated at the start of the proof. */
  readonly given: string;
  /** Target construction or conclusion to demonstrate. */
  readonly toProve: string;
  /** Logical world-space framing box. */
  readonly viewport: ProofViewport;
  /** Ordered sequence of construction and deduction steps. */
  readonly steps: readonly ProofStep[];
  /** Concise classical English proof summary. */
  readonly summaryProof: string;
  /** Traditional closing tag or illustration badge. */
  readonly qed: 'Q.E.F.' | 'Q.E.D.' | 'Illustrated';
  /** Optional IDs of initial points that users can drag interactively on the canvas. */
  readonly draggablePointIds?: readonly string[];
  /** Optional live geometric invariants checked numerically against the active scene. */
  readonly verifications?: readonly ProofVerification[];
}
