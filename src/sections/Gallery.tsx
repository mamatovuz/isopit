import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { RevealText } from '../components/RevealText';
import { SectionLabel } from '../components/SectionLabel';
import { productSize, products } from '../config/products';
import { site } from '../config/site';
import { useI18n } from '../i18n/context';
import { playOnEnter, prefersReducedMotion, useMotion } from '../lib/animations';

/**
 * "What's on the shelf": real product photos from the shop's Ozon listings in a
 * native horizontal scroll-snap row (swipe on phones, arrow buttons on desktop).
 */
export function Gallery() {
  const { t, lang } = useI18n();
  const g = t.gallery;
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLUListElement>(null);

  useMotion(
    ({ reduce, gsap }) => {
      const list = row.current;
      if (!list || reduce) return;
      const cards = list.querySelectorAll('[data-product]');
      const tween = gsap.from(cards, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.06,
        paused: true,
      });
      return playOnEnter([[list, tween]]);
    },
    { scope: root },
  );

  const scrollCards = (dir: 1 | -1) => {
    const list = row.current;
    if (!list) return;
    const card = list.querySelector<HTMLElement>('[data-product]');
    const step = card ? card.offsetWidth + 20 : list.clientWidth * 0.8;
    list.scrollBy({ left: dir * step * 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="shelf"
      ref={root}
      aria-labelledby="shelf-title"
      className="relative border-t border-white/10 py-24 md:py-32"
    >
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <SectionLabel index="03">{g.label}</SectionLabel>
          <RevealText
            as="h2"
            id="shelf-title"
            text={g.title}
            className="mt-6 min-w-0 font-display text-[clamp(2.5rem,8vw,6rem)] leading-[0.9] font-bold [overflow-wrap:anywhere] uppercase"
          />
          <p className="mt-4 max-w-md text-base/relaxed text-white/70">{g.note}</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" onClick={() => scrollCards(-1)} className="shelf-arrow">
            <ArrowLeft aria-hidden="true" className="size-5" />
            <span className="sr-only">{g.prev}</span>
          </button>
          <button type="button" onClick={() => scrollCards(1)} className="shelf-arrow">
            <ArrowRight aria-hidden="true" className="size-5" />
            <span className="sr-only">{g.next}</span>
          </button>
        </div>
      </div>

      <ul ref={row} aria-label={g.list} className="shelf-row mt-10 md:mt-14">
        {products.map((p) => {
          const size = productSize(p, lang);
          return (
            <li key={p.id} data-product className="shelf-card group">
              <a
                href={p.ozon}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-coal">
                  <img
                    src={`/products/${p.id}-400.webp`}
                    srcSet={`/products/${p.id}-400.webp 400w, /products/${p.id}-750.webp 750w`}
                    sizes="(min-width: 64rem) 19rem, (min-width: 40rem) 42vw, 72vw"
                    width={400}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt="" // the visible brand + name below describe it
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-3 left-3 bg-ink px-2 py-1 text-xs font-bold tracking-[0.16em] text-white uppercase">
                    {g.categories[p.category]}
                  </span>
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 border-x border-b border-white/10 p-4 transition-colors duration-300 group-hover:border-brand">
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-[0.18em] text-brand-bright uppercase">
                      {p.brand}
                    </p>
                    <h3 className="mt-1 font-display text-xl leading-tight font-semibold uppercase">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/60">{size}</p>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-1 size-5 shrink-0 text-white/60 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand-bright"
                  />
                </div>
                <span className="sr-only">
                  {' '}
                  — {g.view} {t.a11y.newTab}
                </span>
              </a>
            </li>
          );
        })}
        <li data-product className="shelf-card">
          <a
            href={site.ozon.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full min-h-72 flex-col justify-between bg-brand p-6 transition-colors duration-300 hover:bg-white hover:text-ink"
          >
            <ArrowUpRight
              aria-hidden="true"
              className="size-10 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
            <span>
              <span className="block font-display text-4xl leading-none font-bold uppercase">
                {g.all}
              </span>
              <span className="mt-2 block text-sm font-semibold">{g.allNote}</span>
              <span className="sr-only"> {t.a11y.newTab}</span>
            </span>
          </a>
        </li>
      </ul>
    </section>
  );
}
