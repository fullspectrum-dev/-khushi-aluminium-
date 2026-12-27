import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useVisitorCount } from '../../lib/visitors.ts';

/** Starts at 1, this visitor; disappears if the counter does not answer. */
export function VisitorCount({ locale }: { locale: Locale }) {
  const { visitorOne, visitorMany } = getCopy(locale).hero;
  const count = useVisitorCount();
  if (count === null) return null;
  return (
    <p className="visitors">
      <span className="visitors-dot" aria-hidden="true" />
      <span>{count.toLocaleString('en-IN')} {count === 1 ? visitorOne : visitorMany}</span>
    </p>
  );
}
