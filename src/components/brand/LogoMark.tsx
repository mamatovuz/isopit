import { SILHOUETTE_RED, SILHOUETTE_VIEWBOX, SILHOUETTE_WHITE } from './logo-paths';

interface LogoMarkProps {
  className?: string;
  /** Accessible name. Omit when the mark is decorative or labelled by its parent. */
  title?: string;
}

/** The two bodybuilder silhouettes from the logo, as crisp vectors. */
export function LogoMark({ className, title }: LogoMarkProps) {
  return (
    <svg
      viewBox={SILHOUETTE_VIEWBOX}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path fill="var(--color-brand)" fillRule="evenodd" d={SILHOUETTE_RED} />
      <path fill="#fff" fillRule="evenodd" d={SILHOUETTE_WHITE} />
    </svg>
  );
}
