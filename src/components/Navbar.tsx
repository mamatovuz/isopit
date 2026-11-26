import { Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useSyncExternalStore, type MouseEvent } from 'react';
import { primaryPhone, telHref } from '../config/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useI18n } from '../i18n/context';
import { scrollToId } from '../lib/animations';
import { cn } from '../lib/cn';
import { LogoMark } from './brand/LogoMark';
import { Wordmark } from './brand/Wordmark';
import { CtaLink } from './CtaLink';
import { LanguageSwitch } from './LanguageSwitch';
import { MobileMenu } from './MobileMenu';
import { NAV_IDS, type NavId } from './nav';

const isScrolled = () => window.scrollY > 24;
const subscribeScroll = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
};

interface NavbarProps {
  menuOpen: boolean;
  onMenuChange: (open: boolean) => void;
  /** Number of mounted sections (they mount progressively after the hero). */
  sectionsMounted: number;
}

export function Navbar({ menuOpen, onMenuChange, sectionsMounted }: NavbarProps) {
  const { t } = useI18n();
  const scrolled = useSyncExternalStore(subscribeScroll, isScrolled, () => false);
  const active = useActiveSection(NAV_IDS, sectionsMounted);
  const burger = useRef<HTMLButtonElement>(null);

  // The menu is hidden from lg up: rotating a tablet with it open must not leave
  // the page inert and scroll-locked.
  const wideNav = useMediaQuery('(min-width: 64rem)');
  useEffect(() => {
    if (wideNav && menuOpen) onMenuChange(false);
  }, [wideNav, menuOpen, onMenuChange]);

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToId(id);
  };

  const closeMenu = useCallback(() => {
    onMenuChange(false);
    burger.current?.focus();
  }, [onMenuChange]);

  const navigateFromMenu = useCallback(
    (id: NavId) => {
      onMenuChange(false);
      // wait until the page is no longer inert, then scroll + move focus
      window.setTimeout(() => scrollToId(id), 60);
    },
    [onMenuChange],
  );

  return (
    <header data-site-header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 z-[1] border-b border-white/10 bg-ink transition-opacity duration-500',
          scrolled || menuOpen ? 'opacity-100' : 'opacity-0',
        )}
      />

      <div className="relative z-10 container-x flex h-16 items-center justify-between gap-4 md:h-20">
        <a
          href="#top"
          onClick={go('top')}
          aria-label={t.a11y.home}
          className="-m-1 flex items-center gap-2.5 p-1"
        >
          <LogoMark className="h-9 w-auto md:h-11" />
          <Wordmark className="h-[17px] w-auto md:h-[21px]" />
        </a>

        <nav aria-label={t.a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-7 xl:gap-9">
            {NAV_IDS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={go(id)}
                  aria-current={active === id ? 'true' : undefined}
                  className="nav-link"
                >
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <LanguageSwitch />
          <div className="hidden md:block">
            <CtaLink href={telHref(primaryPhone)} icon={Phone} size="sm">
              {t.nav.call}
            </CtaLink>
          </div>
          <button
            ref={burger}
            type="button"
            className="burger lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => onMenuChange(!menuOpen)}
          >
            <span className="sr-only">{t.a11y.menu}</span>
            <span aria-hidden="true" data-line="1" className="burger-line" />
            <span aria-hidden="true" data-line="2" className="burger-line" />
          </button>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        links={NAV_IDS}
        onNavigate={navigateFromMenu}
        onRequestClose={closeMenu}
      />
    </header>
  );
}
