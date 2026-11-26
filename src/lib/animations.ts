import { useEffect, useLayoutEffect, type RefObject } from 'react';
import { whenFullyMounted } from './progressive';

/*
 * Lightweight motion layer. Nothing here imports GSAP: the runtime lives in
 * ./motion-runtime.ts and is loaded on demand, so it never delays first paint.
 */

export type MotionRuntime = typeof import('./motion-runtime');
export type Gsap = MotionRuntime['gsap'];

let runtime: MotionRuntime | null = null;
let loading: Promise<MotionRuntime> | null = null;

/** Loads (once) the GSAP/Lenis chunk. */
export function loadMotion(): Promise<MotionRuntime> {
  loading ??= import('./motion-runtime').then(
    (m) => (runtime = m),
    (error: unknown) => {
      loading = null; // allow a later retry instead of caching the failure
      throw error;
    },
  );
  return loading;
}

/** The runtime if it has already loaded, otherwise null. */
export const getMotion = () => runtime;

export const MQ = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
  desktop: '(min-width: 48rem)',
} as const;

export const prefersReducedMotion = () => window.matchMedia(MQ.reduce).matches;

/* ------------------------------------------------------------------ */
/* Deferred setup queue                                                */
/* ------------------------------------------------------------------ */
/*
 * Creating tweens/ScrollTriggers reads computed styles and layout. Doing it in
 * React's first commit produced one multi-second task before the first paint.
 * Setup is therefore queued and executed one job per idle callback, in mount
 * order (= page order, which also keeps ScrollTrigger pins in the right order),
 * once the runtime chunk has arrived.
 */
type Job = (rt: MotionRuntime) => void;
const jobs: Job[] = [];
let pumpScheduled = false;

