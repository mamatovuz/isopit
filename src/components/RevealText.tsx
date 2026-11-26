import { Fragment, useRef, type ElementType } from 'react';
import { ENTER_MARGIN, playOnEnter, useMotion } from '../lib/animations';
import { cn } from '../lib/cn';

interface RevealTextProps {
  text: string;
  as?: ElementType;
  id?: string;
  by?: 'words' | 'chars';
  className?: string;
  unitClassName?: string;
  /** `scroll`: reveals itself when scrolled into view. `manual`: a parent timeline animates `[data-unit]`. */
  mode?: 'scroll' | 'manual';
  stagger?: number;
  delay?: number;
  /** IntersectionObserver rootMargin that defines when the reveal starts. */
  rootMargin?: string;
}

/**
 * Splits text into words (or chars) wrapped in clipping masks so each piece can
 * slide up from below. Screen readers get the plain sentence once.
 */
export function RevealText({
  text,
  as: Tag = 'span',
  id,
  by = 'words',
  className,
  unitClassName,
  mode = 'scroll',
  stagger,
  delay = 0,
  rootMargin = ENTER_MARGIN,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const revealed = useRef(false);

  useMotion(
    ({ reduce, gsap }) => {
      const el = ref.current;
      if (mode !== 'scroll' || reduce || !el || revealed.current) return;
      const tween = gsap.from(el.querySelectorAll('[data-unit]'), {
        yPercent: 118,
        duration: 1.05,
        ease: 'expo.out',
        stagger: stagger ?? (by === 'chars' ? 0.035 : 0.07),
        delay,
        paused: true,
        onStart: () => {
          revealed.current = true;
        },
      });
      return playOnEnter([[el, tween]], rootMargin);
    },
    { scope: ref, dependencies: [text] },
  );

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="reveal-mask">
              {by === 'chars' ? (
                Array.from(word).map((ch, j) => (
                  <span key={j} data-unit className={cn('reveal-unit', unitClassName)}>
                    {ch}
                  </span>
                ))
              ) : (
                <span data-unit className={cn('reveal-unit', unitClassName)}>
                  {word}
                </span>
              )}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
