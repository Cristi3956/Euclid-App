import { useState } from 'react';
import { validateSearchQuery, type CatalogSummary } from '../../domain';

interface MasterColumnProps {
  /** Aggregated catalog metrics shown in the pinned sub-footer. */
  readonly summary: CatalogSummary;
}

/**
 * Left-hand master column following the assignment wireframe:
 * pinned sub-header, scrollable dependency tree region, and pinned sub-footer.
 */
export function MasterColumn({ summary }: MasterColumnProps) {
  const [queryInput, setQueryInput] = useState('');
  const validation = validateSearchQuery(queryInput);

  return (
    <aside className="master-column" aria-label="Dependency tree navigation">
      <div className="master-column__subheader">
        <h2 className="master-column__label">Dependency Tree · Master View</h2>
        <p className="master-column__hint">
          {summary.edition}
        </p>
        <input
          type="search"
          className="master-column__search"
          value={queryInput}
          onChange={(event) => setQueryInput(event.target.value)}
          placeholder="Filter definitions, postulates, proofs..."
          aria-label="Filter Euclid elements"
        />
        {!validation.ok && (
          <p className="master-column__error" role="alert">
            {validation.message}
          </p>
        )}
      </div>

      <div className="master-column__scroll">
        <div className="empty-folio">
          <h3 className="empty-folio__title">No entries loaded yet</h3>
          <p className="empty-folio__text">
            Wave 1 initializes the master/detail layout and validation boundary.
            Book I definitions, postulates, common notions, and dependency edges
            will appear here in Wave 3.
          </p>
        </div>
      </div>

      <div className="master-column__subfooter">
        <span>{summary.totalElements} nodes</span>
        <span>{summary.totalDependencies} edges</span>
      </div>
    </aside>
  );
}
