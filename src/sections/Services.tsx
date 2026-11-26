import { ArrowUpRight, Clock, MessagesSquare, ShoppingBag, Truck } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { OpenBadge } from '../components/OpenBadge';
import { RevealText } from '../components/RevealText';
import { SectionLabel } from '../components/SectionLabel';
import { TiltCard } from '../components/TiltCard';
import { site } from '../config/site';
import { useOpenStatus } from '../hooks/useOpenStatus';
import { useI18n } from '../i18n/context';
import { countUp, minutesToClock, pad2, playOnEnter, useMotion } from '../lib/animations';
import { CLOSE_MIN, OPEN_MIN } from '../lib/time';

const DAY = 24 * 60;

function CardHead({ icon: Icon, index }: { icon: LucideIcon; index: number }) {
  return (
    <div className="flex items-start justify-between">
      <span className="grid size-12 place-items-center border border-white/15 text-white transition-colors duration-300 group-hover:border-brand group-hover:text-brand-bright">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
      </span>
      <span className="font-display text-sm text-white/60">{pad2(index)}</span>
    </div>
  );
}

function CardBody({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <>
      <h3 className="mt-8 font-display text-[1.65rem] leading-[1.02] font-semibold uppercase md:text-3xl">
        {title}
      </h3>
      <p className="mt-3 max-w-md text-[0.95rem]/relaxed text-white/70">{text}</p>
      {children}
    </>
  );
}

function HoursRuler({ minutes, nowLabel }: { minutes: number; nowLabel: string }) {
  const left = (OPEN_MIN / DAY) * 100;
  const width = ((CLOSE_MIN - OPEN_MIN) / DAY) * 100;
  const now = (minutes / DAY) * 100;

  return (
    <div aria-hidden="true" className="relative mt-10 h-12">
      <div className="absolute inset-x-0 top-5 h-px bg-white/15" />
      {[0, 6, 12, 18, 24].map((h) => (
        <span
          key={h}
          className="absolute top-3 h-4 w-px bg-white/25"
          style={{ left: `${(h / 24) * 100}%` }}
        >
          <span className="absolute top-6 left-0 -translate-x-1/2 text-xs text-white/50 tabular-nums">
            {pad2(h)}
          </span>
        </span>
      ))}
      <div className="absolute top-[18px] h-[5px]" style={{ left: `${left}%`, width: `${width}%` }}>
        <div data-ruler-open className="size-full origin-left bg-brand" />
      </div>
      <span className="absolute top-0 h-10 w-px bg-white" style={{ left: `${now}%` }}>
        <span className="absolute -top-5 left-0 -translate-x-1/2 text-xs font-bold tracking-[0.18em] whitespace-nowrap text-white uppercase">
          {nowLabel}
        </span>
      </span>
    </div>
  );
}

