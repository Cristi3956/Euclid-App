import { getWorkspaceOverview } from '../domain';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { DetailPane } from './components/DetailPane';
import { MasterColumn } from './components/MasterColumn';

/**
 * Root presentation component composing the fixed header/footer and
 * scrollable master/detail workspace strictly via the Domain tier API.
 */
export function App() {
  const overview = getWorkspaceOverview();

  return (
    <div className="app-shell">
      <AppHeader
        title={overview.title}
        subtitle={overview.subtitle}
        stageLabel={overview.stageLabel}
      />
      <div className="workspace-grid">
        <MasterColumn summary={overview.summary} />
        <DetailPane overview={overview} />
      </div>
      <AppFooter
        mathEngine={overview.summary.mathEngine}
        edition={overview.summary.edition}
      />
    </div>
  );
}
