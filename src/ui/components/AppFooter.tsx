interface AppFooterProps {
  /** Connected standalone math engine label. */
  readonly mathEngine: string;
  /** Current catalog release label. */
  readonly edition: string;
  /** Opens the keyboard shortcuts legend popover. */
  readonly onToggleShortcuts: () => void;
}

/**
 * Fixed bottom viewport footer showing active framework, catalog status,
 * and a quick keyboard shortcuts trigger.
 */
export function AppFooter({ mathEngine, edition, onToggleShortcuts }: AppFooterProps) {
  return (
    <footer className="app-footer">
      <span>Engine: {mathEngine}</span>
      <div className="app-footer__right">
        <span>{edition}</span>
        <button
          type="button"
          className="shortcuts-trigger"
          onClick={onToggleShortcuts}
          title="Keyboard shortcuts (?)"
          aria-label="Open keyboard shortcuts"
        >
          ? Shortcuts
        </button>
      </div>
    </footer>
  );
}
