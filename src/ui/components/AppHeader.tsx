interface AppHeaderProps {
  /** Main title displayed in the fixed viewport header. */
  readonly title: string;
  /** Subtitle beneath the title. */
  readonly subtitle: string;
  /** Current development wave indicator. */
  readonly stageLabel: string;
}

/**
 * Fixed top viewport header rendered in the classical blueprint banner style.
 */
export function AppHeader({ title, subtitle, stageLabel }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__brand">
        <svg
          className="app-header__emblem"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17" stroke="#f6f1e4" strokeWidth="1.4" />
          <circle cx="20" cy="20" r="12" stroke="#9b6b2f" strokeWidth="1" strokeDasharray="2 2" />
          <polygon points="20,7 31,27 9,27" stroke="#f6f1e4" strokeWidth="1.5" fill="none" />
          <line x1="20" y1="7" x2="20" y2="27" stroke="#9b6b2f" strokeWidth="1" />
        </svg>
        <div>
          <h1 className="app-header__title">{title}</h1>
          <p className="app-header__subtitle">{subtitle}</p>
        </div>
      </div>
      <span className="app-header__badge">{stageLabel}</span>
    </header>
  );
}
