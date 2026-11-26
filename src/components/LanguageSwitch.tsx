import { useI18n } from '../i18n/context';
import { LANGS } from '../i18n/dictionaries';
import { cn } from '../lib/cn';

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.a11y.language}
      className={cn('flex border border-white/20 text-xs font-bold', className)}
    >
      {LANGS.map((code) => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            onClick={() => setLang(code)}
            className={cn(
              'min-h-10 min-w-11 px-2.5 tracking-[0.14em] uppercase transition-colors duration-300',
              active ? 'bg-white text-ink' : 'text-white/70 hover:text-white',
            )}
          >
            {code}
            {/* system font: an invisible label shouldn't download the Cyrillic web-font subset */}
            <span className="sr-only font-[sans-serif]"> — {t.a11y.langNames[code]}</span>
          </button>
        );
      })}
    </div>
  );
}
