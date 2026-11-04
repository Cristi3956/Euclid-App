import type { WorkspaceOverview } from '../../domain';

interface DetailPaneProps {
  /** Workspace overview provided by the Domain tier. */
  readonly overview: WorkspaceOverview;
}

/**
 * Scrollable right-hand detail sheet rendered on a classical parchment blueprint grid.
 */
export function DetailPane({ overview }: DetailPaneProps) {
  return (
    <main className="detail-pane">
      <article className="blueprint-sheet">
        <p className="blueprint-sheet__eyebrow">Plate 0 · Architectural Foundation</p>
        <h2 className="blueprint-sheet__heading">Master / Detail Proof Workspace</h2>
        <p className="blueprint-sheet__lead">
          This workspace pairs a directed dependency tree of Euclid&apos;s{' '}
          <em>Elements</em> on the left with an interactive compass-and-straightedge
          proof studio on the right. Every mathematical calculation lives inside the
          standalone <code>{overview.summary.mathEngine}</code> package, isolated
          from the user interface and tested independently.
        </p>

        <div className="blueprint-diagram-frame" aria-label="Blueprint construction schematic">
          <svg viewBox="0 0 460 250" fill="none">
            <line x1="20" y1="125" x2="440" y2="125" stroke="#1b365d" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="180" cy="125" r="100" stroke="#1b365d" strokeWidth="1.4" />
            <circle cx="280" cy="125" r="100" stroke="#2c4f7c" strokeWidth="1.4" strokeDasharray="5 3" />
            <line x1="180" y1="125" x2="280" y2="125" stroke="#9b6b2f" strokeWidth="1.8" />
            <polygon points="180,125 280,125 230,38.4" stroke="#1b365d" strokeWidth="2" fill="rgba(155, 107, 47, 0.1)" />
            <circle cx="180" cy="125" r="3.5" fill="#1b365d" />
            <circle cx="280" cy="125" r="3.5" fill="#1b365d" />
            <circle cx="230" cy="38.4" r="3.5" fill="#9b6b2f" />
            <text x="166" y="141" fill="#1b365d" fontFamily="Georgia, serif" fontSize="14">A</text>
            <text x="286" y="141" fill="#1b365d" fontFamily="Georgia, serif" fontSize="14">B</text>
            <text x="225" y="29" fill="#9b6b2f" fontFamily="Georgia, serif" fontSize="14">C</text>
            <text x="230" y="242" fill="#5e4f3f" fontFamily="Georgia, serif" fontSize="12" textAnchor="middle">
              Prop. I.1 Blueprint Preview (Interactive Canvas arrives in Wave 4)
            </text>
          </svg>
        </div>

        <section className="tier-grid" aria-label="Layered architecture summary">
          <div className="tier-card">
            <h3 className="tier-card__title">packages/math-core</h3>
            <p className="tier-card__desc">
              Standalone geometry, linear algebra, and complex-number engine with
              independent tests and coverage reports.
            </p>
          </div>
          <div className="tier-card">
            <h3 className="tier-card__title">src/data</h3>
            <p className="tier-card__desc">
              Immutable catalog definitions, postulates, common notions, propositions,
              and directed dependency edges.
            </p>
          </div>
          <div className="tier-card">
            <h3 className="tier-card__title">src/domain</h3>
            <p className="tier-card__desc">
              Pure business logic, non-throwing validation guards, graph analysis,
              and the step-by-step proof interpreter.
            </p>
          </div>
          <div className="tier-card">
            <h3 className="tier-card__title">src/ui</h3>
            <p className="tier-card__desc">
              Thin React presentation layer implementing the parchment/blueprint
              master/detail viewport layout.
            </p>
          </div>
        </section>
      </article>
    </main>
  );
}
