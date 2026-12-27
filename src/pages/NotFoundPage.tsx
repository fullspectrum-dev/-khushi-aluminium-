import { getPrimaryContact, type Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { homePath } from '../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../lib/whatsapp.ts';
import { ButtonLink } from '../components/ui/Button.tsx';

export function NotFoundPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).notFound;
  return (
    <section className="nf">
      <p className="nf-code gradient-text" aria-hidden="true">{copy.code}</p>
      <h1 className="h2">{copy.heading}</h1>
      <p className="lead">{copy.body}</p>
      <div className="btn-row mt-4 justify-center">
        <ButtonLink href={homePath(locale)}>{copy.goHome}</ButtonLink>
        <ButtonLink href={buildQuickWhatsappUrl(getPrimaryContact().id, locale)} kind="secondary">{copy.messageWhatsapp}</ButtonLink>
      </div>
    </section>
  );
}
