import { BUSINESS, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { SERVICES } from '../../content/services.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { contactPath, homePath, servicePath, workPath } from '../../lib/routes.ts';
import { BrandLogo } from '../ui/BrandLogo.tsx';
import { ArrowUpRightIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';

export function Footer({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-4 border-frame bg-frame text-alu">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Shop identity */}
          <div className="md:col-span-5">
            <AppLink
              href={homePath(locale)}
              className="inline-flex items-center gap-3 text-white no-underline"
            >
              <BrandLogo className="h-10 w-auto shrink-0" />
              <span className="font-display text-lg font-bold leading-snug text-white">
                {BUSINESS.fullName[locale]}
              </span>
            </AppLink>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-alu">
              {BUSINESS.address.line[locale]}
            </p>
            <p className="mt-2 text-sm text-alu/90">{BUSINESS.hours.display[locale]}</p>

            <div className="mt-5 flex flex-col gap-1.5 text-sm">
              {BUSINESS.contacts.map((person) => (
                <div key={person.id} className="flex flex-wrap items-baseline gap-2">
                  <span className="font-medium text-white">{person.name[locale]}:</span>
                  <a
                    href={buildTelHref(person.id)}
                    className="font-mono tabular-nums text-alu underline-offset-4 hover:text-white hover:underline"
                  >
                    {person.phoneDisplay}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Services */}
          <div className="md:col-span-4">
            <h2 className="font-display text-base font-bold text-white">
              {copy.footer.servicesHeading}
            </h2>
            <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
              {SERVICES.map((svc) => (
                <li key={svc.slug}>
                  <AppLink
                    href={servicePath(locale, svc.slug)}
                    className="text-alu no-underline underline-offset-4 hover:text-white hover:underline"
                  >
                    {copy.services.items[svc.slug].name}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Pages & Facebook */}
          <div className="md:col-span-3">
            <h2 className="font-display text-base font-bold text-white">
              {copy.footer.linksHeading}
            </h2>
            <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
              <li>
                <AppLink
                  href={homePath(locale)}
                  className="text-alu no-underline underline-offset-4 hover:text-white hover:underline"
                >
                  {copy.footer.homeLink}
                </AppLink>
              </li>
              <li>
                <AppLink
                  href={workPath(locale)}
                  className="text-alu no-underline underline-offset-4 hover:text-white hover:underline"
                >
                  {copy.nav.work}
                </AppLink>
              </li>
              <li>
                <AppLink
                  href={contactPath(locale)}
                  className="text-alu no-underline underline-offset-4 hover:text-white hover:underline"
                >
                  {copy.nav.contact}
                </AppLink>
              </li>
              <li>
                <a
                  href={BUSINESS.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-alu no-underline underline-offset-4 hover:text-white hover:underline"
                >
                  <span>{copy.footer.facebookLink}</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-alu/20 pt-6 text-xs text-alu/85 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">
            © {year} {BUSINESS.shortName[locale]}
          </p>
          <p className="m-0">{copy.footer.rights}</p>
        </div>
      </div>
      {/* Spacer so the fixed 48px mobile bottom bar never covers footer text */}
      <div className="h-14 md:hidden" aria-hidden="true" />
    </footer>
  );
}
