import type { ServiceSlug } from '../../content/business.ts';
import type { WorkIconName } from '../../content/types.ts';

const PATHS: Record<WorkIconName, string> = {
  window: 'M3 4h18v16H3zM12 4v16M8 11v3M16 11v3M3 17.5h18',
  arch: 'M4 21V11a8 8 0 0 1 16 0v10zM4 12h16M12 3v18',
  openable: 'M4 3h16v18H4zM12 3v18M4 3l5 3v12l-5 3M20 3l-5 3v12l5 3',
  mesh: 'M4 4h16v16H4zM8 4v16M12 4v16M16 4v16M4 8h16M4 12h16M4 16h16',
  door: 'M6 3h12v18H6zM3 21h18M9 6.5h6v5H9zM15 14.5v2',
  meshDoor: 'M6 3h12v18H6zM3 21h18M6 11h12M10 3v8M14 3v8M6 7h12M15 14.5v2',
  cupboard: 'M3 4h18v16H3zM3 9h18M12 9v11M10 13v3M14 13v3',
  showcase: 'M4 8l3-4h10l3 4v12H4zM4 8h16M4 14h16M12 8v12',
  railing: 'M3 7h18M5 7v14M12 7v14M19 7v14M5 12h14M5 16h14M3 21h18',
  partition: 'M3 4h18v16H3zM9 4v16M15 4v16M3 13h6M15 13h6M13 12v2',
  glass: 'M4 4h12v14H4zM8 8h12v12H8zM11 16l5-5M14 17l3-3',
  frame: 'M4 3h16v18H4zM7.5 6.5h9v11h-9zM7.5 15l3-3 2.5 2.5 1.5-1.5 2 2',
  upvc: 'M3 4h18v16H3zM5.5 6.5h5v11h-5zM13.5 6.5h5v11h-5zM12 4v16',
};

export const SERVICE_ICON: Record<ServiceSlug, WorkIconName> = {
  'aluminium-windows': 'window',
  'aluminium-doors': 'door',
  partitions: 'partition',
  'steel-railing': 'railing',
  'glass-work': 'glass',
  'photo-framing': 'frame',
};

export function WorkIcon({ name, size = 22 }: { name: WorkIconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
