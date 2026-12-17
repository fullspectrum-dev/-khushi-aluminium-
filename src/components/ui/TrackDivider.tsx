/**
 * Section divider modelled on a two-track sliding window section:
 * two thin parallel lines with a crisp 4px channel between them.
 */
export function TrackDivider({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const borderClass = tone === 'dark' ? 'border-alu/25' : 'border-frame/25';
  const railClass = tone === 'dark' ? 'bg-frame' : 'bg-wall-deep/70';

  return (
    <div aria-hidden="true" className="w-full select-none">
      <div className={`h-1.5 w-full border-y ${borderClass} ${railClass}`} />
    </div>
  );
}
