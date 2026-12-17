# खुशी एल्युमिनियम - Khushi Aluminium Website

Static, bilingual (Hindi default + English at `/en`) frontend-only website for **Khushi Aluminium Fabrication & Glass House**, Koini Bazar, Gopalganj, Bihar 841427.

## Quick Commands

```bash
npm install               # install dependencies
npm run dev               # local preview on http://localhost:3008
npm run brand:assets      # regenerate favicon, app icons, and 1200x630 og-image.png
npm run images:optimize   # process originals in raw-photos/ into AVIF/WebP in public/photos/
npm run build             # build static site into out/ (and dist/)
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build:release
npm run preview           # serve the static out/ folder on http://127.0.0.1:4173
npm run check:content     # fails if any photo placeholder remains
npm run typecheck         # strict TypeScript check
npm run test              # unit + static build integrity tests
npm run test:e2e          # Playwright end-to-end + axe accessibility tests against out/
```

## 1. How to change a phone number, address, or hours

Open **`src/content/business.ts`**.  
Every phone number, WhatsApp number, address, map coordinate, and opening-hours string on the entire website comes from that single file.

- Update `phoneDisplay` (e.g. `+91 96253 69398`), `phoneE164` (`+919625369398`), and `whatsappDigits` (`919625369398`) together for the contact you want to change.
- Run `npm run build && npm run test` to verify all `tel:` links and WhatsApp links update cleanly.

## 2. Photos and videos

See **`CONTENT_TODO.md`**.

## 3. How to build for production

Set your final domain in `NEXT_PUBLIC_SITE_URL` (no trailing slash) and run:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build:release
```

The release build intentionally fails if `NEXT_PUBLIC_SITE_URL` is missing, so canonical links, `hreflang`, `sitemap.xml`, and `robots.txt` never ship with a wrong domain.

## 4. How to upload `out/` to a static host

After building, upload the entire contents of the **`out/`** folder to any static host (Cloudflare Pages, Netlify, GitHub Pages, or standard cPanel/Nginx hosting):

- **Cloudflare Pages / Netlify:** Drag and drop the `out/` folder (or connect your repository with build command `npm run build:release`, publish directory `out`, and env var `NEXT_PUBLIC_SITE_URL`). Both hosts automatically apply `out/_headers` (security headers + CSP allowing only the Google Maps iframe) and `out/404.html`.
- **Shared hosting (cPanel / Nginx):** Upload everything inside `out/` into `public_html/` (or your site root) and configure the server to serve `404.html` on missing paths.

No server, database, login, or API key is required.
