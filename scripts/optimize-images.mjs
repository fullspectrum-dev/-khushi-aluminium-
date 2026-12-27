import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const rawDir = path.join(rootDir, 'raw-photos');
const outDir = path.join(rootDir, 'public', 'photos');
const manifestPath = path.join(rootDir, 'src', 'content', 'photo-manifest.ts');

const TARGET_WIDTHS = [240, 480, 800, 1200, 1800];

// Shown edge to edge in the home reel, so they also get a version at the original's own width.
const FULL_WIDTH_IDS = new Set(['window-kitchen', 'window-arch-black', 'sliding-unit-six', 'cupboard-loft', 'shopfront']);

// Existing files are kept. Run with --force after changing the touch-up settings or replacing an original.
const force = process.argv.includes('--force');

const EXPECTED = [
  { id: 'window-field-wide', filename: 'window-field-wide.jpg', fallback: [1600, 1000] },
  { id: 'window-kitchen', filename: 'window-kitchen.jpg', fallback: [1200, 900] },
  { id: 'window-three-panel', filename: 'window-three-panel.jpg', fallback: [900, 1200] },
  { id: 'window-brown-grille', filename: 'window-brown-grille.jpg', fallback: [900, 1200] },
  { id: 'window-arch-grille', filename: 'window-arch-grille.jpg', fallback: [900, 1200] },
  { id: 'window-arch-black', filename: 'window-arch-black.jpg', fallback: [1200, 900] },
  { id: 'door-new', filename: 'door-new.jpg', fallback: [900, 1200] },
  { id: 'door-brown', filename: 'door-brown.jpg', fallback: [900, 1200] },
  { id: 'door-floral', filename: 'door-floral.jpg', fallback: [900, 1200] },
  { id: 'cupboard-wood', filename: 'cupboard-wood.jpg', fallback: [1200, 900] },
  { id: 'sliding-shutters', filename: 'sliding-shutters.jpg', fallback: [1200, 900] },
  { id: 'glass-sliding-door', filename: 'glass-sliding-door.jpg', fallback: [900, 1200] },
  { id: 'railing-welding', filename: 'railing-welding.jpg', fallback: [900, 1200] },
  { id: 'mesh-frames', filename: 'mesh-frames.jpg', fallback: [900, 1200] },
  { id: 'sections-brown', filename: 'sections-brown.jpg', fallback: [900, 1200] },
  { id: 'sections-bench', filename: 'sections-bench.jpg', fallback: [1200, 900] },
  { id: 'window-workshop', filename: 'window-workshop.jpg', fallback: [900, 1200] },
  { id: 'cutting-saw', filename: 'cutting-saw.jpg', fallback: [1200, 900] },
  { id: 'delivery', filename: 'delivery.jpg', fallback: [900, 1200] },
  { id: 'shopfront', filename: 'shopfront.jpg', fallback: [1600, 1000] },
  { id: 'shutter-frames-glass', filename: 'shutter-frames-glass.jpg', fallback: [960, 1280] },
  { id: 'door-mesh-top', filename: 'door-mesh-top.jpg', fallback: [960, 1280] },
  { id: 'window-arch-frosted-side', filename: 'window-arch-frosted-side.jpg', fallback: [960, 1280] },
  { id: 'window-frame-bench', filename: 'window-frame-bench.jpg', fallback: [960, 1280] },
  { id: 'shutters-wood-glass', filename: 'shutters-wood-glass.jpg', fallback: [960, 1280] },
  { id: 'window-openable-grille', filename: 'window-openable-grille.jpg', fallback: [960, 1280] },
  { id: 'window-oval', filename: 'window-oval.jpg', fallback: [960, 1280] },
  { id: 'cupboard-loft', filename: 'cupboard-loft.jpg', fallback: [1280, 960] },
  { id: 'doors-leaf-pair', filename: 'doors-leaf-pair.jpg', fallback: [960, 1280] },
  { id: 'sliding-unit-shop', filename: 'sliding-unit-shop.jpg', fallback: [960, 1280] },
  { id: 'window-arch-floral-pair', filename: 'window-arch-floral-pair.jpg', fallback: [960, 1280] },
  { id: 'windows-sliding-tinted', filename: 'windows-sliding-tinted.jpg', fallback: [960, 1280] },
  { id: 'mesh-screen', filename: 'mesh-screen.jpg', fallback: [960, 1280] },
  { id: 'delivery-wood-frames', filename: 'delivery-wood-frames.jpg', fallback: [960, 1280] },
  { id: 'doors-leaf-three', filename: 'doors-leaf-three.jpg', fallback: [960, 1280] },
  { id: 'glass-showcase', filename: 'glass-showcase.jpg', fallback: [960, 1280] },
  { id: 'window-mirror-glass', filename: 'window-mirror-glass.jpg', fallback: [960, 1280] },
  { id: 'window-three-track', filename: 'window-three-track.jpg', fallback: [960, 1280] },
  { id: 'window-wood-arch', filename: 'window-wood-arch.jpg', fallback: [960, 1280] },
  { id: 'shutters-wood-stack', filename: 'shutters-wood-stack.jpg', fallback: [960, 1280] },
  { id: 'window-arch-frosted', filename: 'window-arch-frosted.jpg', fallback: [960, 1280] },
  { id: 'window-wood-openable', filename: 'window-wood-openable.jpg', fallback: [960, 1280] },
  { id: 'shutters-wood-evening', filename: 'shutters-wood-evening.jpg', fallback: [960, 1280] },
  { id: 'window-wood-top-open', filename: 'window-wood-top-open.jpg', fallback: [960, 1280] },
  { id: 'windows-arch-hall', filename: 'windows-arch-hall.jpg', fallback: [960, 1280] },
  { id: 'window-wood-six', filename: 'window-wood-six.jpg', fallback: [960, 1280] },
  { id: 'railing-stairs', filename: 'railing-stairs.jpg', fallback: [960, 1280] },
  { id: 'window-wood-sliding', filename: 'window-wood-sliding.jpg', fallback: [960, 1280] },
  { id: 'sliding-unit-six', filename: 'sliding-unit-six.jpg', fallback: [1280, 960] },
  { id: 'railing-stairs-knob', filename: 'railing-stairs-knob.jpg', fallback: [960, 1280] },
];

