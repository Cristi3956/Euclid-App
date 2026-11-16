interface ShortcutsPopoverProps {
  /** Closes the keyboard shortcuts overlay. */
  readonly onClose: () => void;
}

const SHORTCUT_ITEMS: readonly { readonly keys: string; readonly action: string }[] = [
  { keys: 'Space', action: 'Play / Pause proof animation' },
  { keys: '← / →', action: 'Previous / Next proof step' },
  { keys: 'R', action: 'Reset proof to step 1' },
  { keys: 'G', action: 'Toggle Full Dependency Graph' },
  { keys: 'S', action: 'Toggle Compass & Straightedge Sandbox' },
  { keys: 'T', action: 'Toggle Light / Dark blueprint theme' },
  { keys: 'Esc', action: 'Exit fullscreen / close active overlay' },
  { keys: '?', action: 'Toggle this shortcuts reference' },
];

/**
 * Compact keyboard shortcuts reference dialog rendered in the parchment/blueprint style.
 */
export function ShortcutsPopover({ onClose }: ShortcutsPopoverProps) {
  return (
    <div className="shortcuts-backdrop" onClick={onClose} role="presentation">
      <div
        className="shortcuts-card"
        role="dialog"
        aria-label="Keyboard shortcuts"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shortcuts-card__head">
          <h3>Keyboard Shortcuts</h3>
          <button type="button" className="graph-tool-btn" onClick={onClose} aria-label="Close shortcuts">
            ✕
          </button>
        </div>
        <dl className="shortcuts-list">
          {SHORTCUT_ITEMS.map((item) => (
            <div key={item.keys} className="shortcuts-list__row">
              <dt>
                <kbd>{item.keys}</kbd>
              </dt>
              <dd>{item.action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
