import { useRef, type ReactNode } from 'react';
import { useMotion } from '../lib/animations';
import { cn } from '../lib/cn';

/** Pulls its child slightly toward the cursor. Mouse/trackpad only, off for reduced motion. */
export function Magnetic({
  children,
  strength = 0.28,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useMotion(
    ({ reduce, fine, gsap }) => {
      const el = ref.current;
      if (!el || reduce || !fine) return;

      const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      let rect: DOMRect | null = null;

      // the page can scroll under a resting pointer: measure again on the next move
      const dropRect = () => {
        rect = null;
      };
      const onEnter = () => {
        rect = el.getBoundingClientRect();
        window.addEventListener('scroll', dropRect, { passive: true });
      };
      const onMove = (e: PointerEvent) => {
        rect ??= el.getBoundingClientRect();
        xTo((e.clientX - rect.left - rect.width / 2) * strength);
        yTo((e.clientY - rect.top - rect.height / 2) * strength);
      };
      const onLeave = () => {
        rect = null;
        window.removeEventListener('scroll', dropRect);
        xTo(0);
        yTo(0);
      };

      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      return () => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('scroll', dropRect);
      };
    },
    { scope: ref, watch: ['fine'] },
  );

  return (
    <span ref={ref} className={cn('inline-flex', className)}>
      {children}
    </span>
  );
}
