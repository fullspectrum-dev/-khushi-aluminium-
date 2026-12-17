import { type ReactNode } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { Footer } from './Footer.tsx';
import { Header } from './Header.tsx';
import { MobileBottomBar } from './MobileBottomBar.tsx';

export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const copy = getCopy(locale);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-wall text-ink">
      <a href="#main-content" className="skip-link">
        {copy.skipToContent}
      </a>
      <Header locale={locale} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer locale={locale} />
      <MobileBottomBar locale={locale} />
    </div>
  );
}
