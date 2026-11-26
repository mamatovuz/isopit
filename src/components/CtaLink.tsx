import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useI18n } from '../i18n/context';
import { cn } from '../lib/cn';
import { Magnetic } from './Magnetic';

type Variant = 'primary' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface CtaLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  /** Opens in a new tab and announces it to screen readers. */
  external?: boolean;
  magnetic?: boolean;
  wrapperClassName?: string;
}

/** Button-styled link. Calls and external links are real <a> elements. */
export function CtaLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  external = false,
  magnetic = true,
  className,
  wrapperClassName,
  ...rest
}: CtaLinkProps) {
  const { t } = useI18n();

  const link = (
    <a
      href={href}
      className={cn('btn', `btn-${variant}`, `btn-${size}`, className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      <span className="btn-fill" aria-hidden="true" />
      {Icon ? (
        <Icon aria-hidden="true" className="relative size-[1.15em] shrink-0" strokeWidth={2.2} />
      ) : null}
      <span className="relative">{children}</span>
      {external ? (
        <>
          <ArrowUpRight
            aria-hidden="true"
            className="btn-arrow relative size-[1.1em] shrink-0"
            strokeWidth={2.2}
          />
          <span className="sr-only"> {t.a11y.newTab}</span>
        </>
      ) : null}
    </a>
  );

  return magnetic ? <Magnetic className={wrapperClassName}>{link}</Magnetic> : link;
}
