import { startTransition, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/oswald/index.css';
import '@fontsource-variable/manrope/index.css';
import './index.css';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';

const container = document.getElementById('root');
if (!container) throw new Error('#root not found');

const app = (
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>
);

// Production HTML contains the pre-rendered first screen (scripts/prerender.mjs).
const prerendered = container.firstElementChild !== null;

function boot() {
  // A transition render is time-sliced: React yields to the browser every few ms
  // instead of blocking the main thread for the whole first render.
  startTransition(() => {
    if (prerendered) hydrateRoot(container!, app);
    else createRoot(container!).render(app);
  });
}

if (prerendered) {
  // Let the browser paint the static HTML first (its own style + layout pass),
  // then hydrate — so none of that work ends up inside our script's task.
  requestAnimationFrame(() => window.setTimeout(boot, 0));
} else {
  boot();
}
