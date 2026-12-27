import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { AppLink } from './Link.tsx';

export type ButtonKind = 'primary' | 'secondary' | 'copper';

/** The label has an identical back face; hovering flips from one to the other. */
export function FlipLabel({ children }: { children: ReactNode }) {
  return (
    <span className="flip">
      <span className="flip-front">{children}</span>
      <span className="flip-back" aria-hidden="true">{children}</span>
    </span>
  );
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  kind?: ButtonKind;
}

export function ButtonLink({ href, kind = 'primary', className = '', children, ...rest }: ButtonLinkProps) {
  const external = href.startsWith('https:');
  return (
    <AppLink
      href={href}
      className={`btn btn-${kind} ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      <FlipLabel>{children}</FlipLabel>
    </AppLink>
  );
}
