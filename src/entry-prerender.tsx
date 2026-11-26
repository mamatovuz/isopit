import { renderToString } from 'react-dom/server';
import App from './App';
import { I18nContext } from './i18n/context';
import { dictionaries } from './i18n/dictionaries';

/**
 * Build-time render of the first screen (navbar + hero, Uzbek), injected into
 * dist/index.html by scripts/prerender.mjs. The browser paints it before any
 * JavaScript runs; React then hydrates it (reusing those DOM nodes). renderToString
 * (not renderToStaticMarkup) keeps the text-node markers hydration needs.
 */
export function render(): string {
  const value = { lang: 'uz' as const, t: dictionaries.uz, setLang: () => undefined };
  return renderToString(
    <I18nContext.Provider value={value}>
      <App />
    </I18nContext.Provider>,
  );
}