fs.mkdirSync(rawDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const entries = {};
let processedCount = 0;
let missingCount = 0;

async function processPhoto(item) {
  const inputPath = path.join(rawDir, item.filename);
  if (!fs.existsSync(inputPath)) {
    missingCount += 1;
    entries[item.id] = {
      id: item.id,
      filename: item.filename,
      available: false,
      width: item.fallback[0],
      height: item.fallback[1],
      widths: [],
      tint: '#1a1512',
    };
    return;
  }

  // Auto-orient from EXIF, strip all metadata (default without .withMetadata())
  // Also a light touch-up (levels, colour, sharpness); originals in raw-photos/ stay untouched.
  const rotatedBuffer = await sharp(inputPath)
    .rotate()
    .normalise({ lower: 1, upper: 99 })
    .modulate({ brightness: 1.03, saturation: 1.1 })
    .sharpen({ sigma: 0.8 })
    .png()
    .toBuffer();
  const meta = await sharp(rotatedBuffer).metadata();
  const srcWidth = meta.width ?? item.fallback[0];
  const srcHeight = meta.height ?? item.fallback[1];

  // Never upscale past original width
  const widths = TARGET_WIDTHS.filter((w) => w <= srcWidth);
  if (widths.length === 0) {
    widths.push(srcWidth);
  }
  // Also keep the full original width when the largest step would throw away a lot of real detail.
  const largest = widths[widths.length - 1];
  if (largest < srcWidth && (FULL_WIDTH_IDS.has(item.id) || largest < srcWidth * 0.7)) {
    widths.push(srcWidth);
  }

  for (const w of widths) {
    const avifPath = path.join(outDir, `${item.id}-${w}.avif`);
    const webpPath = path.join(outDir, `${item.id}-${w}.webp`);
    const resized = () => sharp(rotatedBuffer).resize({ width: w, withoutEnlargement: true });
    if (force || !fs.existsSync(avifPath)) await resized().avif({ quality: 52, effort: 4 }).toFile(avifPath);
    if (force || !fs.existsSync(webpPath)) await resized().webp({ quality: 78 }).toFile(webpPath);
  }

  // One dark colour taken from the photo, used behind it in the framed cards.
  const { channels } = await sharp(rotatedBuffer).resize({ width: 40 }).removeAlpha().stats();
  const mean = channels.slice(0, 3).map((c) => c.mean);
  const grey = (mean[0] + mean[1] + mean[2]) / 3;
  const tint = `#${mean
    .map((v) => Math.max(0, Math.min(255, Math.round((grey + (v - grey) * 2.4) * 0.36))).toString(16).padStart(2, '0'))
    .join('')}`;

  entries[item.id] = {
    id: item.id,
    filename: item.filename,
    available: true,
    width: srcWidth,
    height: srcHeight,
    widths,
    tint,
  };
  processedCount += 1;
  console.log(`Optimized ${item.filename} (${srcWidth}x${srcHeight}) -> widths [${widths.join(', ')}]`);
}

// Four at a time; keys are reserved first so the manifest keeps its order.
for (const item of EXPECTED) entries[item.id] = null;
const queue = [...EXPECTED];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) await processPhoto(item);
  }),
);

const fileContent = `export interface PhotoManifestEntry {
  readonly id: string;
  readonly filename: string;
  readonly available: boolean;
  readonly width: number;
  readonly height: number;
  readonly widths: readonly number[];
  readonly tint: string;
}

/**
 * Generated by \`npm run images:optimize\` from files placed in \`raw-photos/\`.
 * While \`available\` is false, the UI renders an honest, aspect-ratio-locked placeholder
 * and \`npm run check:content\` exits non-zero so the site cannot be published incomplete.
 */
export const PHOTO_MANIFEST: Record<string, PhotoManifestEntry> = ${JSON.stringify(entries, null, 2)};
`;

fs.writeFileSync(manifestPath, fileContent, 'utf8');
console.log(`Done. Processed: ${processedCount}, Missing: ${missingCount}. Manifest updated.`);
