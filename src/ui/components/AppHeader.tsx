/** Active UI visual theme. */
export type UiTheme = 'light' | 'dark';

interface AppHeaderProps {
  /** Main title displayed in the fixed viewport header. */
  readonly title: string;
  /** Subtitle beneath the title. */
  readonly subtitle: string;
  /** Current theme (`light` parchment or `dark` night blueprint). */
  readonly theme: UiTheme;
  /** Callback fired when the user toggles light/dark mode. */
  readonly onToggleTheme: () => void;
}

/**
 * Slim fixed top viewport header rendered in the classical blueprint banner style,
 * featuring a right-aligned light/dark mode toggle.
 */
export function AppHeader({ title, subtitle, theme, onToggleTheme }: AppHeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <svg
          className="app-header__emblem"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="20" cy="20" r="12" stroke="var(--brass-accent)" strokeWidth="1" strokeDasharray="2 2" />
          <polygon points="20,7 31,27 9,27" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <line x1="20" y1="7" x2="20" y2="27" stroke="var(--brass-accent)" strokeWidth="1" />
        </svg>
        <div>
          <h1 className="app-header__title">{title}</h1>
          <p className="app-header__subtitle">{subtitle}</p>
        </div>
      </div>

      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={isDark ? 'Switch to light parchment mode' : 'Switch to dark blueprint mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? (
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
            <path
              d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        )}
        <span>{isDark ? 'Light' : 'Dark'}</span>
      </button>
    </header>
  );
}
