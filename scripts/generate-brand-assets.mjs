import fs from 'node:fs';
import path from 'node:path';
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

// 1200x630 Open Graph share card grounded in the window + signboard palette
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#EEF0EC"/>
  <!-- Outer double-track border -->
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#17191A" stroke-width="4"/>
  <rect x="38" y="38" width="1124" height="554" fill="none" stroke="#17191A" stroke-width="1.5" stroke-opacity="0.45"/>

  <!-- Right side: framed black sliding window revealing green paddy field -->
  <g transform="translate(650, 96)">
    <rect x="0" y="0" width="466" height="438" fill="#17191A"/>
    <rect x="18" y="18" width="430" height="402" fill="#DCE8E4"/>
    <!-- Sky & green field -->
    <path d="M18 220 C90 194 150 206 218 190 C286 174 358 196 448 186 L448 250 L18 250 Z" fill="#6F915A"/>
    <rect x="18" y="246" width="430" height="174" fill="#5E8C3A"/>
    <polygon points="18,300 448,286 448,348 18,360" fill="#71A048"/>
    <polygon points="18,360 448,348 448,420 18,420" fill="#4B752C"/>
    <!-- Bottom double track -->
    <rect x="18" y="402" width="430" height="18" fill="#1E2123"/>
    <line x1="18" y1="408" x2="448" y2="408" stroke="#C9CED0" stroke-width="2"/>
    <line x1="18" y1="414" x2="448" y2="414" stroke="#8E9699" stroke-width="2"/>
    <!-- Left shutter -->
    <rect x="20" y="22" width="218" height="380" fill="none" stroke="#17191A" stroke-width="18"/>
    <polygon points="36,386 122,42 154,42 68,386" fill="#FFFFFF" fill-opacity="0.28"/>
    <!-- Right shutter slid open -->
    <rect x="108" y="22" width="218" height="380" fill="none" stroke="#1F2325" stroke-width="18"/>
    <rect x="319" y="182" width="8" height="60" fill="#C9CED0"/>
    <!-- Mitred corner highlights -->
    <line x1="0" y1="0" x2="18" y2="18" stroke="#C9CED0" stroke-width="1.5" stroke-opacity="0.6"/>
    <line x1="466" y1="0" x2="448" y2="18" stroke="#C9CED0" stroke-width="1.5" stroke-opacity="0.6"/>
    <line x1="0" y1="438" x2="18" y2="420" stroke="#C9CED0" stroke-width="1.5" stroke-opacity="0.6"/>
    <line x1="466" y1="438" x2="448" y2="420" stroke="#C9CED0" stroke-width="1.5" stroke-opacity="0.6"/>
  </g>

  <!-- Left side: Brand logo oval & clear Latin lockup -->
  <g transform="translate(88, 108)">
    <ellipse cx="74" cy="44" rx="72" ry="42" fill="#FFFFFF" stroke="#17191A" stroke-width="4"/>
    <path d="M48 17H62V40L84 17H102L77 42.5L104 71H85.5L62 46V71H48V17Z" fill="#17191A"/>
    <path d="M18 57C37 39 76 30 128 28C86 37 52 48 25 66L18 57Z" fill="#D3221C"/>
  </g>

  <text x="88" y="294" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" font-weight="800" fill="#17191A">Khushi</text>
  <text x="88" y="366" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" font-weight="800" fill="#17191A">Aluminium</text>
  <rect x="88" y="392" width="120" height="6" fill="#D3221C"/>
  <text x="88" y="438" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="600" fill="#4A332B">Fabrication &amp; Glass House</text>
  <text x="88" y="486" font-family="DejaVu Sans, Arial, sans-serif" font-size="21" fill="#52595B">Koini Bazar, Gopalganj, Bihar 841427</text>
  <text x="88" y="528" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" fill="#52595B">Windows · Doors · Partitions · Steel Railing · Glass · Framing</text>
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
  background_color: '#EEF0EC',
  theme_color: '#17191A',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};

fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('Generated brand icons, manifest, and 1200x630 og-image.png in public/.');
