import { getProofScript, type EuclidElement } from '../../data';
import type { DependencyGraph, WorkspaceOverview } from '../../domain';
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
  /** Callback invoked when the user clicks any prerequisite or dependent link. */
  readonly onSelectElement: (id: string) => void;
}

const KIND_LABELS: Readonly<Record<EuclidElement['kind'], string>> = {
  definition: 'Definition',
  postulate: 'Postulate',
  'common-notion': 'Common Notion',
  proposition: 'Proposition',
};

/**
 * Scrollable right-hand detail sheet rendered on a classical parchment blueprint grid.
 */
export function DetailPane({
  overview,
  selectedElement,
  graph,
  ancestors,
  descendants,
  onSelectElement,
}: DetailPaneProps) {
  if (!selectedElement) {
    const postulates = overview.elements.filter((el) => el.kind === 'postulate');
    const commonNotions = overview.elements.filter((el) => el.kind === 'common-notion');
    const propositions = overview.elements.filter((el) => el.kind === 'proposition');

    return (
      <main className="detail-pane">
        <article className="blueprint-sheet">
          <p className="blueprint-sheet__eyebrow">Plate I · Book I Explorer</p>
          <h2 className="blueprint-sheet__heading">Euclid&apos;s Elements — Foundations &amp; Props. I.1–I.15</h2>
          <p className="blueprint-sheet__lead">
            Explore <strong>{overview.summary.byKind.definition} definitions</strong>,{' '}
            <strong>{overview.summary.byKind.postulate} postulates</strong>,{' '}
            <strong>{overview.summary.byKind['common-notion']} common notions</strong>, and{' '}
            <strong>{overview.summary.byKind.proposition} interactive propositions</strong>{' '}
            connected by <strong>{overview.summary.totalDependencies} directed edges</strong>{' '}
            across <strong>{graph.layers.length} topological layers</strong>.
          </p>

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
            <h3 className="detail-section__heading">Interactive Propositions (I.1–I.15)</h3>
            <div className="quick-grid">
              {propositions.map((prop) => (
                <button
                  key={prop.id}
                  type="button"
                  className="quick-card"
                  onClick={() => onSelectElement(prop.id)}
                >
                  <span className="entry-code entry-code--proposition">{prop.code}</span>
                  <strong className="quick-card__title">{prop.title}</strong>
                  <span className="quick-card__text">{prop.statement}</span>
                </button>
              ))}
            </div>
          </section>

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

  const renderChip = (id: string) => {
    const target = graph.nodesById.get(id);
    if (!target) return null;
    return (
      <button
        key={id}
        type="button"
        className={`dep-chip dep-chip--${target.kind}`}
        onClick={() => onSelectElement(id)}
      >
        <strong>{target.code}</strong> · {target.title}
      </button>
    );
  };

  return (
    <main className="detail-pane">
      <article className="blueprint-sheet">
        <div className="detail-eyebrow-row">
          <span className={`entry-code entry-code--${selectedElement.kind}`}>
            {selectedElement.code}
          </span>
          <span className="detail-meta-pill">{KIND_LABELS[selectedElement.kind]}</span>
          <span className="detail-meta-pill">
            {depth === 0 ? 'Layer 0 · Primal Root' : `Layer ${String(depth)}`}
          </span>
        </div>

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
                No loaded entries depend on this yet. Book I propositions begin in Wave 4.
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
