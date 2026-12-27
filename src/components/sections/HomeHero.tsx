import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { getPhotoMeta } from '../../content/gallery.ts';
import { enquiryPath, workPath } from '../../lib/routes.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { AppLink } from '../ui/Link.tsx';
import { Marquee } from '../ui/Marquee.tsx';
import { FramedPhoto } from '../ui/Photo.tsx';
import { Typed } from '../ui/Typed.tsx';
import { VisitorCount } from '../ui/VisitorCount.tsx';
import { WorkIcon } from '../ui/WorkIcons.tsx';

/** [large photo, narrow photo] */
const ROWS: readonly (readonly (readonly [string, string])[])[] = [
  [
    ['window-kitchen', 'window-oval'],
    ['window-arch-black', 'window-wood-arch'],
    ['cupboard-loft', 'doors-leaf-pair'],
    ['sliding-unit-six', 'window-openable-grille'],
    ['glass-showcase', 'glass-sliding-door'],
    ['window-wood-six', 'door-mesh-top'],
    ['shopfront', 'sections-brown'],
  ],
  [
    ['windows-arch-hall', 'door-brown'],
    ['cupboard-wood', 'shutters-wood-glass'],
    ['railing-stairs', 'railing-stairs-knob'],
    ['sections-bench', 'mesh-frames'],
    ['windows-sliding-tinted', 'window-arch-frosted'],
    ['window-mirror-glass', 'door-floral'],
    ['window-wood-sliding', 'window-three-panel'],
  ],
];

export function HomeHero({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="wrap centre">
        <h1 id="hero-heading" className="sr-only">{copy.hero.headline}</h1>
        <Typed phrases={copy.hero.phrases} locale={locale} />
        <p className="hero-lead">{copy.hero.lead}</p>
        <div className="btn-row">
          <ButtonLink href={enquiryPath(locale)}>{copy.hero.primaryCta}</ButtonLink>
          <ButtonLink href={workPath(locale)} kind="secondary">{copy.hero.secondaryCta}</ButtonLink>
          <VisitorCount locale={locale} />
        </div>
      </div>
      <div className="hero-rows">
        {ROWS.map((row, r) => (
          <Marquee key={r} seconds={80} reverse={r === 1} label={copy.wall.aria}>
            {row.map(([id, side], i) => (
              <li key={id}>
                <AppLink href={workPath(locale)} aria-label={getPhotoMeta(id)?.caption[locale]}>
                  <FramedPhoto id={id} side={side} locale={locale} priority={r === 0 && i < 2} decorative />
                </AppLink>
              </li>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}

export function WorkStrip({ locale }: { locale: Locale }) {
  const { strip } = getCopy(locale);
  return (
    <section className="strip">
      <p>{strip.line}</p>
      <Marquee gap={56} label={strip.line}>
        {strip.items.map((item) => (
          <li key={item.label}><WorkIcon name={item.icon} size={26} />{item.label}</li>
        ))}
      </Marquee>
    </section>
  );
}