/** requestIdleCallback with a timeout (setTimeout fallback for Safari). Returns a cancel function. */
export function scheduleIdle(cb: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    // generous timeout: prefer real idle time over interrupting an active scroll
    const id = window.requestIdleCallback(cb, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(cb, 16);
  return () => window.clearTimeout(id);
}

function runJob(job: Job, rt: MotionRuntime) {
  try {
    job(rt);
  } catch (error) {
    // one broken setup must not stop every animation after it
    console.error('[motion] setup failed', error);
  }
}

function pump() {
  if (!runtime) {
    loadMotion().then(
      () => scheduleIdle(pump),
      () => {
        pumpScheduled = false; // page stays fully usable, just without animation
      },
    );
    return;
  }
  pumpScheduled = false;
  const job = jobs.shift();
  if (job) runJob(job, runtime);
  if (jobs.length) {
    pumpScheduled = true;
    scheduleIdle(pump);
  }
}

/**
 * Queues `job` to run after first paint, in its own task. `first` puts it at the
 * front of the queue (e.g. the hero intro). Returns a cancel function.
 */
export function deferTask(job: Job, { first = false } = {}): () => void {
  if (first) jobs.unshift(job);
  else jobs.push(job);
  if (!pumpScheduled) {
    pumpScheduled = true;
    scheduleIdle(pump);
  }
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}

/** Runs every queued job right now. Returns false if the runtime isn't loaded yet. */
export function flushDeferred(): boolean {
  if (!runtime) return false;
  while (jobs.length) {
    const job = jobs.shift();
    if (job) runJob(job, runtime);
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Smooth scroll (Lenis) driven by GSAP's ticker                       */
/* ------------------------------------------------------------------ */

let lenis: InstanceType<MotionRuntime['Lenis']> | null = null;

/**
 * Starts Lenis on mouse/trackpad devices only (and never for reduced motion).
 * Lenis listens to touch events with `passive: false`, which would make every
 * touch scroll on a phone wait for the main thread — native scrolling runs on
 * the compositor and stays smooth there. Returns a cleanup.
 */
export function initSmoothScroll(rt: MotionRuntime): () => void {
  if (prefersReducedMotion() || !window.matchMedia(MQ.finePointer).matches) return () => undefined;

  const instance = new rt.Lenis({ lerp: 0.12, smoothWheel: true, autoRaf: false });
  lenis = instance;
  if (document.documentElement.classList.contains('scroll-locked')) instance.stop();
  instance.on('scroll', rt.ScrollTrigger.update);

  const raf = (time: number) => instance.raf(time * 1000);
  rt.gsap.ticker.add(raf);
  rt.gsap.ticker.lagSmoothing(0);

  return () => {
    rt.gsap.ticker.remove(raf);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('scroll-locked', locked);
}

/**
 * Scrolls to a section by id (works with and without Lenis) and moves keyboard
 * focus there so screen-reader and keyboard users land in the right place.
 */
export function scrollToId(id: string, { immediate = false, focus = true } = {}) {
  const target = document.getElementById(id);
  if (!target) {
    // Sections below the hero mount progressively: mount everything, finish the
    // pending animation setup (pins change offsets), then scroll.
    whenFullyMounted(() => {
      if (!document.getElementById(id)) return;
      loadMotion()
        .then(() => flushDeferred())
        .catch(() => undefined) // no animation runtime: plain scrolling still works
        .finally(() => scrollToId(id, { immediate, focus }));
    });
    return;
  }

  if (lenis) {
    lenis.scrollTo(target, { immediate, duration: 1.2, force: true });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'auto' });
  }

  if (focus) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`);
  }
}

/* ------------------------------------------------------------------ */
/* useMotion — deferred GSAP context + matchMedia                      */
/* ------------------------------------------------------------------ */

export interface MotionFlags {
  /** prefers-reduced-motion: reduce */
  reduce: boolean;
  /** mouse / trackpad (hover-capable fine pointer) */
  fine: boolean;
  /** viewport ≥ 768px */
  desktop: boolean;
}

export interface MotionApi extends MotionFlags {
  gsap: Gsap;
  ScrollTrigger: MotionRuntime['ScrollTrigger'];
}

interface MotionConfig {
  scope: RefObject<Element | null>;
  /** Re-run (after reverting) when any of these change. */
  dependencies?: unknown[];
  /** The job jumps the queue (only for what is visible on the first screen). */
  first?: boolean;
  /**
   * Media conditions (besides reduced motion) whose change should rebuild the
   * setup. Unwatched flags are still passed, read once at setup time.
   */
  watch?: ReadonlyArray<'fine' | 'desktop'>;
  /** Run synchronously (before paint) if the runtime is already loaded. */
  immediate?: boolean;
}

const matches = (query: string) => window.matchMedia(query).matches;

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Runs `setup` after first paint inside a GSAP context + matchMedia. Everything
 * it creates (tweens, ScrollTriggers, the cleanup it returns) is reverted when
 * the component unmounts, a dependency changes, or a watched media condition flips.
 */
export function useMotion(
  setup: (api: MotionApi) => void | (() => void),
  { scope, dependencies = [], first = false, watch = [], immediate = false }: MotionConfig,
) {
  useIsoLayoutEffect(() => {
    let ctx: gsap.Context | undefined;
    let mm: gsap.MatchMedia | undefined;
    const watchFine = watch.includes('fine');
    const watchDesktop = watch.includes('desktop');

    const job: Job = (rt) => {
      const root = scope.current ?? undefined;
      ctx = rt.gsap.context(() => {
        mm = rt.gsap.matchMedia();
        const conditions: Record<string, string> = { reduce: MQ.reduce, ok: MQ.motionOk };
        if (watchFine) conditions.fine = MQ.finePointer;
        if (watchDesktop) conditions.desktop = MQ.desktop;
        mm.add(
          conditions,
          (c) => {
            const k = (c.conditions ?? {}) as Record<string, boolean>;
            return setup({
              reduce: !!k.reduce,
              fine: watchFine ? !!k.fine : matches(MQ.finePointer),
              desktop: watchDesktop ? !!k.desktop : matches(MQ.desktop),
              gsap: rt.gsap,
              ScrollTrigger: rt.ScrollTrigger,
            });
          },
          root,
        );
      }, root);
    };

    let cancel = () => {};
    if (immediate && runtime) runJob(job, runtime);
    else cancel = deferTask(job, { first: first || immediate });

    return () => {
      cancel();
      mm?.revert();
      ctx?.revert();
    };
    // `setup` is intentionally captured once per dependency change
  }, dependencies);
}

/* ------------------------------------------------------------------ */
/* One-shot reveals on IntersectionObserver                            */
/* ------------------------------------------------------------------ */
/*
 * Reveals that only need to "play once when visible" use IntersectionObserver
 * instead of ScrollTrigger: IO never forces a synchronous layout. ScrollTrigger
 * is kept for scroll-linked effects only (scrub, pin, velocity).
 */

/** Default "enter" line: the element's top crosses 88% of the viewport height. */
export const ENTER_MARGIN = '0px 0px -12% 0px';

/**
 * Plays each paused animation the first time its element enters the viewport.
 * Returns a cleanup that disconnects the observer.
 */
export function playOnEnter(
  items: Array<[Element, gsap.core.Animation]>,
  rootMargin: string = ENTER_MARGIN,
): () => void {
  // one element can trigger several animations (e.g. a card + its counters)
  const pending = new Map<Element, gsap.core.Animation[]>();
  for (const [el, anim] of items) pending.set(el, [...(pending.get(el) ?? []), anim]);

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        pending.get(entry.target)?.forEach((anim) => anim.play());
        pending.delete(entry.target);
        io.unobserve(entry.target);
      }
    },
    { rootMargin },
  );
  pending.forEach((_, el) => io.observe(el));

  // keyboard users can tab into content that hasn't been scrolled into view yet
  const onFocus = (e: FocusEvent) => {
    for (const [el, anims] of pending) {
      if (!el.contains(e.target as Node)) continue;
      anims.forEach((anim) => anim.play());
      pending.delete(el);
      io.unobserve(el);
    }
  };
  document.addEventListener('focusin', onFocus);

  return () => {
    io.disconnect();
    document.removeEventListener('focusin', onFocus);
  };
}

/** A paused tween that counts a number up, writing text only (no layout). */
export function countUp(
  gsapInstance: Gsap,
  el: HTMLElement,
  to: number,
  format: (value: number) => string,
  duration = 1.6,
) {
  const state = { v: 0 };
  el.textContent = format(0);
  return gsapInstance.to(state, {
    v: to,
    duration,
    ease: 'power2.out',
    paused: true,
    onUpdate: () => {
      el.textContent = format(state.v);
    },
  });
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** 600 → "10:00" */
export const minutesToClock = (minutes: number) => {
  const m = Math.round(minutes);
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
};
