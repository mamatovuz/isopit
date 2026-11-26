import { useRef, type ReactNode } from 'react';
import { useMotion } from '../lib/animations';
import { cn } from '../lib/cn';

/**
 * Card with a subtle 3D tilt and a red light that follows the cursor.
 * Only transforms/opacity are animated. Mouse/trackpad only.
 */
export function TiltCard({
  children,
  className,
  max = 5,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useMotion(
    ({ reduce, fine, gsap }) => {
      const el = ref.current;
      const light = glow.current;
      if (!el || !light || reduce || !fine) return;

      gsap.set(el, { transformPerspective: 1100 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
      const gx = gsap.quickTo(light, 'x', { duration: 0.4, ease: 'power3' });
      const gy = gsap.quickTo(light, 'y', { duration: 0.4, ease: 'power3' });
      let rect: DOMRect | null = null;

      // the page can scroll under a resting pointer: measure again on the next move
      const dropRect = () => {
        rect = null;
      };
      const onEnter = () => {
        rect = el.getBoundingClientRect();
        window.addEventListener('scroll', dropRect, { passive: true });
        gsap.to(light, { opacity: 1, duration: 0.4 });
      };
      const onMove = (e: PointerEvent) => {
        rect ??= el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        ry((px - 0.5) * max * 2);
        rx((0.5 - py) * max * 2);
        gx(e.clientX - rect.left);
        gy(e.clientY - rect.top);
      };
      const onLeave = () => {
        rect = null;
        window.removeEventListener('scroll', dropRect);
        rx(0);
        ry(0);
        gsap.to(light, { opacity: 0, duration: 0.5 });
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
    <div ref={ref} className={cn('card group relative overflow-hidden', className)}>
      <div ref={glow} aria-hidden="true" className="card-glow" />
      {children}
    </div>
  );
}
