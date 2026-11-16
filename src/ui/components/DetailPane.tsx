import { getProofScript, type EuclidElement } from '../../data';
import type { DependencyGraph, DisabledImpactReport, WorkspaceOverview } from '../../domain';
import { LocalDependencySvg } from './LocalDependencySvg';
import { ProofPlayer } from './ProofPlayer';

interface DetailPaneProps {
  /** Workspace overview provided by the Domain tier. */
  readonly overview: WorkspaceOverview;
  /** Currently selected entry, or `null` to display the Book I Overview plate. */
  readonly selectedElement: EuclidElement | null;
  /** Full validated dependency graph. */
  readonly graph: DependencyGraph;
  /** Ordered transitive ancestors for the selected entry. */
  readonly ancestors: readonly string[];
  /** Ordered transitive descendants for the selected entry. */
  readonly descendants: readonly string[];
  /** Cascading impact report when one or more entries are disabled. */
  readonly impact: DisabledImpactReport;
  /** Callback invoked when the user clicks any prerequisite or dependent link. */
  readonly onSelectElement: (id: string) => void;
  /** Toggles whether an entry is disabled in the Dependency Impact Explorer. */
  readonly onToggleDisabled: (id: string) => void;
  /** Restores all disabled entries cleanly. */
  readonly onClearDisabled: () => void;
  /** Opens the full interactive zoomable dependency graph explorer. */
  readonly onOpenFullGraph: () => void;
  /** Opens the free-form Compass & Straightedge Sandbox. */
  readonly onOpenSandbox: () => void;
}

const KIND_LABELS: Readonly<Record<EuclidElement['kind'], string>> = {
  definition: 'Definition',
  postulate: 'Postulate',
  'common-notion': 'Common Notion',
  proposition: 'Proposition',
};

const PROP_GROUPS = [
  { title: 'Constructions & Congruence (I.1–I.15)', min: 1, max: 15 },
  { title: 'Inequalities & Triangle Constructions (I.16–I.26)', min: 16, max: 26 },
  { title: 'Parallels & Angle Sum (I.27–I.34)', min: 27, max: 34 },
  { title: 'Areas & Pythagorean Theorem (I.35–I.48)', min: 35, max: 48 },
] as const;

/**
 * Scrollable right-hand detail sheet rendered on a classical parchment blueprint grid.
 */
