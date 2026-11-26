import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { LogoMark } from '../components/brand/LogoMark';
import { RevealText } from '../components/RevealText';
import { site, telHref } from '../config/site';
import { useI18n } from '../i18n/context';
import { fmt } from '../i18n/dictionaries';
import { scrollToId } from '../lib/animations';

export function Footer() {
  const { t, lang } = useI18n();
  const addr = site.address[lang];
  const year = new Date().getFullYear();
  const [first, second] = site.name.toUpperCase().split(' ');

  return (
    <footer className="relative overflow-hidden border-t border-white/10 pt-16 pb-28 md:pt-24 md:pb-10">
      <div className="container-x">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <LogoMark className="h-16 w-auto" />
            <p className="mt-4 text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
              {t.footer.tagline}
            </p>
          </div>
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
              {t.contact.phonesLabel}
            </p>
            <ul className="mt-3 space-y-1">
              {site.phones.map((phone) => (
                <li key={phone.e164}>
                  <a
                    href={telHref(phone)}
                    className="contact-link inline-block py-1 font-display text-xl tracking-wide"
                  >
                    {phone.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
              {t.contact.addressLabel}
            </p>
            <p className="mt-3 text-base/relaxed text-white/85">
              {addr.district}, {addr.street}, {addr.landmark}
              <br />
              {fmt(t.contact.hoursValue, { open: site.hours.open, close: site.hours.close })}
            </p>
          </div>
          <div className="flex flex-col items-start gap-4 lg:col-span-2 lg:items-end">
            <a
              href={site.ozon.url}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-link inline-flex items-center gap-2 py-1 text-sm font-bold tracking-[0.14em] uppercase"
            >
              {t.mobileBar.ozon}
              <ArrowUpRight aria-hidden="true" className="size-4 text-brand-bright" />
              <span className="sr-only"> {t.a11y.newTab}</span>
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('top');
              }}
              className="inline-flex min-h-11 items-center gap-2 border border-white/20 px-4 text-xs font-bold tracking-[0.16em] uppercase transition-colors hover:border-white"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
              {t.footer.backToTop}
              <span className="sr-only"> — {t.a11y.backToTop}</span>
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="footer-giant mt-16 md:mt-24">
          <RevealText
            text={first ?? ''}
            by="chars"
            className="inline-block"
            rootMargin="0px 0px -2% 0px"
          />
          <RevealText
            text={second ?? ''}
            by="chars"
            className="ml-[0.12em] inline-block text-brand"
            rootMargin="0px 0px -2% 0px"
            delay={0.12}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/60 md:flex-row md:justify-between md:gap-10">
          <p>{fmt(t.footer.rights, { year })}</p>
          <p className="max-w-xl md:text-right">{t.products.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
