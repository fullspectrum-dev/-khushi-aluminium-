import fs from 'node:fs';
import path from 'node:path';
import * as fontkit from 'fontkit';
import sharp from 'sharp';

const rootDir = process.cwd();
const publicDir = path.join(rootDir, 'public');
fs.mkdirSync(publicDir, { recursive: true });

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="8" fill="#17191A"/>
  <ellipse cx="32" cy="32" rx="28" ry="18" fill="#FFFFFF" stroke="#C9CED0" stroke-width="1.2"/>
  <path d="M21 20H27.2V30L36.8 20H44.4L33.6 31.1L45.2 44H37.3L27.2 32.8V44H21V20Z" fill="#17191A"/>
  <path d="M8.5 38C17 30.2 34 26 55.5 25C38 29 23.5 34.2 12 42L8.5 38Z" fill="#D3221C"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvg, 'utf8');

const iconSizes = [
  { file: 'favicon-32x32.png', size: 32 },
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
];

for (const { file, size } of iconSizes) {
  await sharp(Buffer.from(faviconSvg))
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(path.join(publicDir, file));
}

// 1200x630 share card: the drawn window in copper lines on the site's dark page.
// Text becomes paths, so the picture is the same on every computer.
const inter = fontkit
  .create(fs.readFileSync(path.join(rootDir, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')))
  .getVariation({ wght: 300 });

function text(value, x, y, size, fill) {
  const scale = size / inter.unitsPerEm;
  const run = inter.layout(value);
  let pen = 0;
  const d = run.glyphs
    .map((glyph, i) => {
      const at = x + pen * scale;
      pen += run.positions[i].xAdvance;
      return glyph.path.scale(scale, -scale).translate(at, y).toSVG();
    })
    .join('');
  return `<path d="${d}" fill="${fill}"/>`;
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <defs>
    <radialGradient id="glow" cx="0.74" cy="0.46" r="0.6">
      <stop offset="0" stop-color="#B0794F" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#B0794F" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="head" x1="80" y1="230" x2="560" y2="420" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.38" stop-color="#F3DCBF"/>
      <stop offset="0.7" stop-color="#D9A978"/><stop offset="1" stop-color="#B0794F"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#0A0A0A"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(650 104)" stroke-linejoin="round">
    <rect x="0" y="0" width="470" height="420" stroke="#E8C9A4" stroke-width="3"/>
    <rect x="18" y="18" width="434" height="384" stroke="#D9A978" stroke-width="2"/>
    <path d="M0 0l18 18M470 0l-18 18M0 420l18-18M470 420l-18-18M18 392h434" stroke="#D9A978" stroke-width="2"/>
    <circle cx="380" cy="96" r="24" stroke="#F2C8A9" stroke-width="2"/>
    <path d="M330 236c50-22 80-4 122-12M330 280h122M330 330l122-14" stroke="#E8C9A4" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="26" y="26" width="216" height="360" fill="#15100C" fill-opacity="0.55" stroke="#E8C9A4" stroke-width="3"/>
    <rect x="44" y="44" width="180" height="324" fill="#D9A978" fill-opacity="0.08" stroke="#B0794F" stroke-width="2"/>
    <rect x="112" y="26" width="216" height="360" fill="#15100C" fill-opacity="0.4" stroke="#E8C9A4" stroke-width="3"/>
    <rect x="130" y="44" width="180" height="324" fill="#D9A978" fill-opacity="0.08" stroke="#B0794F" stroke-width="2"/>
    <path d="M150 340L262 72M178 340L290 72M60 340L108 226" stroke="#D9A978" stroke-opacity="0.5" stroke-width="2"/>
    <rect x="314" y="176" width="8" height="60" rx="2" fill="#F2C8A9"/>
  </g>
  <g transform="translate(80 92)">
    <ellipse cx="74" cy="44" rx="72" ry="42" fill="#FFFFFF"/>
    <path d="M48 17H62V40L84 17H102L77 42.5L104 71H85.5L62 46V71H48V17Z" fill="#17191A"/>
    <path d="M18 57C37 39 76 30 128 28C86 37 52 48 25 66L18 57Z" fill="#D3221C"/>
  </g>
  ${text('Khushi', 76, 306, 92, 'url(#head)')}
  ${text('Aluminium', 76, 402, 92, 'url(#head)')}
  ${text('Fabrication & Glass House', 80, 464, 28, '#FFFFFF')}
  ${text('Koini Bazar, Gopalganj, Bihar', 80, 508, 24, '#BDB7B1')}
</svg>`;

await sharp(Buffer.from(ogSvg))
  .resize(1200, 630)
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDir, 'og-image.png'));

const manifest = {
  name: 'खुशी एल्युमिनियम - Khushi Aluminium Fabrication & Glass House',
  short_name: 'Khushi Aluminium',
  start_url: '/',
  display: 'standalone',
  background_color: '#0a0a0a',
  theme_color: '#0a0a0a',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};

fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('Generated brand icons, manifest, and 1200x630 og-image.png in public/.');
