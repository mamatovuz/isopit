import { useRef } from 'react';
import { useMotion } from '../lib/animations';

const INTERACTIVE = 'a, button, [role="button"], label, [data-cursor="hover"]';

/** Custom dot + trailing ring. Desktop mouse only; disabled for reduced motion. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useMotion(
    ({ reduce, fine, gsap }) => {
      const d = dot.current;
      const r = ring.current;
      if (!d || !r || reduce || !fine) return;
      // keep the system cursor for users who asked the OS for more contrast
      if (window.matchMedia('(prefers-contrast: more), (forced-colors: active)').matches) return;
      const root = document.documentElement;
      root.classList.add('has-cursor');

      const dx = gsap.quickTo(d, 'x', { duration: 0.1, ease: 'power3' });
      const dy = gsap.quickTo(d, 'y', { duration: 0.1, ease: 'power3' });
      const rx = gsap.quickTo(r, 'x', { duration: 0.45, ease: 'power3' });
      const ry = gsap.quickTo(r, 'y', { duration: 0.45, ease: 'power3' });

      let visible = false;
      const show = (next: boolean) => {
        if (next === visible) return;
        visible = next;
        gsap.to([d, r], { autoAlpha: next ? 1 : 0, duration: 0.25, overwrite: 'auto' });
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
        show(true);
      };
      const onOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (!target) return;
        // the map iframe swallows pointer events — hide instead of freezing at its edge
        if (target.closest('iframe, [data-cursor="hide"]')) {
          show(false);
          return;
        }
        r.classList.toggle('is-hover', Boolean(target.closest(INTERACTIVE)));
      };
      const onLeave = () => show(false);

      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerover', onOver, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);

      return () => {
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerover', onOver);
        root.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('blur', onLeave);
        root.classList.remove('has-cursor');
      };
    },
    { scope: dot, watch: ['fine'] },
  );

  return (
    <>
      <div ref={dot} aria-hidden="true" className="cursor-dot" />
      <div ref={ring} aria-hidden="true" className="cursor-ring">
        <span className="cursor-ring-inner" />
      </div>
    </>
  );
}