export function Services() {
  const { t } = useI18n();
  const s = t.services;
  const root = useRef<HTMLElement>(null);
  const { minutes } = useOpenStatus();

  useMotion(
    ({ reduce, gsap }) => {
      const el = root.current;
      if (!el || reduce) return;
      const q = gsap.utils.selector(el);

      const items: Array<[Element, gsap.core.Animation]> = q('[data-card]').map((card, i) => [
        card,
        gsap.from(card, {
          y: 60,
          opacity: 0,
          duration: 1.1,
          delay: (i % 2) * 0.08,
          ease: 'expo.out',
          paused: true,
        }),
      ]);

      const hours = q('[data-hours]')[0];
      const [openEl] = q('[data-count-open]') as HTMLElement[];
      const [closeEl] = q('[data-count-close]') as HTMLElement[];
      const [daysEl] = q('[data-count-days]') as HTMLElement[];
      if (hours && openEl && closeEl && daysEl) {
        const counters = gsap
          .timeline({ paused: true, delay: 0.2 })
          .add(countUp(gsap, openEl, OPEN_MIN, minutesToClock, 1.4).play(), 0)
          .add(countUp(gsap, closeEl, CLOSE_MIN, minutesToClock, 1.8).play(), 0)
          .add(countUp(gsap, daysEl, 7, (v) => String(Math.round(v)), 1.2).play(), 0)
          .from(q('[data-ruler-open]'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' }, 0);
        items.push([hours, counters]);
      }

      const route = q('[data-route]')[0];
      if (route) {
        items.push([
          route,
          gsap.from(route, {
            strokeDashoffset: 1,
            duration: 1.8,
            ease: 'power2.inOut',
            paused: true,
          }),
        ]);
      }

      return playOnEnter(items);
    },
    { scope: root },
  );

  return (
    <section
      id="services"
      ref={root}
      aria-labelledby="services-title"
      className="relative border-t border-white/10 py-24 md:py-36"
    >
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="04">{s.label}</SectionLabel>
            <RevealText
              as="h2"
              id="services-title"
              text={s.title}
              className="mt-8 min-w-0 font-display text-[clamp(3rem,11vw,7rem)] leading-[0.88] font-bold [overflow-wrap:anywhere] uppercase lg:text-[clamp(3rem,7.8vw,7rem)]"
            />
            <p className="mt-6 max-w-sm text-base/relaxed text-white/70 md:text-lg/relaxed">
              {s.intro}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:col-span-8">
          {/* advice — tall card */}
          <div data-card className="md:row-span-2">
            <TiltCard className="h-full p-6 md:p-8">
              <div className="flex h-full flex-col">
                <CardHead icon={MessagesSquare} index={1} />
                <CardBody title={s.advice.title} text={s.advice.text} />
                <ul className="mt-auto pt-10">
                  {s.advice.goals.map((goal, i) => (
                    <li
                      key={goal}
                      className="flex items-baseline justify-between border-t border-white/10 py-3 font-display text-2xl uppercase md:text-[2rem]"
                    >
                      {goal}
                      <span className="text-xs text-white/50">{pad2(i + 1)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard>
          </div>

          {/* delivery */}
          <div data-card>
            <TiltCard className="h-full p-6 md:p-8">
              <CardHead icon={Truck} index={2} />
              <CardBody title={s.delivery.title} text={s.delivery.text}>
                <div aria-hidden="true" className="mt-8">
                  <svg viewBox="0 0 300 70" className="h-auto w-full overflow-visible">
                    <path
                      data-route
                      pathLength={1}
                      d="M8 52 C 70 52, 80 14, 140 18 S 220 58, 292 20"
                      fill="none"
                      stroke="var(--color-brand)"
                      strokeWidth="2"
                      strokeDasharray="1"
                      strokeDashoffset="0"
                    />
                    <circle cx="8" cy="52" r="5" fill="var(--color-brand)" />
                    {[
                      [140, 18],
                      [205, 44],
                      [292, 20],
                    ].map(([cx, cy]) => (
                      <circle key={cx} cx={cx} cy={cy} r="3.5" fill="#fff" />
                    ))}
                  </svg>
                  <div className="mt-3 flex justify-between text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
                    <span>{s.delivery.from}</span>
                    <span>{s.delivery.to}</span>
                  </div>
                </div>
              </CardBody>
            </TiltCard>
          </div>

          {/* ozon — whole card is a link */}
          <div data-card>
            <TiltCard className="h-full p-6 md:p-8">
              <CardHead icon={ShoppingBag} index={3} />
              <CardBody title={s.ozon.title} text={s.ozon.text}>
                <a
                  href={site.ozon.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="stretched-link mt-8 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-white uppercase"
                >
                  <span className="border-b border-brand pb-1">{s.ozon.link}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-brand-bright transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                  <span className="sr-only"> {t.a11y.newTab}</span>
                </a>
                <p
                  aria-hidden="true"
                  className="mt-6 font-display text-[clamp(3.5rem,9vw,5.5rem)] leading-[0.8] font-bold text-outline uppercase"
                >
                  {t.mobileBar.ozon}
                </p>
              </CardBody>
            </TiltCard>
          </div>

          {/* hours — wide card */}
          <div data-card data-hours className="md:col-span-2">
            <TiltCard className="p-6 md:p-8" max={3}>
              <CardHead icon={Clock} index={4} />
              <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
                <div className="md:col-span-7">
                  <h3 className="font-display text-[1.65rem] leading-[1.02] font-semibold uppercase md:text-3xl">
                    {s.hours.title}
                  </h3>
                  <p className="mt-3 max-w-md text-[0.95rem]/relaxed text-white/70">
                    {s.hours.text}
                  </p>
                  <OpenBadge className="mt-5" />
                </div>
                <div className="flex items-end gap-6 md:col-span-5 md:justify-end">
                  <p className="font-display leading-none">
                    <span
                      aria-hidden="true"
                      data-count-days
                      className="text-[clamp(4.5rem,12vw,7rem)] font-bold tabular-nums"
                    >
                      7
                    </span>
                    <span className="sr-only">7</span>
                    <span className="mt-2 block font-sans text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
                      {s.hours.days}
                    </span>
                  </p>
                </div>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
                    {s.hours.openLabel}
                  </dt>
                  <dd className="mt-1 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-none font-bold tabular-nums">
                    {/* the animated digits are visual; screen readers get the real time */}
                    <span aria-hidden="true" data-count-open>
                      {site.hours.open}
                    </span>
                    <span className="sr-only">{site.hours.open}</span>
                  </dd>
                </div>
                <div className="text-right">
                  <dt className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
                    {s.hours.closeLabel}
                  </dt>
                  <dd className="mt-1 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-none font-bold text-brand tabular-nums">
                    {/* the animated digits are visual; screen readers get the real time */}
                    <span aria-hidden="true" data-count-close>
                      {site.hours.close}
                    </span>
                    <span className="sr-only">{site.hours.close}</span>
                  </dd>
                </div>
              </dl>
              <HoursRuler minutes={minutes} nowLabel={s.hours.now} />
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
