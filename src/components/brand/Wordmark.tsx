import { WORDMARK_RED, WORDMARK_VIEWBOX, WORDMARK_WHITE } from './logo-paths';

/** "Iso pit" wordmark traced from the logo (white "Iso", red "pit"). Decorative. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      <path fill="#fff" fillRule="evenodd" d={WORDMARK_WHITE} />
      <path fill="var(--color-brand)" fillRule="evenodd" d={WORDMARK_RED} />
    </svg>
  );
}
