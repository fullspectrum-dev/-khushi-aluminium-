import type { ServiceSlug } from '../../content/business.ts';

/** Main strokes first, then the finer detail. 420 x 300 each. */
const DRAWINGS: Record<ServiceSlug, readonly [string, string]> = {
  'aluminium-windows': [
    'M64 44h292v196H64zM78 58h264v168H78zM84 62h132v154H84zM204 62h132v154H204z',
    'M64 44l14 14M356 44l-14 14M64 240l14-14M356 240l-14-14M94 72h112v134H94zM214 72h112v134H214zM110 190l70-104M126 194l64-94M232 190l70-104M78 219h264M328 124v30M46 252h328M284 140h-34M258 133l-8 7 8 7',
  ],
  'aluminium-doors': [
    'M144 26h132v242H144zM156 38h108v230H156zM168 54h84v104h-84zM168 186h84v66h-84zM92 268h236',
    'M144 26l12 12M276 26l-12 12M182 146l54-78M196 150l48-68M156 170h108M254 162v24M150 66v16M150 146v16M150 226v16M156 38l108 128L156 268M168 219h84',
  ],
  partitions: [
    'M34 38h352v224H34zM44 48h332v204H44zM132 48v204M228 48v204M306 48v204M240 100h54v152h-54z',
    'M44 176h88M132 176h96M306 176h70M228 90h78M248 110h38v66h-38zM248 186h38v56h-38zM288 168v20M60 160l52-92M76 162l44-78M150 160l54-94M320 158l38-72M44 214h88M132 214h96M306 214h70',
  ],
  'steel-railing': [
    'M40 88h340v11H40zM30 226h360v24H30zM60 99h9v127h-9zM133 99h9v127h-9zM206 99h9v127h-9zM279 99h9v127h-9zM352 99h9v127h-9z',
    'M69 126h64M142 126h64M215 126h64M288 126h64M69 152h64M142 152h64M215 152h64M288 152h64M69 178h64M142 178h64M215 178h64M288 178h64M69 204h64M142 204h64M215 204h64M288 204h64M54 226h21M127 226h21M200 226h21M273 226h21M346 226h21M46 93h328',
  ],
  'glass-work': [
    'M78 44h178v192H78zM164 70h178v182H164z',
    'M84 50h166v180H84zM170 76h166v170H170zM98 216l118-150M114 222l84-106M186 230l122-140M206 236l118-134M164 70l6 6M342 70l-6 6M164 252l6-6M342 252l-6-6',
  ],
  'photo-framing': [
    'M100 24h220v252H100zM120 44h180v212H120zM150 76h120v148H150z',
    'M100 24l20 20M320 24l-20 20M100 276l20-20M320 276l-20-20M108 32h204v236H108zM144 70h132v160H144zM150 196l40-44 30 28 20-18 30 30M238 104a11 11 0 1 0 .1 0M160 214l84-124',
  ],
};

/** Copper line drawing. Always labelled as a drawing, never shown as a work photo. */
export function ServiceDrawing({ slug, label, className = 'h-full w-full' }: { slug: ServiceSlug; label: string; className?: string }) {
  const [main, detail] = DRAWINGS[slug];
  return (
    <svg viewBox="0 0 420 300" fill="none" role="img" aria-label={label} className={className} strokeLinejoin="round" strokeLinecap="round">
      <path className="draw-line" pathLength={1} d={main} stroke="#e8c9a4" strokeWidth={2} />
      <path className="draw-line" pathLength={1} d={detail} stroke="#b0794f" strokeWidth={1.3} />
    </svg>
  );
}
