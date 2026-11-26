import { Phone, ShoppingBag } from 'lucide-react';
import { primaryPhone, site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';

/** Always-visible call / Ozon bar on phones. */
export function MobileActionBar() {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t.a11y.quickActions}
      className="mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink px-3 pt-2 md:hidden"
    >
      <div className="grid grid-cols-2 gap-2">
        <a href={telHref(primaryPhone)} className="btn btn-primary btn-md w-full">
          <span className="btn-fill" aria-hidden="true" />
          <Phone aria-hidden="true" className="relative size-4" strokeWidth={2.2} />
          <span className="relative">{t.mobileBar.call}</span>
        </a>
        <a
          href={site.ozon.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-md w-full"
        >
          <span className="btn-fill" aria-hidden="true" />
          <ShoppingBag aria-hidden="true" className="relative size-4" strokeWidth={2.2} />
          <span className="relative">{t.mobileBar.ozon}</span>
          <span className="sr-only"> {t.a11y.newTab}</span>
        </a>
      </div>
    </nav>
  );
}
