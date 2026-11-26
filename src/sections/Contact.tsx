import { ArrowUpRight, Navigation, Phone } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CtaLink } from '../components/CtaLink';
import { OpenBadge } from '../components/OpenBadge';
import { RevealText } from '../components/RevealText';
import { SectionLabel } from '../components/SectionLabel';
import { primaryPhone, site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';
import { fmt } from '../i18n/dictionaries';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
      <dt className="pt-1 text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Google Maps embed (no API key), mounted only when the section comes near. */
function MapFrame() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-cursor="hide"
      className="map-frame relative h-[26rem] border border-white/15 bg-coal md:h-[34rem] lg:h-full lg:min-h-[38rem]"
    >
      {loaded ? null : (
        <p className="absolute inset-0 grid place-items-center text-sm text-white/60">
          {t.contact.mapLoading}
        </p>
      )}
      {load ? (
        <iframe
          src={site.map.embed}
          title={t.a11y.mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="map-embed absolute inset-0 size-full"
        />
      ) : null}
      <span aria-hidden="true" className="crop crop-tl" />
      <span aria-hidden="true" className="crop crop-tr" />
      <span aria-hidden="true" className="crop crop-bl" />
      <span aria-hidden="true" className="crop crop-br" />
      <p
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 bg-ink px-3 py-2 text-xs font-semibold tracking-[0.2em] text-white/80 tabular-nums"
      >
        {site.geo.lat.toFixed(4)}° N · {site.geo.lng.toFixed(4)}° E
      </p>
      <a
        href={site.map.directions}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-3 bottom-3 inline-flex min-h-10 items-center gap-2 bg-ink px-3 text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:text-brand-bright"
      >
        {t.contact.mapOpen}
        <ArrowUpRight aria-hidden="true" className="size-4" />
        <span className="sr-only"> {t.a11y.newTab}</span>
      </a>
    </div>
  );
}

export function Contact() {
  const { t, lang } = useI18n();
  const c = t.contact;
  const addr = site.address[lang];
  const hours = { open: site.hours.open, close: site.hours.close };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative border-t border-white/10 py-24 md:py-32"
    >
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionLabel index="05">{c.label}</SectionLabel>
          <h2
            id="contact-title"
            className="mt-8 min-w-0 font-display text-[clamp(3.25rem,13vw,8rem)] leading-[0.86] font-bold [overflow-wrap:anywhere] uppercase lg:text-[clamp(3.25rem,9vw,8rem)]"
          >
            <span className="sr-only">{c.label}: </span>
            <RevealText text={`${addr.district},`} className="block" />
            <RevealText text={addr.street} className="block text-brand" delay={0.08} />
          </h2>
          <p className="mt-4 text-base text-white/70">
            {fmt(c.landmark, { landmark: addr.landmark })} · {addr.city}
          </p>

          <address className="mt-10 not-italic">
            <dl className="divide-y divide-white/10 border-y border-white/10">
              <Row label={c.phonesLabel}>
                <ul className="space-y-1">
                  {site.phones.map((phone) => (
                    <li key={phone.e164}>
                      <a
                        href={telHref(phone)}
                        className="contact-link inline-flex items-center gap-3 py-1 font-display text-[1.75rem] leading-tight tracking-wide md:text-3xl"
                      >
                        <Phone
                          aria-hidden="true"
                          className="size-4 text-brand-bright"
                          strokeWidth={2.2}
                        />
                        {phone.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Row>
              <Row label={c.hoursLabel}>
                <p className="text-lg font-semibold">{fmt(c.hoursValue, hours)}</p>
                <OpenBadge className="mt-2" />
              </Row>
              <Row label={c.deliveryLabel}>
                <p className="text-lg font-semibold">{c.deliveryValue}</p>
              </Row>
              <Row label={c.onlineLabel}>
                <a
                  href={site.ozon.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link inline-flex items-center gap-2 text-lg font-semibold"
                >
                  {site.ozon.label}
                  <ArrowUpRight aria-hidden="true" className="size-4 text-brand-bright" />
                  <span className="sr-only"> {t.a11y.newTab}</span>
                </a>
              </Row>
            </dl>
          </address>

          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink href={site.map.directions} external icon={Navigation}>
              {c.directions}
            </CtaLink>
            <CtaLink href={telHref(primaryPhone)} variant="outline" icon={Phone}>
              {c.call}
            </CtaLink>
          </div>
        </div>

        <div className="lg:col-span-7">
          <MapFrame />
        </div>
      </div>
    </section>
  );
}
