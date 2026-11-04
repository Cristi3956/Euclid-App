import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles/theme.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Failed to locate the #root mount element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
