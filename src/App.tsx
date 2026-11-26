import { startTransition, useEffect, useRef, useState } from 'react';
import { Cursor } from './components/Cursor';
import { MobileActionBar } from './components/MobileActionBar';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { useI18n } from './i18n/context';
import { deferTask, getMotion, initSmoothScroll, scheduleIdle, scrollToId } from './lib/animations';
import { markFullyMounted, onRequestFullMount } from './lib/progressive';
import { About } from './sections/About';
import { Categories } from './sections/Categories';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';
import { Gallery } from './sections/Gallery';
import { Hero } from './sections/Hero';
import { HowToOrder } from './sections/HowToOrder';
import { Marquee } from './sections/Marquee';
import { Services } from './sections/Services';

/** #hash present when the page was opened (read once: scrollToId rewrites it later). */
const INITIAL_HASH =
  typeof window === 'undefined' ? '' : decodeURIComponent(window.location.hash.slice(1));

/** Below-the-fold sections, mounted one per idle callback after the hero has painted. */
const LATER_SECTIONS = [About, Categories, Gallery, Services, HowToOrder, Marquee, Contact];
/** + the footer */
const TOTAL = LATER_SECTIONS.length + 1;

export default function App() {
  const { t, lang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(0);

  // Progressive mounting (see src/lib/progressive.ts): starts on the first
  // interaction or when the end of the mounted content comes near the viewport,
  // then mounts one section per idle callback.
  // a #hash deep link needs its section right away
  const [started, setStarted] = useState(INITIAL_HASH.length > 0);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => onRequestFullMount(() => setMounted(TOTAL)), []);
  useEffect(() => {
    if (started) return;
    const start = () => setStarted(true);
    // focusin: screen readers in browse mode move focus without sending key events
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown', 'focusin'] as const;
    events.forEach((type) => window.addEventListener(type, start, { once: true, passive: true }));
    // last resort for anyone who hasn't interacted yet (kept well after page load,
    // so it never competes with the first screen)
    const fallback = window.setTimeout(start, 15_000);
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) start();
    });
    if (sentinel.current) io.observe(sentinel.current);
    return () => {
      events.forEach((type) => window.removeEventListener(type, start));
      window.clearTimeout(fallback);
      io.disconnect();
    };
  }, [started]);
  useEffect(() => {
    if (mounted >= TOTAL) {
      markFullyMounted();
      return;
    }
    if (!started) return;
    // a transition keeps each section's render interruptible (time-sliced)
    return scheduleIdle(() => startTransition(() => setMounted((m) => Math.min(TOTAL, m + 1))));
  }, [mounted, started]);

  // Lenis smooth scroll (skipped automatically for reduced motion), started after first paint
  useEffect(() => {
    let stop: (() => void) | undefined;
    const cancel = deferTask((rt) => {
      stop = initSmoothScroll(rt);
    });
    return () => {
      cancel();
      stop?.();
    };
  }, []);

  // Once everything is mounted: re-measure if web fonts arrived late, then honour #hash links.
  const allMounted = mounted >= TOTAL;
  useEffect(() => {
    if (!allMounted) return;
    let alive = true;
    const fonts = document.fonts;
    const fontsWereLoaded = !fonts || fonts.status === 'loaded';
    void (fonts?.ready ?? Promise.resolve()).then(() => {
      if (!alive) return;
      // queued last, so pins created by the deferred setups already exist
      deferTask((rt) => {
        if (!alive) return;
        if (!fontsWereLoaded) rt.ScrollTrigger.refresh();
        if (INITIAL_HASH && document.getElementById(INITIAL_HASH)) {
          scrollToId(INITIAL_HASH, { immediate: true });
        }
      });
    });
    return () => {
      alive = false;
    };
  }, [allMounted]);

  // Switching language changes text length → re-measure pinned/scrubbed sections.
  const lastLang = useRef(lang);
  useEffect(() => {
    if (lastLang.current === lang) return;
    lastLang.current = lang;
    const id = window.requestAnimationFrame(() => getMotion()?.ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [lang]);

  return (
    <>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          scrollToId('main');
        }}
      >
        {t.a11y.skip}
      </a>
      <ScrollProgress />
      <Cursor />
      <Navbar menuOpen={menuOpen} onMenuChange={setMenuOpen} sectionsMounted={mounted} />

      <div inert={menuOpen} className="relative">
        <div aria-hidden="true" className="page-rails">
          <div className="container-x grid h-full grid-cols-2 md:grid-cols-4">
            <span />
            <span />
            <span className="max-md:hidden" />
            <span className="max-md:hidden" />
          </div>
        </div>
        <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
          <Hero />
          {LATER_SECTIONS.slice(0, mounted).map((Section, i) => (
            // fixed order, never reordered — the index is a stable key
            <Section key={i} />
          ))}
          {/* reaching this point (tall screens, crawlers) starts mounting the rest */}
          <div ref={sentinel} aria-hidden="true" />
        </main>
        {mounted >= TOTAL ? (
          <div className="relative z-[1]">
            <Footer />
          </div>
        ) : null}
        <MobileActionBar />
      </div>
    </>
  );
}
