import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BUSINESS, getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import type { WorkIconName } from '../../content/types.ts';
import { useFocusTrap } from '../../lib/hooks.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { useRouter } from '../../lib/router-context.tsx';
import { contactPath, homePath, servicePath, switchLocalePath, workKindPath, workPath } from '../../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { BrandLogo } from '../ui/BrandLogo.tsx';
import { ButtonLink } from '../ui/Button.tsx';
import { ArrowRightIcon, ChevronDownIcon, ClockIcon, CloseIcon, FacebookIcon, MapPinIcon, MenuIcon, PhoneIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';
import { WorkIcon } from '../ui/WorkIcons.tsx';

interface MenuItem {
  readonly href: string;
  readonly icon: ReactNode;
  readonly name: string;
  readonly hint?: string;
}

function useMenus(locale: Locale) {
  const copy = getCopy(locale);
  const nav = copy.nav;
  const service = (slug: Parameters<typeof servicePath>[1], icon: WorkIconName): MenuItem => ({
    href: servicePath(locale, slug),
    icon: <WorkIcon name={icon} size={19} />,
    name: copy.services.items[slug].name,
    hint: copy.services.items[slug].indexHint,
  });
  const services: readonly { heading: string; items: readonly MenuItem[] }[] = [
    {
      heading: nav.groupWindows,
      items: [
        service('aluminium-windows', 'window'),
        service('aluminium-doors', 'door'),
        { href: workKindPath(locale, 'upvc'), icon: <WorkIcon name="upvc" size={19} />, name: nav.upvc, hint: nav.upvcHint },
      ],
    },
    { heading: nav.groupGlass, items: [service('glass-work', 'glass'), service('partitions', 'partition')] },
    { heading: nav.groupSteel, items: [service('steel-railing', 'railing'), service('photo-framing', 'frame')] },
  ];
  const shop: readonly MenuItem[] = [
    { href: `${servicePath(locale, 'aluminium-windows')}#process`, icon: <WorkIcon name="openable" size={19} />, name: nav.howMade, hint: nav.howMadeHint },
    { href: `${contactPath(locale)}#workshop`, icon: <ClockIcon size={19} />, name: nav.ourWorkshop, hint: nav.ourWorkshopHint },
    { href: `${contactPath(locale)}#visit`, icon: <MapPinIcon size={19} />, name: nav.visitShop, hint: copy.bento.hoursText },
    { href: BUSINESS.facebookUrl, icon: <FacebookIcon size={19} />, name: nav.facebook, hint: nav.facebookHint },
  ];
  return { services, shop };
}

function MenuRow({ item, onPick }: { item: MenuItem; onPick: () => void }) {
  const external = item.href.startsWith('https:');
  return (
    <AppLink href={item.href} className="drop-row" onClick={onPick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className="icon-box">{item.icon}</span>
      <span>
        <b>{item.name}</b>
        {item.hint ? <small>{item.hint}</small> : null}
      </span>
    </AppLink>
  );
}

type Panel = 'services' | 'shop';

export function Header({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const nav = copy.nav;
  const { pathname, route } = useRouter();
  const { services, shop } = useMenus(locale);
  const primary = getPrimaryContact();
  const other: Locale = locale === 'hi' ? 'en' : 'hi';

  const [panel, setPanel] = useState<Panel | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [section, setSection] = useState<Panel | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef(0);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);
  useFocusTrap(headerRef, menuOpen, closeMenu);

  const closeAll = useCallback(() => {
    setPanel(null);
    setMenuOpen(false);
  }, []);
  useEffect(closeAll, [pathname, closeAll]);

  useEffect(() => {
    if (!panel) return;
    const outside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setPanel(null);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [panel]);

  // The mobile menu has no place on a wide screen.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (wide.matches) setMenuOpen(false); };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  const dropdown = (id: Panel, label: string, body: ReactNode, className: string) => {
    const open = panel === id;
    const focusIn = (host: HTMLElement) => window.setTimeout(() => host.querySelector<HTMLElement>('.drop a')?.focus(), 30);
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const host = event.currentTarget;
      const links = [...host.querySelectorAll<HTMLElement>('.drop a')];
      const at = links.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'Escape' && open) {
        setPanel(null);
        host.querySelector('button')?.focus();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!open) {
          setPanel(id);
          focusIn(host);
        } else {
          links[(at + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus();
        }
      }
    };
    return (
      <div
        style={{ position: id === 'shop' ? 'relative' : undefined }}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          window.clearTimeout(closeTimer.current);
          setPanel(id);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return;
          closeTimer.current = window.setTimeout(() => setPanel((p) => (p === id ? null : p)), 160);
        }}
      >
        <button
          type="button"
          className="nav-link"
          aria-expanded={open}
          aria-controls={`drop-${id}`}
          onClick={(e) => {
            // A mouse has already opened it by hovering, so its click must not close it again.
            const byMouse = e.detail > 0 && window.matchMedia('(hover: hover)').matches;
            setPanel(open && !byMouse ? null : id);
          }}
        >
          {label} <ChevronDownIcon className="chev" />
        </button>
        {open ? <div id={`drop-${id}`} className={`drop copper-edge ${className}`}>{body}</div> : null}
      </div>
    );
  };

  const whatsapp = buildQuickWhatsappUrl(primary.id, locale);
  const langLink = (
    <AppLink href={switchLocalePath(pathname, other)} hrefLang={`${other}-IN`} className="lang">
      <span aria-hidden="true">{nav.switchLangLabel}</span>
      <span className="sr-only">{`${nav.switchLangLabel} (${nav.switchLangAria})`}</span>
    </AppLink>
  );

  return (
    <>
      {menuOpen ? <div className="sheet-back" onClick={closeMenu} /> : null}
      <header ref={headerRef} className="header">
        <div className="pill copper-edge">
          <AppLink href={homePath(locale)} aria-label={nav.homeAria} className="brand">
            <BrandLogo />
            <span>{BUSINESS.shortName[locale]}</span>
          </AppLink>

          <nav className="nav" aria-label={nav.primaryNavAria}>
            {dropdown('services', nav.services, (
              <>
                <div className="drop-cols">
                  {services.map((group) => (
                    <div key={group.heading}>
                      <p className="drop-head">{group.heading}</p>
                      {group.items.map((item) => <MenuRow key={item.href} item={item} onPick={closeAll} />)}
                    </div>
                  ))}
                </div>
                <div className="drop-foot">
                  <p>
                    <b className="font-medium">{nav.unsureTitle}</b>
                    <br />
                    <span className="quiet">{nav.unsureText}</span>
                  </p>
                  <ButtonLink href={whatsapp} kind="copper" className="btn-small">WhatsApp <ArrowRightIcon size={16} /></ButtonLink>
                </div>
              </>
            ), '')}
            {dropdown('shop', nav.shop, shop.map((item) => <MenuRow key={item.href} item={item} onPick={closeAll} />), 'drop-shop')}
            <AppLink href={workPath(locale)} className="nav-link" aria-current={route.kind === 'work' ? 'page' : undefined}>{nav.work}</AppLink>
            <AppLink href={contactPath(locale)} className="nav-link" aria-current={route.kind === 'contact' ? 'page' : undefined}>{nav.contact}</AppLink>
          </nav>

          <div className="pill-end">
            {langLink}
            <ButtonLink href={buildTelHref(primary.id)} className="pill-call">{nav.call}</ButtonLink>
            <button
              ref={menuButton}
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? nav.menuClose : nav.menuOpen}
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav id="mobile-menu" className="sheet" aria-label={nav.primaryNavAria}>
            {([['services', nav.services, services.flatMap((g) => g.items)], ['shop', nav.shop, shop]] as const).map(([id, label, items]) => (
              <div key={id}>
                <button type="button" className="sheet-row" aria-expanded={section === id} aria-controls={`sheet-${id}`} onClick={() => setSection(section === id ? null : id)}>
                  {label} <ChevronDownIcon size={18} className="chev" />
                </button>
                {section === id ? (
                  <div id={`sheet-${id}`} className="sheet-sub">
                    {items.map((item) => <MenuRow key={item.href} item={item} onPick={closeAll} />)}
                  </div>
                ) : null}
              </div>
            ))}
            <AppLink href={workPath(locale)} className="sheet-row" onClick={closeAll}>{nav.work}</AppLink>
            <AppLink href={contactPath(locale)} className="sheet-row" onClick={closeAll}>{nav.contact}</AppLink>
            <AppLink href={switchLocalePath(pathname, other)} hrefLang={`${other}-IN`} className="sheet-row" onClick={closeAll}>{nav.switchLangAria}</AppLink>
            <div className="py-3">
              {BUSINESS.contacts.map((person) => (
                <a key={person.id} href={buildTelHref(person.id)} className="sheet-contact">
                  <span>{person.name[locale]}</span>
                  <span className="flex items-center gap-2 tabular-nums quiet"><PhoneIcon size={15} /> {person.phoneDisplay}</span>
                </a>
              ))}
            </div>
            <div className="grid gap-3">
              <ButtonLink href={workPath(locale)} kind="secondary" className="btn-block" onClick={closeAll}>{nav.work}</ButtonLink>
              <ButtonLink href={whatsapp} className="btn-block">WhatsApp</ButtonLink>
            </div>
          </nav>
        ) : null}
      </header>
    </>
  );
}
