import type { EuclidElement } from '../../data';
import type {
  CatalogSummary,
  DependencyGraph,
  DisabledImpactReport,
  GraphLayer,
  KindFilter,
} from '../../domain';

/** Master view display mode. */
export type MasterViewMode = 'tree' | 'list';

interface MasterColumnProps {
  /** Aggregated catalog metrics shown in the pinned sub-footer. */
  readonly summary: CatalogSummary;
  /** Full validated dependency DAG. */
  readonly graph: DependencyGraph;
  /** Currently visible entries after applying query & kind filters. */
  readonly filteredElements: readonly EuclidElement[];
  /** Topological layers restricted to `filteredElements`. */
  readonly layers: readonly GraphLayer[];
  /** Raw search string entered by the user. */
  readonly queryInput: string;
  /** Optional inline validation message for invalid search input. */
  readonly searchError: string | null;
  /** Active category filter. */
  readonly kindFilter: KindFilter;
  /** Active master view layout (`tree` or `list`). */
  readonly viewMode: MasterViewMode;
  /** Currently selected entry identifier, or `null` for Book I overview. */
  readonly selectedId: string | null;
  /** Direct & transitive prerequisite IDs of `selectedId`. */
  readonly ancestorIds: ReadonlySet<string>;
  /** Direct & transitive dependent IDs of `selectedId`. */
  readonly descendantIds: ReadonlySet<string>;
  /** Current disabled-axiom cascading impact report. */
  readonly impact: DisabledImpactReport;
  /** Whether the full interactive Book I graph explorer is currently visible. */
  readonly showFullGraph: boolean;
  /** Whether the free-form Compass & Straightedge Sandbox is currently visible. */
  readonly showSandbox: boolean;
  readonly onQueryChange: (value: string) => void;
  readonly onKindFilterChange: (filter: KindFilter) => void;
  readonly onViewModeChange: (mode: MasterViewMode) => void;
  readonly onSelectElement: (id: string | null) => void;
  readonly onToggleFullGraph: () => void;
  readonly onToggleSandbox: () => void;
  readonly onClearDisabled: () => void;
}

const FILTER_OPTIONS: readonly { readonly value: KindFilter; readonly label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'definition', label: 'Def.' },
  { value: 'postulate', label: 'Post.' },
  { value: 'common-notion', label: 'C.N.' },
  { value: 'proposition', label: 'Prop.' },
];

/** Formats an element's category into a compact badge suffix. */
function kindBadgeClass(kind: EuclidElement['kind']): string {
  return `entry-code entry-code--${kind}`;
}

/**
 * Left-hand master column following the assignment wireframe:
 * pinned sub-header (search, category pills, view toggle), scrollable
 * hierarchical dependency tree or flat list with live impact highlighting,
 * and pinned sub-footer.
 */
