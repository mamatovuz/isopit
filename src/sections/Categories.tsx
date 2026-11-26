import { useRef, type CSSProperties } from 'react';
import { SectionLabel } from '../components/SectionLabel';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useI18n } from '../i18n/context';
import { MQ, pad2, useMotion } from '../lib/animations';

/**
 * "What we sell": a pinned stage where categories replace each other on scroll
 * (01/06 → 06/06). With reduced motion it becomes a plain list.
 */
export function Categories() {
  const reduce = useMediaQuery(MQ.reduce);
  // landscape phones / heavy zoom: a fixed-height pinned stage would clip content
  const short = useMediaQuery('(max-height: 32.5rem)');
  return reduce || short ? <CategoriesList /> : <CategoriesPinned />;
}

function Dial({ count }: { count: number }) {
  return (
    <div aria-hidden="true" className="dial pointer-events-none absolute top-1/2 left-1/2">
      <span className="absolute top-0 left-1/2 z-10 h-[6%] w-[2px] -translate-x-1/2 -translate-y-[40%] bg-brand" />
      <div data-dial className="size-full">
        <svg viewBox="0 0 200 200" className="size-full overflow-visible">
          <circle
            cx="100"
            cy="100"
            r="98"
            fill="none"
            stroke="rgb(255 255 255 / 0.12)"
            strokeWidth="0.35"
          />
          <circle
            cx="100"
            cy="100"
            r="91"
            fill="none"
            stroke="rgb(255 255 255 / 0.16)"
            strokeWidth="3"
            strokeDasharray="0.35 2.5"
          />
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`rotate(${(i / count) * 360} 100 100)`}>
              <line
                x1="100"
                y1="2"
                x2="100"
                y2="14"
                stroke="rgb(255 255 255 / 0.45)"
                strokeWidth="0.6"
              />
              <text
                x="100"
                y="24"
                textAnchor="middle"
                fontSize="5.5"
                fill="rgb(255 255 255 / 0.55)"
                fontFamily="var(--font-display)"
              >
                {pad2(i + 1)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function CategoriesPinned() {
  const { t } = useI18n();
  const items = t.products.items;
  const count = items.length;
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const stage = q('[data-stage]')[0];
      const names = q('[data-name]');
      const subs = q('[data-sub]');
      const descs = q('[data-desc]');
      const fills = q('[data-seg-fill]');
      const counter = q('[data-counter]');
      const dial = q('[data-dial]');

      // Start from a clean slate: if a previous run (StrictMode, a media-query flip)
      // left inline transforms behind, GSAP would read them back as pixel offsets.
      gsap.set([...names, ...subs, ...descs, ...fills, ...counter, ...dial], {
        clearProps: 'transform,opacity,visibility',
      });
      gsap.set(names.slice(1), { yPercent: 115 });
      stage.setAttribute('data-ready', '');
      gsap.set(subs.slice(1), { autoAlpha: 0, y: 12 });
      gsap.set(descs.slice(1), { autoAlpha: 0, y: 32 });
      gsap.set(fills.slice(1), { scaleX: 0 });

      // Entrance when the section arrives. It moves the *wrapper* of the names,
      // never a name itself, so it can't fight the scrubbed timeline below.
      gsap.from(q('[data-names-enter]'), {
        yPercent: 100,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
      });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut', force3D: true },
        // The stage is pinned by CSS (position: sticky inside a section that already
        // has its final height), so creating this never shifts the page. GSAP only
        // scrubs the content against the section's scroll progress.
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      for (let i = 1; i < count; i++) {
        const at = i - 1 + 0.3; // leaves a short "hold" between categories
        tl.to(names[i - 1], { yPercent: -115, duration: 0.6 }, at)
          .fromTo(names[i], { yPercent: 115 }, { yPercent: 0, duration: 0.6 }, at + 0.12)
          .to(subs[i - 1], { autoAlpha: 0, y: -12, duration: 0.3 }, at)
          .fromTo(
            subs[i],
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.35 },
            at + 0.35,
          )
          .to(descs[i - 1], { autoAlpha: 0, y: -24, duration: 0.35 }, at)
          .fromTo(
            descs[i],
            { autoAlpha: 0, y: 32 },
            { autoAlpha: 1, y: 0, duration: 0.45 },
            at + 0.3,
          )
          .to(counter, { yPercent: (-100 / count) * i, duration: 0.6 }, at)
          .to(dial, { rotation: (-360 / count) * i, duration: 0.75 }, at)
          .fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, at);
      }
      tl.to({}, { duration: 0.3 });
      return () => stage.removeAttribute('data-ready');
    },
    { scope: root },
  );

  return (
    <section
      id="products"
      ref={root}
      aria-labelledby="products-title"
      className="cat-track relative"
      style={{ '--count': count } as CSSProperties}
    >
      <div data-stage className="cat-stage flex flex-col overflow-hidden pt-16 md:pt-20">
        <div className="container-x flex min-h-0 flex-1 flex-col pt-5 pb-[5.25rem] md:py-8">
          {/* top bar */}
          <div>
            <div className="flex items-center justify-between gap-6">
              <SectionLabel index="02">{t.products.label}</SectionLabel>
              <ol aria-hidden="true" className="flex gap-1.5">
                {items.map((item, i) => (
                  <li
                    key={item.id}
                    className="relative h-[3px] w-4 overflow-hidden bg-white/15 md:w-10"
                  >
                    <span
                      data-seg-fill
                      className="absolute inset-0 origin-left bg-brand"
                      style={i === 0 ? undefined : { transform: 'scaleX(0)' }}
                    />
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-3 flex items-start justify-between gap-6">
              <h2
                id="products-title"
                className="font-display text-2xl font-semibold uppercase md:text-4xl"
              >
                {t.products.title}
              </h2>
              <p className="hidden max-w-[15rem] pt-1 text-right text-xs leading-relaxed text-white/60 md:block">
                {t.products.note}
              </p>
            </div>
          </div>

          {/* Screen readers get the full list here; the animated stage is visual only. */}
          <ul className="sr-only">
            {items.map((item) => (
              <li key={item.id}>
                {item.name}. {item.text} {item.tags.join(', ')}.
              </li>
            ))}
          </ul>

          {/* name + dial */}
          <div
            aria-hidden="true"
            className="relative flex min-h-0 flex-1 items-center justify-center"
          >
            <Dial count={count} />
            <div className="relative w-full text-center">
              <div className="cat-mask">
                <div data-names-enter className="stack">
                  {items.map((item) => (
                    <p
                      key={item.id}
                      data-name
                      className="cat-name"
                      style={{ '--len': item.display.length } as CSSProperties}
                    >
                      {item.display}
                    </p>
                  ))}
                </div>
              </div>
              <div className="mt-2 stack md:mt-4">
                {items.map((item) => (
                  <p
                    key={item.id}
                    data-sub
                    className="text-xs font-semibold tracking-[0.3em] text-white/70 uppercase md:text-sm"
                  >
                    {item.name}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* counter + description */}
          <div aria-hidden="true" className="grid items-end gap-5 md:grid-cols-12 md:gap-8">
            <div className="flex items-end gap-2 md:col-span-5">
              <div className="counter-mask font-display text-[clamp(4rem,13vw,9.5rem)] font-bold">
                <div data-counter>
                  {items.map((item, i) => (
                    <div key={item.id} className="counter-line">
                      {pad2(i + 1)}
                    </div>
                  ))}
                </div>
              </div>
              <span className="mb-[0.35em] font-display text-xl text-white/60 md:text-3xl">
                /{pad2(count)}
              </span>
            </div>
            <div className="stack md:col-span-6 md:col-start-7">
              {items.map((item) => (
                <div key={item.id} data-desc>
                  <p className="text-xs font-bold tracking-[0.24em] text-brand-bright uppercase">
                    {t.products.whyLabel}
                  </p>
                  <p className="mt-2 text-[0.95rem]/relaxed text-white/85 md:text-lg/relaxed">
                    {item.text}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2 md:mt-4">
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="border border-white/20 px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-white/75 uppercase"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Reduced-motion fallback: same content, no pinning or animation. */
function CategoriesList() {
  const { t } = useI18n();
  const items = t.products.items;

  return (
    <section id="products" aria-labelledby="products-title" className="relative py-24 md:py-32">
      <div className="container-x">
        <SectionLabel index="02">{t.products.label}</SectionLabel>
        <h2
          id="products-title"
          className="mt-6 font-display text-[clamp(2.75rem,9vw,7rem)] leading-[0.9] font-bold uppercase"
        >
          {t.products.title}
        </h2>
        <p className="mt-4 max-w-md text-white/70">{t.products.note}</p>
        <ol className="mt-12 border-b border-white/10">
          {items.map((item, i) => (
            <li
              key={item.id}
              className="grid gap-4 border-t border-white/10 py-8 md:grid-cols-12 md:items-baseline"
            >
              <span className="font-display text-xl text-brand-bright md:col-span-1">
                {pad2(i + 1)}
              </span>
              <h3 className="font-display text-[clamp(2.25rem,8vw,5rem)] leading-none font-bold uppercase md:col-span-5">
                {item.display}
                <span className="mt-2 block font-sans text-xs font-semibold tracking-[0.24em] text-white/70">
                  {item.name}
                </span>
              </h3>
              <div className="md:col-span-6">
                <p className="text-lg/relaxed text-white/80">{item.text}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="border border-white/20 px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-white/75 uppercase"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
