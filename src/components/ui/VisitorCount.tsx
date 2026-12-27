import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useVisitorCount } from '../../lib/visitors.ts';

/** Keeps its place while loading so the buttons do not jump; disappears if there is no count. */
export function VisitorCount({ locale }: { locale: Locale }) {
  const { visitorOne, visitorMany } = getCopy(locale).hero;
  const count = useVisitorCount();
  if (count === null) return null;
  return (
    <p className="visitors" data-ready={count !== undefined}>
      <span className="visitors-dot" aria-hidden="true" />
      <span>{(count ?? 0).toLocaleString('en-IN')} {count === 1 ? visitorOne : visitorMany}</span>
    </p>
  );
}
