import { useRef } from 'react';
import { RevealText } from '../components/RevealText';
import { SectionLabel } from '../components/SectionLabel';
import { site } from '../config/site';
import { useI18n } from '../i18n/context';
import { pad2, playOnEnter, useMotion } from '../lib/animations';

export function About() {
  const { t, lang } = useI18n();
  const root = useRef<HTMLElement>(null);
  const addr = site.address[lang];

  useMotion(
    ({ reduce, gsap }) => {
      const el = root.current;
      if (!el || reduce) return;
      const q = gsap.utils.selector(el);

      // paragraphs + stamp fade up (IntersectionObserver — no forced layout)
      const fades: Array<[Element, gsap.core.Animation]> = q('[data-up]').map((node) => [
        node,
        gsap.from(node, { y: 40, opacity: 0, duration: 1.1, paused: true }),
      ]);

      // audience words: outlined → filled with a horizontal wipe (transform-only)
      q('[data-wipe]').forEach((row) => {
        const outer = row.querySelector('[data-wipe-outer]');
        const inner = row.querySelector('[data-wipe-inner]');
        if (!outer || !inner) return;
        const tl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: { trigger: row, start: 'top 82%', end: 'top 42%', scrub: 0.6 },
        });
        tl.fromTo(outer, { xPercent: -101 }, { xPercent: 0, ease: 'none' }, 0).fromTo(
          inner,
          { xPercent: 101 },
          { xPercent: 0, ease: 'none' },
          0,
        );
      });

      // principle rules draw in
      const principles = q('[data-principles]')[0];
      const lines = gsap.from(q('[data-principle-line]'), {
        scaleX: 0,
        transformOrigin: '0% 50%',
        duration: 1.2,
        ease: 'expo.inOut',
        stagger: 0.12,
        paused: true,
      });

      return playOnEnter(principles ? [...fades, [principles, lines]] : fades);
    },
    { scope: root },
  );

  return (
    <section
      id="about"
      ref={root}
      aria-labelledby="about-title"
      className="relative py-24 md:py-36 lg:py-44"
    >
      <div className="container-x">
        <SectionLabel index="01">{t.about.label}</SectionLabel>

        <h2
          id="about-title"
          className="mt-8 font-display text-[clamp(3rem,12.5vw,11.5rem)] leading-[0.86] font-bold tracking-[-0.01em] uppercase md:mt-12"
        >
          <RevealText text={t.about.titleA} className="block" />
          <RevealText text={t.about.titleB} className="block text-brand md:pl-[12vw]" delay={0.1} />
        </h2>

        <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
          <div data-up className="md:col-span-4 lg:col-span-3">
            <div className="flex gap-4 border-l-2 border-brand pl-4">
              <p className="text-xs leading-relaxed font-semibold tracking-[0.2em] text-white/70 uppercase">
                {addr.district} · {addr.street}
                <br />
                {addr.landmark}
                <br />
                <span className="text-white/60 tabular-nums">
                  {site.geo.lat.toFixed(4)}° N · {site.geo.lng.toFixed(4)}° E
                </span>
              </p>
            </div>
          </div>
          <div className="space-y-6 text-lg/relaxed text-white/80 md:col-span-7 md:col-start-6 md:text-xl/relaxed">
            <p data-up>{t.about.p1}</p>
            <p data-up>{t.about.p2}</p>
          </div>
        </div>

        {/* who it's for */}
        <div className="mt-24 md:mt-36">
          <p className="text-xs font-semibold tracking-[0.22em] text-white/60 uppercase">
            {t.about.audienceLabel}
          </p>
          <ol className="mt-6 border-b border-white/10">
            {t.about.audience.map((item, i) => (
              <li
                key={i}
                data-wipe
                className="grid items-end gap-x-6 gap-y-3 border-t border-white/10 py-6 md:grid-cols-12 md:py-8"
              >
                <span className="font-display text-sm text-brand-bright md:col-span-1">
                  {pad2(i + 1)}
                </span>
                <h3 className="relative min-w-0 font-display text-[clamp(2.6rem,12vw,9.5rem)] leading-[0.85] font-bold [overflow-wrap:anywhere] uppercase md:col-span-8 md:text-[clamp(2.6rem,8.2vw,8rem)]">
                  <span className="block text-outline">{item.title}</span>
                  <span
                    aria-hidden="true"
                    data-wipe-outer
                    className="absolute inset-0 overflow-hidden"
                  >
                    <span data-wipe-inner className="block">
                      {item.title}
                    </span>
                  </span>
                </h3>
                <p className="max-w-sm text-base/relaxed text-white/70 md:col-span-3 md:pb-3">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* principles */}
        <ul data-principles className="mt-16 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
          {t.about.principles.map((p, i) => (
            <li key={i} className="pt-5">
              <span aria-hidden="true" data-principle-line className="mb-5 block h-px bg-white/20">
                <span className="block h-px w-10 bg-brand" />
              </span>
              <p className="flex items-baseline gap-3 font-display text-2xl font-medium uppercase md:text-3xl">
                <span className="text-sm text-brand-bright">/{pad2(i + 1)}</span>
                {p}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
