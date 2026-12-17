import { useEffect, useRef, useState } from 'react';
import { BUSINESS, getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { useRouter } from '../../lib/router-context.tsx';
import {
  contactPath,
  homePath,
  switchLocalePath,
  workPath,
} from '../../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { BrandLogo } from '../ui/BrandLogo.tsx';
import { CloseIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

export function Header({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).nav;
  const { pathname, route } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const otherLocale: Locale = locale === 'hi' ? 'en' : 'hi';
  const langSwitchHref = switchLocalePath(pathname, otherLocale);
  const servicesHref = `${homePath(locale)}#services`;
  const primaryContact = getPrimaryContact();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Trap focus inside mobile shutter drawer & restore focus on close
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b border-frame/20 bg-wall/95 backdrop-blur-sm transition-[background-color,box-shadow] duration-200 ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 ${
            scrolled ? 'h-12 md:h-14' : 'h-12 md:h-16'
          }`}
        >
          {/* Zone 1: Brand mark & single-line short name */}
          <AppLink
            href={homePath(locale)}
            aria-label={copy.homeAria}
            className="flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap text-ink no-underline"
          >
            <BrandLogo className="h-7 w-auto shrink-0 md:h-9" />
            <span className="font-display text-base font-bold text-ink whitespace-nowrap sm:text-lg">
              {BUSINESS.shortName[locale]}
            </span>
          </AppLink>

          {/* Zone 2: Desktop navigation links */}
          <nav
            aria-label={copy.primaryNavAria}
            className="hidden items-center gap-7 md:flex"
          >
            <AppLink
              href={workPath(locale)}
              aria-current={route.kind === 'work' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 text-[15px] font-medium no-underline underline-offset-4 transition-colors hover:text-ink hover:underline ${
                route.kind === 'work' ? 'text-ink underline decoration-sign-red decoration-2' : 'text-ink-soft'
              }`}
            >
              {copy.work}
            </AppLink>
            <AppLink
              href={servicesHref}
              aria-current={route.kind === 'service' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 text-[15px] font-medium no-underline underline-offset-4 transition-colors hover:text-ink hover:underline ${
                route.kind === 'service' ? 'text-ink underline decoration-sign-red decoration-2' : 'text-ink-soft'
              }`}
            >
              {copy.services}
            </AppLink>
            <AppLink
              href={contactPath(locale)}
              aria-current={route.kind === 'contact' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 text-[15px] font-medium no-underline underline-offset-4 transition-colors hover:text-ink hover:underline ${
                route.kind === 'contact' ? 'text-ink underline decoration-sign-red decoration-2' : 'text-ink-soft'
              }`}
            >
              {copy.contact}
            </AppLink>
          </nav>

          {/* Zone 3: Language switch + primary call button (desktop) / menu trigger (mobile) */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={locale === 'hi' ? 'डार्क मोड बदलें' : 'Toggle dark mode'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-frame/30 text-lg text-ink transition-colors hover:bg-wall-deep"
            >
              <span aria-hidden="true" className="dark:hidden">☾</span>
              <span aria-hidden="true" className="hidden dark:inline">☀</span>
            </button>
            <AppLink
              href={langSwitchHref}
              hrefLang={otherLocale === 'hi' ? 'hi-IN' : 'en-IN'}
              className="relative inline-flex h-10 min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-frame/30 bg-transparent px-2.5 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wall-deep"
            >
              <span>{copy.switchLangLabel}</span>
              <span className="sr-only"> ({copy.switchLangAria})</span>
            </AppLink>

            <a
              href={buildTelHref(primaryContact.id)}
              className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-sign-red px-4 text-sm font-semibold text-white no-underline transition-colors hover:bg-sign-red-hover md:inline-flex"
            >
              <PhoneIcon size={16} />
              <span>{copy.call}</span>
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-shutter-menu"
              aria-label={copy.menuOpen}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-frame/30 text-ink transition-colors hover:bg-wall-deep md:hidden"
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sideways-sliding shutter drawer */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 overflow-hidden md:hidden ${
          menuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-frame/70 transition-opacity duration-300 ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Sliding shutter panel */}
        <div
          ref={drawerRef}
          id="mobile-shutter-menu"
          role="dialog"
          aria-modal="true"
          aria-label={copy.primaryNavAria}
          className={`absolute top-0 right-0 flex h-full w-[min(86vw,340px)] flex-col border-l-4 border-frame bg-wall shadow-2xl transition-transform duration-300 ease-[var(--ease-shutter)] ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Shutter interlock trim */}
          <div className="flex h-14 items-center justify-between border-b border-frame/20 px-4">
            <span className="font-display text-base font-bold text-ink">
              {BUSINESS.shortName[locale]}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={copy.menuClose}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-frame/30 text-ink hover:bg-wall-deep"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <nav className="flex flex-1 flex-col divide-y divide-frame/15 overflow-y-auto px-4 py-2">
            <AppLink
              href={homePath(locale)}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-14 items-center font-display text-2xl font-bold text-ink no-underline"
            >
              {getCopy(locale).footer.homeLink}
            </AppLink>
            <AppLink
              href={workPath(locale)}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-14 items-center font-display text-2xl font-bold text-ink no-underline"
            >
              {copy.work}
            </AppLink>
            <AppLink
              href={servicesHref}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-14 items-center font-display text-2xl font-bold text-ink no-underline"
            >
              {copy.services}
            </AppLink>
            <AppLink
              href={contactPath(locale)}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-14 items-center font-display text-2xl font-bold text-ink no-underline"
            >
              {copy.contact}
            </AppLink>
            <AppLink
              href={langSwitchHref}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-14 items-center justify-between text-base font-semibold text-sign-red-text no-underline"
            >
              <span>{copy.switchLangAria}</span>
              <span className="border border-frame/30 px-2.5 py-1 text-sm text-ink">
                {copy.switchLangLabel}
              </span>
            </AppLink>
          </nav>

          {/* Direct contacts inside drawer */}
          <div className="border-t border-frame/20 bg-wall-deep p-4 pb-safe">
            <div className="flex flex-col gap-2.5">
              {BUSINESS.contacts.map((person) => (
                <div key={person.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-ink">{person.name[locale]}</p>
                    <p className="font-mono text-xs tabular-nums text-ink-soft">{person.phoneDisplay}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <a
                      href={buildTelHref(person.id)}
                      aria-label={`${copy.call} - ${person.name[locale]}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-sign-red text-white"
                    >
                      <PhoneIcon size={17} />
                    </a>
                    <a
                      href={buildQuickWhatsappUrl(person.id, locale)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp - ${person.name[locale]}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-wa text-white"
                    >
                      <WhatsAppIcon size={18} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
