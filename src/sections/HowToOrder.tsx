import { MapPin, Phone, ShoppingBag, Truck } from 'lucide-react';
import { useRef } from 'react';
import { CtaLink } from '../components/CtaLink';
import { RevealText } from '../components/RevealText';
import { SectionLabel } from '../components/SectionLabel';
import { primaryPhone, site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';
import { pad2, playOnEnter, useMotion } from '../lib/animations';

const STEP_ICONS = [Phone, MapPin, Truck];

// A pulse line: flat through each step node, a heartbeat spike between them.
const PULSE_PATH =
  'M0 30 H190 L205 30 L218 6 L232 54 L246 14 L258 30 H600 L615 30 L628 6 L642 54 L656 14 L668 30 H1200';

export function HowToOrder() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ reduce, desktop, gsap }) => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const nodes = q('[data-node]');

      if (reduce) {
        nodes.forEach((n) => n.classList.add('is-active'));
        return;
      }

      const list = q('[data-steps]')[0];
      const thresholds = [0.02, 0.38, 0.74];
      // only the line that is actually displayed (pulse on desktop, rail on mobile)
      const line = desktop
        ? gsap.fromTo(
            q('[data-pulse]'),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, ease: 'none' },
          )
        : gsap.fromTo(q('[data-vline]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', force3D: true });
      gsap
        .timeline({
          scrollTrigger: {
            trigger: list,
            start: 'top 75%',
            end: 'bottom 55%',
            scrub: 0.6,
            onUpdate: (self) => {
              nodes.forEach((n, i) =>
                n.classList.toggle('is-active', self.progress >= thresholds[i]),
              );
            },
          },
        })
        .add(line, 0);

      return playOnEnter(
        q('[data-step]').map((step, i) => [
          step,
          gsap.from(step.querySelectorAll('[data-step-fade]'), {
            y: 30,
            opacity: 0,
            duration: 1,
            stagger: 0.08,
            delay: i * 0.08,
            paused: true,
          }),
        ]),
      );
    },
    { scope: root, watch: ['desktop'] },
  );

  return (
    <section
      id="order"
      ref={root}
      aria-labelledby="order-title"
      className="relative border-t border-white/10 py-24 md:py-36"
    >
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-9">
            <SectionLabel index="05">{t.order.label}</SectionLabel>
            <RevealText
              as="h2"
              id="order-title"
              text={t.order.title}
              className="mt-8 font-display text-[clamp(2.75rem,8.5vw,7.5rem)] leading-[0.9] font-bold uppercase"
            />
          </div>
        </div>

        <div className="relative mt-16 md:mt-24">
          {/* desktop pulse line through the nodes */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 60"
            className="pointer-events-none absolute top-7 left-0 hidden h-auto w-full -translate-y-1/2 md:block"
          >
            <path d={PULSE_PATH} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
            <path
              data-pulse
              d={PULSE_PATH}
              pathLength={1}
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth="2.5"
              strokeDasharray="1"
              strokeDashoffset="0"
            />
          </svg>
          {/* mobile vertical line */}
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[1.6875rem] w-px bg-white/12 md:hidden"
          >
            <span data-vline className="absolute inset-0 origin-top bg-brand" />
          </span>

          <ol data-steps className="relative grid gap-14 md:grid-cols-3 md:gap-8">
            {t.order.steps.map((step, i) => {
              const Icon = STEP_ICONS[i] ?? Truck;
              return (
                <li key={i} data-step className="relative pl-[4.75rem] md:pl-0">
                  <span
                    data-node
                    aria-hidden="true"
                    className="step-node absolute top-0 left-0 grid size-14 place-items-center border border-white/25 bg-ink md:relative"
                  >
                    <Icon className="size-5" strokeWidth={2} />
                  </span>
                  <p
                    data-step-fade
                    aria-hidden="true"
                    className="font-display text-[4.5rem] leading-none font-bold text-outline md:mt-10 md:text-[7rem]"
                  >
                    {pad2(i + 1)}
                  </p>
                  <h3
                    data-step-fade
                    className="mt-4 font-display text-2xl leading-[1.05] font-semibold uppercase md:text-[2rem]"
                  >
                    <span className="sr-only">{pad2(i + 1)}. </span>
                    {step.title}
                  </h3>
                  <p data-step-fade className="mt-3 max-w-sm text-base/relaxed text-white/70">
                    {step.text}
                  </p>
                  {i === 0 ? (
                    <div data-step-fade className="mt-6 flex flex-wrap gap-2">
                      <CtaLink href={telHref(primaryPhone)} icon={Phone} size="sm">
                        {primaryPhone.label}
                      </CtaLink>
                      <CtaLink
                        href={site.ozon.url}
                        external
                        variant="outline"
                        icon={ShoppingBag}
                        size="sm"
                      >
                        {t.mobileBar.ozon}
                      </CtaLink>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
