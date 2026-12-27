# खुशी एल्युमिनियम · Khushi Aluminium

A fast, bilingual (Hindi and English) website for **Khushi Aluminium Fabrication & Glass House**, Koini Bazar, Gopalganj, Bihar 841427.

It shows the shop's work and lets customers send their window or door measurements straight to WhatsApp. It is a static site: no backend, database, login or API key is needed to run it.

![Khushi Aluminium](public/og-image.png)

## Features

- **Two languages:** Hindi by default, English under `/en`
- **Services:** aluminium windows and doors, partitions, steel railing, glass work and photo framing, each with its own page
- **Enquiry tool:** enter the size and a ready-made WhatsApp message is prepared
- **Gallery:** real shop photos and videos with a full-page photo view
- **Animations:** typed headlines, drifting photo rows, particle shapes, a sliding window you can drag, and a four-step "how your window is made" scroll sequence
- **Dark design:** one dark theme with copper accents
- **Accessible:** keyboard friendly, with reduced-motion and low-data fallbacks
- **SEO:** prerendered pages, `hreflang`, sitemap, robots file and business structured data

## Tech stack

| Area | Tools |
|------|-------|
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Animation | CSS, a small 2D canvas, GSAP and ScrollTrigger (loaded only on the windows page) |
| Build | Vite, with a custom prerender script |
| Images | Sharp (AVIF and WebP) |
| Testing | Vitest, Playwright, axe |
| Fonts | Inter, IBM Plex Sans, Poppins for Hindi (self-hosted) |

## Getting started

**Requirements:** Node.js 22.12 or newer.

```bash
git clone https://github.com/fullspectrum-dev/-khushi-aluminium-.git
cd -- -khushi-aluminium-
npm install
npm run dev
```

Open <http://localhost:3008>.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the development server on port 3008 |
| `npm run build` | Build and prerender the site into `out/` |
| `npm run build:release` | Production build, used by Vercel |
| `npm run preview` | Serve `out/` on <http://127.0.0.1:4173> |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Unit and static build tests |
| `npm run test:e2e` | End-to-end and accessibility tests against `out/` |
| `npm run check:content` | Check that all shop photos are present |
| `npm run images:optimize` | Turn `raw-photos/` into web images |
| `npm run brand:assets` | Regenerate icons and the social preview image |
| `npm run brand:wordmark` | Regenerate the large footer wordmark |

## Project structure

```text
├── public/          Static files: photos, videos, icons, headers
├── raw-photos/      Original photos used to make the web images
├── scripts/         Image, brand and prerender scripts
├── src/
│   ├── components/  Layout, sections, service pages, gallery, enquiry and window drawings
│   ├── content/     Business details, text in both languages, services, media lists
│   ├── lib/         Routing, SEO, phone, WhatsApp and measurement helpers
│   └── pages/       Home, service, work, contact and 404 pages
└── tests/           Unit and end-to-end tests
```

## Editing content

| To change | Edit |
|-----------|------|
| Phone, WhatsApp, address, hours, map | `src/content/business.ts` |
| Hindi text | `src/content/copy.hi.ts` |
| English text | `src/content/copy.en.ts` |
| Services | `src/content/services.ts` |
| Customer reviews | `src/content/reviews.ts` (shown on the home page once there are three real ones) |
| Photos | `src/content/gallery.ts` and `scripts/optimize-images.mjs` |
| Videos | `public/videos/` and `src/content/videos.ts` |

**Adding a photo:** put the original in `raw-photos/`, list it in both files above, then run `npm run images:optimize`.

See [CONTENT_TODO.md](CONTENT_TODO.md) for pending photos and details to confirm.

## Deployment

Set the final domain (without a trailing slash) and build:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build:release
```

Then publish the `out/` folder to any static host, such as Vercel, Netlify, Cloudflare Pages or Nginx. On a Git-connected host, use:

- **Build command:** `npm run build:release`
- **Output directory:** `out`
- **Environment variable:** `NEXT_PUBLIC_SITE_URL`

Without the variable, the build uses the address in `scripts/site-url.mjs`. It stops if the address is not `https://` or points to your own computer, so search engines never receive wrong links.

**Vercel** reads the build command, output folder and security headers from `vercel.json`. The site address comes from Vercel's own project address. Netlify and Cloudflare Pages read the headers from `public/_headers`; keep the two files the same.

### Visitor count

The home page shows how many people have the site on screen right now, for example "3 live visitors", and the number rolls as people come and go. It works without a server, database or key: open pages find each other through the free public [EMQX broker](https://www.emqx.com/en/mqtt/public-mqtt5-broker). That broker is meant for testing and promises no uptime; if it cannot be reached, the number is hidden. For a guarantee, use a broker of your own: change `BROKER` in `src/lib/visitors.ts` and the address in `vercel.json` and `public/_headers`.

## Usage rights

The shop name, logo, photos and videos belong to Khushi Aluminium Fabrication & Glass House. Please do not reuse them without permission.
