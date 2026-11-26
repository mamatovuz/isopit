import { Pause, Play } from 'lucide-react';
import { Fragment, useRef, useState } from 'react';
import { site } from '../config/site';
import { useI18n } from '../i18n/context';
import { fmt } from '../i18n/dictionaries';
import { useMotion } from '../lib/animations';

const COPIES = 2; // per half — keeps each half wider than very wide screens

function Track({ items, outlined }: { items: string[]; outlined?: boolean }) {
  const half = (key: string) => (
    <div key={key} className="flex shrink-0 items-center">
      {Array.from({ length: COPIES }, (_, c) => (
        <Fragment key={c}>
          {items.map((item, i) => (
            <span key={`${c}-${i}`} className="flex items-center">
              <span className={outlined ? 'text-outline' : undefined}>{item}</span>
              <span className={outlined ? 'marquee-sep bg-brand' : 'marquee-sep bg-ink'} />
            </span>
          ))}
        </Fragment>
      ))}
    </div>
  );
  return [half('a'), half('b')];
}

/**
 * Two crossing tapes; they speed up with scroll velocity and follow scroll
 * direction. A pause button satisfies WCAG 2.2.2 (moving content can be stopped).
 */
export function Marquee() {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const hours = { open: site.hours.open, close: site.hours.close };
  const secondary = t.marquee.secondary.map((s) => fmt(s, hours));

  useMotion(
    ({ reduce, gsap, ScrollTrigger }) => {
      const el = root.current;
      if (!el || reduce || paused) return;
      const q = gsap.utils.selector(el);

      const a = gsap.fromTo(
        q('[data-track="a"]'),
        { xPercent: 0 },
        { xPercent: -50, duration: 28, ease: 'none', repeat: -1, paused: true, force3D: true },
      );
      const b = gsap.fromTo(
        q('[data-track="b"]'),
        { xPercent: -50 },
        { xPercent: 0, duration: 34, ease: 'none', repeat: -1, paused: true, force3D: true },
      );
      const tweens = [a, b];
      // leave room to run "backwards" when the user scrolls up
      tweens.forEach((tw) => tw.totalTime(tw.duration() * 400));

      // Speed is plain numbers eased on the ticker — no tweens created per scroll event.
      let dir = 1;
      let target = 1;
      let current = 1;
      const tick = () => {
        target += (dir - target) * 0.04; // relax back to cruising speed
        current += (target - current) * 0.12;
        tweens.forEach((tw) => tw.timeScale(current));
      };

      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          tweens.forEach((tw) => tw.paused(!self.isActive));
          if (self.isActive) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        },
        onUpdate: (self) => {
          dir = self.direction;
          const next = gsap.utils.clamp(1, 7, 1 + Math.abs(self.getVelocity()) / 320) * dir;
          if (Math.abs(next) > Math.abs(target) || Math.sign(next) !== Math.sign(target)) {
            target = next;
          }
        },
      });
      return () => gsap.ticker.remove(tick);
    },
    { scope: root, dependencies: [paused] },
  );

  return (
    <div className="relative">
      <div
        ref={root}
        role="img"
        aria-label={t.marquee.label + ': ' + t.marquee.primary.join(', ')}
        className="relative overflow-hidden py-16 md:py-28"
      >
        <div className="relative z-10 -mx-[5vw] -rotate-[2.5deg] bg-brand py-3 md:py-5">
          <div aria-hidden="true" data-track="a" className="marquee-text flex w-max text-ink">
            <Track items={t.marquee.primary} />
          </div>
        </div>
        <div className="relative -mx-[5vw] -mt-3 rotate-[1.5deg] border-y border-white/15 bg-ink py-3 md:-mt-5 md:py-5">
          <div aria-hidden="true" data-track="b" className="marquee-text flex w-max">
            <Track items={secondary} outlined />
          </div>
        </div>
      </div>
      <div className="relative container-x -mt-12 flex justify-end motion-reduce:hidden md:-mt-20">
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="relative z-20 grid size-11 place-items-center border border-white/20 text-white/80 transition-colors hover:border-white hover:text-white"
        >
          <span className="sr-only">{t.marquee.pause}</span>
          {paused ? (
            <Play aria-hidden="true" className="size-4" />
          ) : (
            <Pause aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
    </div>
  );
}
