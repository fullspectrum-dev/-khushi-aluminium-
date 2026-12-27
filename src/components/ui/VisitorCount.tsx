import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useVisitorCount } from '../../lib/visitors.ts';

/** Each digit is a strip of 0-9 that rolls to its place. Disappears if there is no live connection. */
export function VisitorCount({ locale }: { locale: Locale }) {
  const { visitorOne, visitorMany } = getCopy(locale).hero;
  const count = useVisitorCount();
  if (count === null) return null;
  const digits = [...String(count)];
  const label = count === 1 ? visitorOne : visitorMany;
  return (
    <p className="visitors">
      <span className="visitors-dot" aria-hidden="true" />
      <span className="sr-only">{`${count} ${label}`}</span>
      <span className="visitors-roll" aria-hidden="true">
        {digits.map((digit, i) => (
          // Counted from the right, so the ones stay the ones when the number grows.
          <span key={digits.length - i} style={{ transform: `translateY(-${Number(digit) * 10}%)` }} />
        ))}
      </span>
      <span aria-hidden="true">{label}</span>
    </p>
  );
}
