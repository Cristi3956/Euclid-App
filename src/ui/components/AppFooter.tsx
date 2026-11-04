interface AppFooterProps {
  /** Connected standalone math engine label. */
  readonly mathEngine: string;
  /** Current catalog release label. */
  readonly edition: string;
}

/**
 * Fixed bottom viewport footer showing active framework and catalog status.
 */
export function AppFooter({ mathEngine, edition }: AppFooterProps) {
  return (
    <footer className="app-footer">
      <span>Engine: {mathEngine}</span>
      <span>{edition}</span>
    </footer>
  );
}
