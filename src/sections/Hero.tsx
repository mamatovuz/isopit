import { ArrowDown, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { useRef } from 'react';
import {
  SILHOUETTE_RED,
  SILHOUETTE_VIEWBOX,
  SILHOUETTE_WHITE,
} from '../components/brand/logo-paths';
import { CtaLink } from '../components/CtaLink';
import { OpenBadge } from '../components/OpenBadge';
import { RevealText } from '../components/RevealText';
import { primaryPhone, site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';
import { fmt } from '../i18n/dictionaries';
import { scrollToId, useMotion } from '../lib/animations';

const TITLE_WORDS = site.name.toUpperCase().split(' '); // ["ISO", "PIT"]

export function Hero() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ reduce, gsap }) => {
      const el = root.current;
      if (!el || reduce) return;
      const q = gsap.utils.selector(el);

      // JS arrived late: the static hero is already showing — don't hide it again.
      if (!document.documentElement.classList.contains('js-intro')) {
        el.removeAttribute('data-intro');
        return;
      }

      // 1) Intro: red figure slides in from behind, white figure steps forward,
      //    "ISO PIT" letters rise one by one. Start values repeat the CSS start
      //    state ([data-intro='pending']), so handing over causes no flash.
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      intro
        .fromTo(
          q('[data-rule]'),
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: '0% 50%', duration: 1.4, ease: 'expo.inOut' },
          0,
        )
        .fromTo(
          q('[data-sil="red"]'),
          { xPercent: -18, yPercent: 6, rotation: -5, autoAlpha: 0 },
          {
            xPercent: 0,
            yPercent: 0,
            rotation: 0,
            autoAlpha: 1,
            duration: 1.6,
            transformOrigin: '50% 100%',
          },
          0.05,
        )
        .fromTo(
          q('[data-sil="white"]'),
          { yPercent: 14, scale: 1.12, autoAlpha: 0 },
          { yPercent: 0, scale: 1, autoAlpha: 1, duration: 1.5, transformOrigin: '50% 100%' },
          0.4,
        )
        .fromTo(
          q('[data-title-unit]'),
          { y: 0, yPercent: 120 },
          { yPercent: 0, duration: 1.2, stagger: 0.07 },
          0.15,
        )
        .fromTo(
          q('[data-slogan] [data-unit]'),
          { y: 0, yPercent: 118 },
          { yPercent: 0, duration: 1.05, stagger: 0.05 },
          0.55,
        )
        .fromTo(
          q('[data-fade]'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.06 },
          0.8,
        );
      // inline start values are in place now — drop the CSS start state
      el.removeAttribute('data-intro');
      intro.play();
    },
    // built right after first paint, ahead of every other deferred job
    { scope: root, first: true },
  );

  useMotion(
    ({ reduce, fine, gsap }) => {
      const el = root.current;
      if (!el || reduce) return;
      const q = gsap.utils.selector(el);

      // Scroll-out: layers drift at different speeds, so the red figure
      // peeks out behind the white one like a motion echo.
      gsap
        .timeline({
          defaults: { ease: 'none', force3D: true },
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
        .to(q('[data-par="red"]'), { yPercent: -3 }, 0)
        .to(q('[data-par="white"]'), { yPercent: -11 }, 0)
        .to(q('[data-title-row]'), { yPercent: 22 }, 0);

      // Desktop: figures follow the mouse with depth.
      if (!fine) return;
      const layers = [
        { el: q('[data-mouse="red"]')[0], depth: 14 },
        { el: q('[data-mouse="white"]')[0], depth: 30 },
      ].map(({ el: layer, depth }) => ({
        depth,
        x: gsap.quickTo(layer, 'x', { duration: 1.1, ease: 'power3' }),
        y: gsap.quickTo(layer, 'y', { duration: 1.1, ease: 'power3' }),
      }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        for (const layer of layers) {
          layer.x(nx * layer.depth);
          layer.y(ny * layer.depth * 0.6);
        }
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    },
    { scope: root, watch: ['fine'] },
  );

  return (
    <section
      id="top"
      ref={root}
      data-intro="pending"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-16 md:pt-20"
    >
      {/* soft red stage light behind the figures */}
      <div aria-hidden="true" className="hero-light" />

      <div className="hero-grid relative container-x">
        {/* meta row */}
        <div className="relative flex items-center justify-between gap-4 py-4 text-xs font-semibold tracking-[0.12em] text-white/70 uppercase [grid-area:meta] sm:tracking-[0.22em] md:text-xs">
          <span data-fade className="max-sm:hidden">
            {t.hero.eyebrow}
          </span>
          <span data-fade className="flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-3.5 text-brand-bright" strokeWidth={2.2} />
            {t.hero.place}
          </span>
          <span
            aria-hidden="true"
            data-rule
            className="absolute inset-x-0 bottom-0 h-px bg-white/15"
          >
            <span className="absolute top-0 left-0 h-px w-16 bg-brand md:w-28" />
          </span>
        </div>

        {/* silhouettes */}
        <div aria-hidden="true" className="hero-figure [grid-area:figure]">
          <div data-mouse="red" className="absolute inset-0">
            <div data-par="red" className="absolute inset-0">
              <svg
                data-sil="red"
                viewBox={SILHOUETTE_VIEWBOX}
                className="absolute inset-0 size-full"
              >
                <path fill="var(--color-brand)" fillRule="evenodd" d={SILHOUETTE_RED} />
              </svg>
            </div>
          </div>
          <div data-mouse="white" className="absolute inset-0">
            <div data-par="white" className="absolute inset-0">
              <svg
                data-sil="white"
                viewBox={SILHOUETTE_VIEWBOX}
                className="absolute inset-0 size-full"
              >
                <path fill="#fff" fillRule="evenodd" d={SILHOUETTE_WHITE} />
              </svg>
            </div>
          </div>
        </div>

        {/* giant title + side column (beside the title on desktop, below it on phones) */}
        <div className="relative z-10 [grid-area:title] lg:flex lg:items-end lg:justify-between lg:gap-10 lg:pb-8">
          <h1 id="hero-title" className="hero-title">
            <span className="sr-only">{t.hero.srTitle}</span>
            <span aria-hidden="true" data-title-row className="flex items-end gap-[0.16em]">
              {TITLE_WORDS.map((word, w) => (
                <span key={word} className={w === 1 ? 'reveal-mask text-brand' : 'reveal-mask'}>
                  {Array.from(word).map((ch, i) => (
                    <span key={i} data-title-unit className="reveal-unit">
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 py-4 lg:mb-[0.4rem] lg:w-[15rem] lg:shrink-0 lg:flex-col lg:items-start lg:justify-end lg:gap-y-5 lg:border-t-0 lg:border-l lg:py-1 lg:pl-6 xl:w-[17rem]">
            <p
              data-fade
              className="text-xs font-bold tracking-[0.3em] text-brand-bright uppercase md:text-sm"
            >
              {t.hero.tagline}
            </p>
            <p
              data-fade
              className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:flex-col lg:items-start"
            >
              <OpenBadge compact />
              <span className="text-sm text-white/65">
                {fmt(t.hero.hours, { open: site.hours.open, close: site.hours.close })}
              </span>
            </p>
            <a
              data-fade
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('about');
              }}
              className="hidden items-center gap-2 py-2 text-xs font-semibold tracking-[0.22em] text-white/70 uppercase transition-colors hover:text-white md:inline-flex"
            >
              {t.hero.scroll}
              <ArrowDown aria-hidden="true" className="nudge size-4 text-brand-bright" />
            </a>
          </div>
        </div>

        {/* copy + CTAs */}
        <div className="flex flex-col gap-6 pt-6 pb-10 [grid-area:copy] lg:justify-center lg:pt-4 lg:pb-12">
          <div data-slogan>
            <RevealText
              as="p"
              mode="manual"
              text={t.hero.slogan}
              className="font-display text-[clamp(2.25rem,9.5vw,3.25rem)] leading-[0.95] font-semibold uppercase lg:text-[clamp(2.75rem,4.3vw,4.6rem)]"
            />
          </div>
          {/* Not animated on purpose: it is the LCP element, so it must paint immediately. */}
          <p className="max-w-[34rem] text-base/relaxed text-white/75 md:text-lg/relaxed">
            {t.hero.lead}
          </p>
          <div data-fade className="flex flex-wrap gap-3">
            <CtaLink href={telHref(primaryPhone)} icon={Phone} size="lg">
              {t.hero.ctaCall}
            </CtaLink>
            <CtaLink href={site.ozon.url} external variant="outline" icon={ShoppingBag} size="lg">
              {t.hero.ctaOzon}
            </CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
