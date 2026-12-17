import { type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { handleClientLinkClick, useRouter } from '../../lib/router-context.tsx';

export interface AppLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export function AppLink({ href, onClick, children, ...rest }: AppLinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    handleClientLinkClick(event, href, navigate);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