export function DetailPane({
  overview,
  selectedElement,
  graph,
  ancestors,
  descendants,
  impact,
  onSelectElement,
  onToggleDisabled,
  onClearDisabled,
  onOpenFullGraph,
  onOpenSandbox,
}: DetailPaneProps) {
  if (!selectedElement) {
    const postulates = overview.elements.filter((el) => el.kind === 'postulate');
    const commonNotions = overview.elements.filter((el) => el.kind === 'common-notion');
    const propositions = overview.elements.filter((el) => el.kind === 'proposition');

    return (
      <main className="detail-pane">
        <article className="blueprint-sheet">
          <p className="blueprint-sheet__eyebrow">Plate I · Complete Book I</p>
          <h2 className="blueprint-sheet__heading">Euclid&apos;s Elements — Book I Explorer</h2>
          <p className="blueprint-sheet__lead">
            Explore all <strong>{overview.summary.byKind.definition} definitions</strong>,{' '}
            <strong>{overview.summary.byKind.postulate} postulates</strong>,{' '}
            <strong>{overview.summary.byKind['common-notion']} common notions</strong>, and{' '}
            <strong>{overview.summary.byKind.proposition} interactive propositions</strong>{' '}
            culminating in the Pythagorean Theorem (I.47) and its Converse (I.48) — connected by{' '}
            <strong>{overview.summary.totalDependencies} directed dependency edges</strong> across{' '}
            <strong>{graph.layers.length} topological layers</strong>.
          </p>

          {impact.disabledIds.size > 0 && (
            <div className="impact-banner" role="alert">
              <div>
                <strong>Axiom Impact Simulation Active:</strong>{' '}
                {impact.disabledIds.size} entry disabled →{' '}
                <strong>{impact.brokenIds.size} downstream entries invalidated</strong> (
                {impact.intactPropositions} of {impact.totalPropositions} propositions intact).
              </div>
              <button type="button" className="playback-btn" onClick={onClearDisabled}>
                Restore all
              </button>
            </div>
          )}

          <div className="overview-metrics">
            <div className="metric-card">
              <span className="metric-card__value">{overview.summary.byKind.definition}</span>
              <span className="metric-card__label">Definitions</span>
            </div>
            <div className="metric-card">
              <span className="metric-card__value">{overview.summary.byKind.postulate}</span>
              <span className="metric-card__label">Postulates</span>
            </div>
            <div className="metric-card">
              <span className="metric-card__value">{overview.summary.byKind['common-notion']}</span>
              <span className="metric-card__label">Common Notions</span>
            </div>
            <div className="metric-card">
              <span className="metric-card__value">{overview.summary.byKind.proposition}</span>
              <span className="metric-card__label">Propositions</span>
            </div>
          </div>

          <section className="detail-section">
            <h3 className="detail-section__heading">Explore &amp; Stress-Test Book I</h3>
            <div className="quick-chip-bar">
              <button
                type="button"
                className="impact-test-btn impact-test-btn--primary"
                onClick={onOpenFullGraph}
              >
                Open Full Dependency Graph (81 nodes)
              </button>
              <button
                type="button"
                className="impact-test-btn"
                onClick={onOpenSandbox}
              >
                Open Compass &amp; Straightedge Sandbox
              </button>
              <button
                type="button"
                className="impact-test-btn"
                onClick={() => {
                  onToggleDisabled('post-5');
                  onSelectElement('post-5');
                }}
              >
                Toggle Postulate 5 (Parallel Postulate)
              </button>
              <button
                type="button"
                className="impact-test-btn"
                onClick={() => onSelectElement('prop-I-47')}
              >
                Open Prop. I.47 (Pythagoras)
              </button>
            </div>
          </section>

          {PROP_GROUPS.map((group) => {
            const items = propositions.filter(
              (prop) => prop.number >= group.min && prop.number <= group.max,
            );
            return (
              <section key={group.title} className="detail-section">
                <h3 className="detail-section__heading">{group.title}</h3>
                <div className="quick-grid">
                  {items.map((prop) => {
                    const isBroken = impact.brokenIds.has(prop.id);
                    const isDisabled = impact.disabledIds.has(prop.id);
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        className={`quick-card${isDisabled || isBroken ? ' quick-card--broken' : ''}`}
                        onClick={() => onSelectElement(prop.id)}
                      >
                        <span className="entry-code entry-code--proposition">{prop.code}</span>
                        <strong className="quick-card__title">{prop.title}</strong>
                        <span className="quick-card__text">{prop.statement}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <section className="detail-section">
            <h3 className="detail-section__heading">The Five Postulates</h3>
            <div className="quick-grid">
              {postulates.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className="quick-card"
                  onClick={() => onSelectElement(post.id)}
                >
                  <span className="entry-code entry-code--postulate">{post.code}</span>
                  <strong className="quick-card__title">{post.title}</strong>
                  <span className="quick-card__text">{post.statement}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__heading">The Five Common Notions</h3>
            <div className="quick-grid">
              {commonNotions.map((cn) => (
                <button
                  key={cn.id}
                  type="button"
                  className="quick-card"
                  onClick={() => onSelectElement(cn.id)}
                >
                  <span className="entry-code entry-code--common-notion">{cn.code}</span>
                  <strong className="quick-card__title">{cn.title}</strong>
                  <span className="quick-card__text">{cn.statement}</span>
                </button>
              ))}
            </div>
          </section>
        </article>
      </main>
    );
  }

  const depth = graph.depthById.get(selectedElement.id) ?? 0;
  const directPrereqs = graph.prerequisites.get(selectedElement.id) ?? [];
  const directDependents = graph.dependents.get(selectedElement.id) ?? [];
  const proofScript = getProofScript(selectedElement.id);
  const isDisabled = impact.disabledIds.has(selectedElement.id);
  const brokenCauses = impact.brokenBy.get(selectedElement.id) ?? [];

  const renderChip = (id: string) => {
    const target = graph.nodesById.get(id);
    if (!target) return null;
    const targetBroken = impact.disabledIds.has(id) || impact.brokenIds.has(id);
    return (
      <button
        key={id}
        type="button"
        className={`dep-chip dep-chip--${target.kind}${targetBroken ? ' dep-chip--broken' : ''}`}
        onClick={() => onSelectElement(id)}
      >
        <strong>{target.code}</strong> · {target.title}
      </button>
    );
  };

  return (
    <main className="detail-pane">
      <article className="blueprint-sheet">
        <div className="detail-header-bar">
          <div className="detail-eyebrow-row">
            <span className={`entry-code entry-code--${selectedElement.kind}`}>
              {selectedElement.code}
            </span>
            <span className="detail-meta-pill">{KIND_LABELS[selectedElement.kind]}</span>
            <span className="detail-meta-pill">
              {depth === 0 ? 'Layer 0 · Primal Root' : `Layer ${String(depth)}`}
            </span>
          </div>

          <button
            type="button"
            className={`impact-toggle-btn${isDisabled ? ' impact-toggle-btn--active' : ''}`}
            onClick={() => onToggleDisabled(selectedElement.id)}
          >
            {isDisabled ? 'Re-enable in DAG' : 'Break / Disable'}
          </button>
        </div>

        {(isDisabled || brokenCauses.length > 0) && (
          <div className="impact-banner" role="alert">
            {isDisabled ? (
              <span>
                <strong>Disabled:</strong> Removing {selectedElement.code} invalidates{' '}
                <strong>{descendants.length}</strong> downstream entries across Book I.
              </span>
            ) : (
              <span>
                <strong>Broken by dependency:</strong> Relies on disabled{' '}
                {brokenCauses
                  .map((cid) => graph.nodesById.get(cid)?.code ?? cid)
                  .join(', ')}
                .
              </span>
            )}
          </div>
        )}

        <h2 className="blueprint-sheet__heading">{selectedElement.title}</h2>

        <blockquote className="classic-statement">
          &ldquo;{selectedElement.statement}&rdquo;
        </blockquote>

        <section className="detail-section">
          <h3 className="detail-section__heading">Geometric Role</h3>
          <p className="detail-body-text">{selectedElement.explanation}</p>
        </section>

        {proofScript && (
          <ProofPlayer
            script={proofScript}
            graph={graph}
            onSelectElement={onSelectElement}
          />
        )}

        <section className="detail-section">
          <h3 className="detail-section__heading">Local Dependency Subgraph</h3>
          <LocalDependencySvg
            element={selectedElement}
            graph={graph}
            onSelect={onSelectElement}
          />
        </section>

        <div className="relation-columns">
          <section className="detail-section">
            <h3 className="detail-section__heading">
              Direct Prerequisites ({directPrereqs.length})
            </h3>
            {directPrereqs.length === 0 ? (
              <p className="detail-muted">
                Primal foundation — requires no prior entries.
              </p>
            ) : (
              <div className="chip-group">{directPrereqs.map(renderChip)}</div>
            )}
            {ancestors.length > directPrereqs.length && (
              <p className="detail-footnote">
                Total transitive prerequisite chain: <strong>{ancestors.length}</strong> entries
                (highlighted in blue on the tree).
              </p>
            )}
          </section>

          <section className="detail-section">
            <h3 className="detail-section__heading">
              Direct Dependents ({directDependents.length})
            </h3>
            {directDependents.length === 0 ? (
              <p className="detail-muted">
                Terminal theorem — no further Book I entries depend on this.
              </p>
            ) : (
              <div className="chip-group">{directDependents.map(renderChip)}</div>
            )}
            {descendants.length > directDependents.length && (
              <p className="detail-footnote">
                Total downstream impact: <strong>{descendants.length}</strong> entries
                (highlighted in brass on the tree).
              </p>
            )}
          </section>
        </div>
      </article>
    </main>
  );
}
