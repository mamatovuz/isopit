import { Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';
import { pad2, setScrollLocked, useMotion } from '../lib/animations';
import type { NavId } from './nav';
import { OpenBadge } from './OpenBadge';

interface MobileMenuProps {
  open: boolean;
  links: readonly NavId[];
  onNavigate: (id: NavId) => void;
  onRequestClose: () => void;
}

/** Full-screen menu for phones/tablets. Slides down, links rise one by one. */
export function MobileMenu({ open, links, onNavigate, onRequestClose }: MobileMenuProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(open);
  // The timeline is only built once the menu is opened for the first time.
  const [armed, setArmed] = useState(open);
  if (open && !armed) setArmed(true);

  useMotion(
    ({ reduce, gsap }) => {
      const el = ref.current;
      if (!el || !armed) return;
      // Closed state. Visibility is switched by the timeline itself (not by an
      // opacity fade), so links are focusable from the very first frame.
      gsap.set(el, { visibility: 'hidden', opacity: reduce ? 0 : 1, yPercent: reduce ? 0 : -100 });
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.set(el, { visibility: 'visible' }, 0);
      if (reduce) {
        tl.to(el, { opacity: 1, duration: 0.15, ease: 'none' }, 0);
      } else {
        tl.to(el, { yPercent: 0, duration: 0.75, ease: 'power4.inOut' }, 0)
          .fromTo(
            el.querySelectorAll('[data-menu-item]'),
            { yPercent: 115 },
            { yPercent: 0, duration: 0.9, stagger: 0.055 },
            '-=0.3',
          )
          .fromTo(
            el.querySelectorAll('[data-menu-fade]'),
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 },
            '-=0.7',
          );
      }
      timeline.current = tl;
      // Opened while the animation runtime was still loading: jump to the open state.
      if (openRef.current) tl.progress(1);
      return () => {
        timeline.current = null;
      };
    },
    // built synchronously on first open when the runtime is there (no queue wait)
    { scope: ref, dependencies: [armed], immediate: true },
  );

  useEffect(() => {
    openRef.current = open;
    // No timeline yet (runtime still loading): [data-open] shows the menu without
    // animation, and the setup jumps to the open state when it runs.
    const tl = timeline.current;
    if (open) {
      tl?.timeScale(1).play();
    } else {
      tl?.timeScale(1.8).reverse();
    }
    setScrollLocked(open);
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      ref.current?.querySelector<HTMLElement>('a[href]')?.focus();
    }, 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onRequestClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onRequestClose]);

  return (
    <div
      id="mobile-menu"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t.a11y.menu}
      data-open={open ? 'true' : undefined}
      data-lenis-prevent
      className="invisible fixed inset-0 z-0 flex flex-col overflow-y-auto bg-ink pt-20 lg:hidden"
    >
      {/* contents are rendered on first open only (fewer nodes at startup) */}
      {armed ? (
        <>
          <nav aria-label={t.a11y.mainNav} className="container-x flex-1">
            <ol className="border-t border-white/10">
              {links.map((id, i) => (
                <li key={id} className="border-b border-white/10">
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(id);
                    }}
                    className="group flex items-baseline gap-4 py-3.5"
                  >
                    <span className="font-display text-sm text-brand-bright">{pad2(i + 1)}</span>
                    <span className="reveal-mask">
                      <span
                        data-menu-item
                        className="block font-display text-[clamp(2.4rem,11vw,4.5rem)] leading-none font-bold uppercase transition-colors group-hover:text-brand-bright"
                      >
                        {t.nav[id]}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="container-x space-y-5 pt-8 pb-10">
            <div data-menu-fade className="flex flex-col gap-1.5">
              {site.phones.map((phone) => (
                <a
                  key={phone.e164}
                  href={telHref(phone)}
                  className="inline-flex items-center gap-3 py-1 font-display text-2xl tracking-wide"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 text-brand-bright"
                    strokeWidth={2.2}
                  />
                  {phone.label}
                </a>
              ))}
            </div>
            <div data-menu-fade>
              <OpenBadge />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