export function MasterColumn({
  summary,
  graph,
  filteredElements,
  layers,
  queryInput,
  searchError,
  kindFilter,
  viewMode,
  selectedId,
  ancestorIds,
  descendantIds,
  impact,
  showFullGraph,
  showSandbox,
  onQueryChange,
  onKindFilterChange,
  onViewModeChange,
  onSelectElement,
  onToggleFullGraph,
  onToggleSandbox,
  onClearDisabled,
}: MasterColumnProps) {
  const renderEntryCard = (element: EuclidElement) => {
    const isSelected = element.id === selectedId;
    const isDisabled = impact.disabledIds.has(element.id);
    const isBroken = impact.brokenIds.has(element.id);
    const isAncestor = !isSelected && ancestorIds.has(element.id);
    const isDescendant = !isSelected && descendantIds.has(element.id);
    const prereqCount = graph.prerequisites.get(element.id)?.length ?? 0;
    const depCount = graph.dependents.get(element.id)?.length ?? 0;

    const classes = ['entry-card'];
    if (isSelected) classes.push('entry-card--selected');
    if (isDisabled) classes.push('entry-card--disabled');
    else if (isBroken) classes.push('entry-card--broken');
    else if (isAncestor) classes.push('entry-card--ancestor');
    else if (isDescendant) classes.push('entry-card--descendant');

    return (
      <button
        key={element.id}
        type="button"
        className={classes.join(' ')}
        onClick={() => onSelectElement(element.id)}
      >
        <div className="entry-card__top">
          <span className={kindBadgeClass(element.kind)}>{element.code}</span>
          <span className="entry-card__counts" title="Prerequisites / Dependents">
            ←{prereqCount} · {depCount}→
          </span>
        </div>
        <span className="entry-card__title">{element.title}</span>
        {isDisabled ? (
          <span className="entry-card__relation entry-card__relation--broken">Disabled axiom</span>
        ) : isBroken ? (
          <span className="entry-card__relation entry-card__relation--broken">Broken dependency</span>
        ) : (isAncestor || isDescendant) ? (
          <span className="entry-card__relation">
            {isAncestor ? 'Prerequisite ancestor' : 'Dependent descendant'}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <aside className="master-column" aria-label="Dependency tree navigation">
      <div className="master-column__subheader">
        <div className="master-column__title-row">
          <h2 className="master-column__label">Dependency Tree</h2>
          <div className="master-column__actions">
            <div className="view-toggle" role="group" aria-label="Master view layout">
              <button
                type="button"
                className={`view-toggle__btn${viewMode === 'tree' ? ' view-toggle__btn--active' : ''}`}
                onClick={() => onViewModeChange('tree')}
              >
                Tree
              </button>
              <button
                type="button"
                className={`view-toggle__btn${viewMode === 'list' ? ' view-toggle__btn--active' : ''}`}
                onClick={() => onViewModeChange('list')}
              >
                List
              </button>
            </div>
            <button
              type="button"
              className={`graph-launch-btn${showFullGraph ? ' graph-launch-btn--active' : ''}`}
              onClick={onToggleFullGraph}
              title="Open full zoomable Book I dependency graph (G)"
            >
              Graph
            </button>
            <button
              type="button"
              className={`graph-launch-btn${showSandbox ? ' graph-launch-btn--active' : ''}`}
              onClick={onToggleSandbox}
              title="Open Compass & Straightedge Sandbox (S)"
            >
              Sandbox
            </button>
          </div>
        </div>

        <input
          type="search"
          className="master-column__search"
          value={queryInput}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search Book I entries (e.g. Pythagoras, I.47)..."
          aria-label="Filter Euclid elements"
        />
        {searchError && (
          <p className="master-column__error" role="alert">
            {searchError}
          </p>
        )}

        <div className="filter-pills" role="group" aria-label="Filter by entry kind">
          {FILTER_OPTIONS.map((option) => {
            const count =
              option.value === 'all'
                ? summary.totalElements
                : summary.byKind[option.value];
            return (
              <button
                key={option.value}
                type="button"
                className={`filter-pill${kindFilter === option.value ? ' filter-pill--active' : ''}`}
                onClick={() => onKindFilterChange(option.value)}
              >
                {option.label} <span>{count}</span>
              </button>
            );
          })}
        </div>

        {impact.disabledIds.size > 0 && (
          <div className="impact-strip" role="status">
            <span>
              {impact.disabledIds.size} disabled · {impact.brokenIds.size} broken
            </span>
            <button type="button" className="impact-strip__btn" onClick={onClearDisabled}>
              Restore all
            </button>
          </div>
        )}
      </div>

      <div className="master-column__scroll">
        {selectedId && (
          <button
            type="button"
            className="overview-return-btn"
            onClick={() => onSelectElement(null)}
          >
            ← Back to Book I Overview
          </button>
        )}

        {filteredElements.length === 0 ? (
          <div className="empty-folio">
            <h3 className="empty-folio__title">No matching entries</h3>
            <p className="empty-folio__text">
              Adjust your search query or category filter to view Book I entries.
            </p>
          </div>
        ) : viewMode === 'tree' ? (
          <div className="tree-layers">
            {layers.map((layer) => (
              <section key={layer.depth} className="tree-layer">
                <h3 className="tree-layer__heading">
                  {layer.depth === 0
                    ? 'Layer 0 · Primal Roots'
                    : `Layer ${String(layer.depth)} · Derived`}
                  <span>{layer.elements.length}</span>
                </h3>
                <div className="tree-layer__nodes">
                  {layer.elements.map(renderEntryCard)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="entry-list">
            {filteredElements.map(renderEntryCard)}
          </div>
        )}
      </div>

      <div className="master-column__subfooter">
        <span>
          {filteredElements.length === summary.totalElements
            ? `${summary.totalElements} nodes`
            : `${filteredElements.length} / ${summary.totalElements} nodes`}
        </span>
        <span>
          {impact.disabledIds.size > 0
            ? `${impact.intactPropositions}/${impact.totalPropositions} props intact`
            : `${summary.totalDependencies} edges`}
        </span>
      </div>
    </aside>
  );
}
