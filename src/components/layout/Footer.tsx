import { useEffect, useState, type ReactNode } from 'react';
import { BUSINESS, getPrimaryContact, type Locale, type ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { WORDMARK } from '../../content/wordmark.ts';
import { buildMapsDirectionsHref, buildTelHref } from '../../lib/phone.ts';
import { areasPath, contactPath, homePath, servicePath, workKindPath, workPath } from '../../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { BrandLogo } from '../ui/BrandLogo.tsx';
import { ChevronDownIcon, FacebookIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';

export function Footer({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const foot = copy.footer;
  const primary = getPrimaryContact();
  const mark = WORDMARK[locale];
  // Lists are plain and open in the prerendered page. On phones each heading becomes a button that folds its list.
  const [folds, setFolds] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 767px)');
    const sync = () => setFolds(phone.matches);
    sync();
    phone.addEventListener('change', sync);
    return () => phone.removeEventListener('change', sync);
  }, []);

  const service = (slug: ServiceSlug) => (
    <AppLink href={servicePath(locale, slug)}>{copy.services.items[slug].name}</AppLink>
  );
  const columns: readonly { heading: string; items: readonly ReactNode[] }[] = [
    {
      heading: foot.windowsHeading,
      items: [
        service('aluminium-windows'),
        service('aluminium-doors'),
        <AppLink href={workKindPath(locale, 'upvc')}>{copy.upvc.heading}</AppLink>,
        service('partitions'),
      ],
    },
    { heading: foot.glassHeading, items: [service('glass-work'), service('steel-railing'), service('photo-framing'), <span>{foot.fiberWork}</span>] },
    {
      heading: foot.shopHeading,
      items: [
        <AppLink href={workPath(locale)}>{copy.nav.work}</AppLink>,
        <AppLink href={`${servicePath(locale, 'aluminium-windows')}#process`}>{copy.nav.howMade}</AppLink>,
        <AppLink href={`${contactPath(locale)}#workshop`}>{copy.nav.ourWorkshop}</AppLink>,
        <AppLink href={`${contactPath(locale)}#visit`}>{copy.nav.visitShop}</AppLink>,
        <AppLink href={areasPath(locale)}>{foot.areas}</AppLink>,
      ],
    },
    {
      heading: foot.contactHeading,
      items: BUSINESS.contacts.map((person) => (
        <a href={buildTelHref(person.id)} className="tabular-nums">
          <span className="block! min-h-0! py-1">{person.name[locale]}<br />{person.phoneDisplay}</span>
        </a>
      )),
    },
  ];

  const socials = [
    { href: BUSINESS.facebookUrl, label: copy.nav.facebook, icon: <FacebookIcon /> },
    { href: buildQuickWhatsappUrl(primary.id, locale), label: 'WhatsApp', icon: <WhatsAppIcon /> },
    { href: buildTelHref(primary.id), label: copy.nav.call, icon: <PhoneIcon /> },
    { href: buildMapsDirectionsHref(), label: copy.bento.directions, icon: <MapPinIcon /> },
  ];

  return (
    <footer className="footer later" data-hide-float>
      <div className="footer-curve" aria-hidden="true" />
      <svg className={`wordmark ${locale === 'hi' ? 'wordmark-hi' : ''}`} viewBox={`${mark.x} ${mark.y} ${mark.width} ${-mark.y}`} aria-hidden="true">
        {/* The outline shows only outside the letters, which hides the seams where strokes overlap. */}
        <mask id="wordmark-edge" maskUnits="userSpaceOnUse" x={mark.x - 20} y={mark.y - 20} width={mark.width + 40} height={mark.below - mark.y + 40}>
          <rect x={mark.x - 20} y={mark.y - 20} width={mark.width + 40} height={mark.below - mark.y + 40} fill="#fff" />
          <path d={mark.d} fill="#000" />
        </mask>
        <path d={mark.d} fill="#fff" fillOpacity={0.05} />
        <path d={mark.d} stroke="#fff" strokeOpacity={0.16} strokeWidth={mark.width / 400} mask="url(#wordmark-edge)" fill="none" />
      </svg>
      <div className="foot-panel">
        <div className="foot-cols">
          {columns.map((col, i) => (
            <div key={col.heading} className="foot-col" data-open={!folds || open === col.heading}>
              <h2 className="text-[14px]">
                {folds ? (
                  <button type="button" className="foot-head" aria-expanded={open === col.heading} aria-controls={`foot-${i}`} onClick={() => setOpen(open === col.heading ? null : col.heading)}>
                    {col.heading} <ChevronDownIcon className="chev" />
                  </button>
                ) : (
                  <span className="foot-head">{col.heading}</span>
                )}
              </h2>
              <ul id={`foot-${i}`} className="foot-list">
                {col.items.map((item, n) => <li key={n}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="foot-end">
          <AppLink href={homePath(locale)} className="brand" aria-label={copy.nav.homeAria}>
            <BrandLogo />
            <span>{BUSINESS.shortName[locale]}</span>
          </AppLink>
          <div>
            <div className="socials">
              {socials.map((s) => (
                <a key={s.href} href={s.href} aria-label={s.label} {...(s.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{s.icon}</a>
              ))}
            </div>
            <div className="foot-meta">
              <p>© {new Date().getFullYear()} {BUSINESS.fullName[locale]}</p>
              <p>{BUSINESS.address.line[locale]}</p>
              <p>{BUSINESS.hours.display[locale]}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
