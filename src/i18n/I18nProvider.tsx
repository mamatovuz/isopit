import { useCallback, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import type { Lang } from '../config/site';
import { dictionaries, LANGS } from './dictionaries';
import { I18nContext } from './context';

const STORAGE_KEY = 'isopit:lang';
const DEFAULT_LANG: Lang = 'uz';

/* A tiny external store so the pre-rendered (Uzbek) HTML hydrates cleanly:
   React renders the server snapshot ('uz') first, then the saved language. */
const listeners = new Set<() => void>();
let current: Lang | null = null;

function readInitialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl && (LANGS as string[]).includes(fromUrl)) return fromUrl as Lang;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && (LANGS as string[]).includes(saved)) return saved as Lang;
  } catch {
    // storage can be blocked (private mode) — fall back to the default language
  }
  return DEFAULT_LANG;
}

const getSnapshot = (): Lang => (current ??= readInitialLang());
const getServerSnapshot = (): Lang => DEFAULT_LANG;
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const t = dictionaries[lang];

  const setLang = useCallback((next: Lang) => {
    current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore — the choice just won't be remembered
    }
    listeners.forEach((l) => l());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  const value = useMemo(() => ({ lang, t, setLang }), [lang, t, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
