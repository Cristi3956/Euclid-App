import { useEffect, useMemo, useState } from 'react';
import {
  computeDisabledImpact,
  filterElements,
  getAncestors,
  getDescendants,
  getElementById,
  getGraphLayers,
  getWorkspaceOverview,
  type KindFilter,
} from '../domain';
import { AppFooter } from './components/AppFooter';
import { AppHeader, type UiTheme } from './components/AppHeader';
import { DetailPane } from './components/DetailPane';
import { FullGraphExplorer } from './components/FullGraphExplorer';
import { MasterColumn, type MasterViewMode } from './components/MasterColumn';
import { SandboxWorkspace } from './components/SandboxWorkspace';
import { ShortcutsPopover } from './components/ShortcutsPopover';

type ActivePanel = 'detail' | 'graph' | 'sandbox';

/** Reads saved theme preference safely without risking storage errors. */
function readInitialTheme(): UiTheme {
  try {
    const saved = window.localStorage.getItem('euclid-theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Returns `true` when keyboard focus sits inside an editable form control. */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Root presentation component composing the fixed header/footer, scrollable master/detail
 * workspace, Full Graph Explorer, Sandbox, and global keyboard shortcuts.
 */
export function App() {
  const overview = useMemo(() => getWorkspaceOverview(), []);
  const [queryInput, setQueryInput] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [viewMode, setViewMode] = useState<MasterViewMode>('tree');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [disabledIds, setDisabledIds] = useState<ReadonlySet<string>>(() => new Set());
  const [activePanel, setActivePanel] = useState<ActivePanel>('detail');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [theme, setTheme] = useState<UiTheme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('euclid-theme', theme);
    } catch {
      // Ignore storage write errors in restricted browsing contexts.
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  // Global keyboard shortcuts (automatically ignored while typing inside inputs/selects).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      const key = event.key;
      if (key === '?') {
        event.preventDefault();
        setShowShortcuts((prev) => !prev);
      } else if (key === 'Escape' && showShortcuts) {
        setShowShortcuts(false);
      } else if (key === 'g' || key === 'G') {
        event.preventDefault();
        setActivePanel((prev) => (prev === 'graph' ? 'detail' : 'graph'));
      } else if (key === 's' || key === 'S') {
        event.preventDefault();
        setActivePanel((prev) => (prev === 'sandbox' ? 'detail' : 'sandbox'));
      } else if (key === 't' || key === 'T') {
        event.preventDefault();
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
      } else if (activePanel === 'detail') {
        if (key === ' ') {
          event.preventDefault();
          window.dispatchEvent(new CustomEvent('euclid-proof-shortcut', { detail: 'toggle-play' }));
        } else if (key === 'ArrowLeft') {
          window.dispatchEvent(new CustomEvent('euclid-proof-shortcut', { detail: 'prev-step' }));
        } else if (key === 'ArrowRight') {
          window.dispatchEvent(new CustomEvent('euclid-proof-shortcut', { detail: 'next-step' }));
        } else if (key === 'r' || key === 'R') {
          window.dispatchEvent(new CustomEvent('euclid-proof-shortcut', { detail: 'reset' }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel, showShortcuts]);

  const filterResult = useMemo(
    () => filterElements(overview.elements, queryInput, kindFilter),
    [overview.elements, queryInput, kindFilter],
  );

  const filteredElements = filterResult.ok ? filterResult.value : [];
  const searchError = filterResult.ok ? null : filterResult.message;

  const layers = useMemo(() => {
    const allowedIds = new Set(filteredElements.map((el) => el.id));
    return getGraphLayers(overview.graph, allowedIds);
  }, [overview.graph, filteredElements]);

  const selectedElement = useMemo(() => {
    if (!selectedId) return null;
    const lookup = getElementById(overview.graph, selectedId);
    return lookup.ok ? lookup.value : null;
  }, [overview.graph, selectedId]);

  const ancestors = useMemo(() => {
    if (!selectedElement) return [];
    const res = getAncestors(overview.graph, selectedElement.id);
    return res.ok ? res.value : [];
  }, [overview.graph, selectedElement]);

  const descendants = useMemo(() => {
    if (!selectedElement) return [];
    const res = getDescendants(overview.graph, selectedElement.id);
    return res.ok ? res.value : [];
  }, [overview.graph, selectedElement]);

  const ancestorSet = useMemo(() => new Set(ancestors), [ancestors]);
  const descendantSet = useMemo(() => new Set(descendants), [descendants]);

  const impact = useMemo(
    () => computeDisabledImpact(overview.graph, disabledIds),
    [overview.graph, disabledIds],
  );

  const toggleDisabled = (id: string) => {
    setDisabledIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearDisabled = () => setDisabledIds(new Set());

  const handleSelectElement = (id: string | null) => {
    setSelectedId(id);
    setActivePanel('detail');
  };

  return (
    <div className="app-shell">
      <AppHeader
        title={overview.title}
        subtitle={overview.subtitle}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <div className="workspace-grid">
        <MasterColumn
          summary={overview.summary}
          graph={overview.graph}
          filteredElements={filteredElements}
          layers={layers}
          queryInput={queryInput}
          searchError={searchError}
          kindFilter={kindFilter}
          viewMode={viewMode}
          selectedId={selectedElement?.id ?? null}
          ancestorIds={ancestorSet}
          descendantIds={descendantSet}
          impact={impact}
          showFullGraph={activePanel === 'graph'}
          showSandbox={activePanel === 'sandbox'}
          onQueryChange={setQueryInput}
          onKindFilterChange={setKindFilter}
          onViewModeChange={setViewMode}
          onSelectElement={handleSelectElement}
          onToggleFullGraph={() => setActivePanel((p) => (p === 'graph' ? 'detail' : 'graph'))}
          onToggleSandbox={() => setActivePanel((p) => (p === 'sandbox' ? 'detail' : 'sandbox'))}
          onClearDisabled={clearDisabled}
        />

        {activePanel === 'graph' ? (
          <FullGraphExplorer
            graph={overview.graph}
            selectedId={selectedElement?.id ?? null}
            impact={impact}
            onSelectElement={handleSelectElement}
            onToggleDisabled={toggleDisabled}
            onClearDisabled={clearDisabled}
            onClose={() => setActivePanel('detail')}
          />
        ) : activePanel === 'sandbox' ? (
          <SandboxWorkspace onClose={() => setActivePanel('detail')} />
        ) : (
          <DetailPane
            overview={overview}
            selectedElement={selectedElement}
            graph={overview.graph}
            ancestors={ancestors}
            descendants={descendants}
            impact={impact}
            onSelectElement={handleSelectElement}
            onToggleDisabled={toggleDisabled}
            onClearDisabled={clearDisabled}
            onOpenFullGraph={() => setActivePanel('graph')}
            onOpenSandbox={() => setActivePanel('sandbox')}
          />
        )}
      </div>

      <AppFooter
        mathEngine={overview.summary.mathEngine}
        edition={overview.summary.edition}
        onToggleShortcuts={() => setShowShortcuts((prev) => !prev)}
      />

      {showShortcuts && <ShortcutsPopover onClose={() => setShowShortcuts(false)} />}
    </div>
  );
}
