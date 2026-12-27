import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { workKindPath } from '../../lib/routes.ts';
import { AppLink } from '../ui/Link.tsx';
import { Reveal } from '../ui/Reveal.tsx';
import { WorkIcon } from '../ui/WorkIcons.tsx';

export function IconDock({ locale }: { locale: Locale }) {
  const { dock } = getCopy(locale);
  return (
    <section aria-label={dock.aria} className="px-4 pb-20">
      <Reveal className="dock">
        {dock.items.map((item) => (
          <AppLink key={item.icon} href={workKindPath(locale, item.target)}>
            <WorkIcon name={item.icon} size={27} />
            <span>{item.label}</span>
          </AppLink>
        ))}
      </Reveal>
    </section>
  );
}
