import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { enquiryPath } from '../../lib/routes.ts';
import { ButtonLink } from './Button.tsx';
import { Reveal, SplitHeading } from './Reveal.tsx';

export function CtaPanel({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  return (
    <section className="later px-4 pb-16" data-hide-float>
      <Reveal className="cta centre">
        <SplitHeading lines={[copy.cta.heading]} className="h2-cta" />
        <p className="lead">{copy.cta.text}</p>
        <div className="btn-row">
          <ButtonLink href={enquiryPath(locale)}>{copy.hero.primaryCta}</ButtonLink>
          <ButtonLink href={buildTelHref(getPrimaryContact().id)} kind="secondary">{copy.nav.call}</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
