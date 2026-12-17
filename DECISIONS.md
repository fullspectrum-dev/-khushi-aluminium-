# Design & Engineering Decisions - Khushi Aluminium

## 1. Framework & Static Export Adaptation
- **Decision:** Keep the workspace's Vite + React 19 + Tailwind CSS v4 runtime (required by the hosting preview environment) and pair it with a React 19 SSR pre-render pipeline (`scripts/prerender.mjs`) that emits a complete, zero-JS-readable static site into `out/` (and mirrors `dist/` for container deployment).
- **Why:** Switching the container runtime to Next.js would break the environment's Vite dev server and build contract. Pre-rendering every route with `react-dom/server` (`renderToString`) via `vite build --ssr` delivers the exact same static-export guarantees requested in Section 6:
  - Separate static HTML files per route with the exact `<html lang="hi">` or `<html lang="en">`.
  - Complete semantic HTML, copy, SVG drawings, and JSON-LD present with JavaScript disabled.
  - Per-route `<title>`, `<meta name="description">`, `canonical`, `hreflang` (`hi-IN`, `en-IN`, `x-default`), Open Graph, Twitter cards, `sitemap.xml`, `robots.txt`, and `404.html`.
  - Progressive client hydration (`hydrateRoot` with `createRoot` fallback in dev) plus tiny History-API routing (~60 lines) over standard `<a href>` links so the initial JS bundle stays well under 180 KB gzipped.
  - Self-hosted fonts via `@fontsource-variable/anek-devanagari` and `@fontsource/mukta` (no third-party font CDN requests, works offline).

## 2. Site URL Environment Variable
- **Decision:** Resolve the canonical base URL from `NEXT_PUBLIC_SITE_URL`, falling back to `VITE_SITE_URL` or `APP_URL` in preview builds. `npm run build:release` (and any `NODE_ENV=production` build where no site URL is set, or `STRICT_SITE_URL=1`) fails explicitly when `NEXT_PUBLIC_SITE_URL` is missing.
- **Why:** Matches Section 12's fail-fast production check while still allowing the local preview container (which injects `APP_URL`) to compile cleanly.

## 3. Single Source of Truth & Anti-Trap Hygiene
- **Decision:** Store every business fact (names, proprietor names, phone numbers, addresses, coordinates, Google Place ID, opening hours, Facebook URL, signboard statement) strictly inside `src/content/business.ts`. All `tel:` links come from `src/lib/phone.ts` and all WhatsApp links from `src/lib/whatsapp.ts`.
- **Verification:** Automated Vitest suite verifies every phone link in the built `out/` directory uses only the two approved numbers (`+919625369398`, `+919328075327`), and fails if any known data-trap string appears anywhere in `out/`.

## 4. Visual Identity ("खिड़की" - The Window)
- **Palette:** Grounded directly in the shop's materials and signboard:
  - `--color-wall: #EEF0EC` (plastered wall canvas)
  - `--color-frame: #17191A` (black powder-coated aluminium; also used for the single dark gallery band)
  - `--color-bronze: #4A332B` (brown anodised extrusion tones in technical drawings & process)
  - `--color-alu: #C9CED0` (mill-finish aluminium highlights)
  - `--color-field: #5E8C3A` (Gopalganj paddy field outside the window)
  - `--color-sign-red: #D3221C` (logo swoosh and primary call/highlight fill with white text, 5.23:1 contrast) and `#B21B16` for smaller red text on `#EEF0EC` (5.9:1 contrast)
  - `--color-sign-yel: #E8DC2A` (sparingly on `#17191A` only)
  - `--color-wa: #146B3A` (dark WhatsApp green with white text, 6.56:1 contrast)
  - `--color-ink: #17191A` and `--color-ink-soft: #52595B` (6.17:1 on `#EEF0EC`)
- **Geometry:** Square and 2px corners like cut aluminium extrusion. Section dividers are double-track parallel hairlines modelled after a two-track sliding window section. Photo frames use mitred 45-degree corner lines. No pill badges, no soft glassmorphism cards, no rounded-2xl template boxes, no emoji icons, no stock photos, no invented stats.
- **Typography:** `Anek Devanagari` variable (`wght` axis, 252 KB Devanagari + 45 KB Latin WOFF2 - chosen over the 710 KB dual `wdth+wght` axis to stay well below the 1.2 MB first-load mobile budget on patchy 4G) for bold, signboard-like headings (with `line-height >= 1.16` and `letter-spacing: 0` so Devanagari matras and conjuncts never clip or break). `Mukta` (400 & 600 Devanagari + Latin) for body copy at `17px` minimum on mobile (`line-height: 1.68`).
- **Icons:** All UI icons (phone, WhatsApp, menu, close, chevron, arrows, copy, check, pin, external link) are lightweight inline SVGs in `src/components/ui/Icons.tsx`. No icon library is imported.

## 5. Missing Photos Policy
- **Decision:** `raw-photos/` currently contains no files. Rather than generating fake "completed work" photography (forbidden by Section 10), every shop-photo slot renders an honest, architectural, mitred-frame neutral placeholder matching the exact aspect ratio, expected filename, and Hindi/English caption.
- **Hero View:** The interactive sliding window reveals a richly layered architectural SVG paddy-field illustration (marked transparently as an illustration until `window-field-wide.jpg` is added). Once originals are saved into `raw-photos/` and `npm run images:optimize` runs, every slot switches automatically to responsive AVIF/WebP `<picture>` elements via `src/content/photo-manifest.ts`.
- **Services without real photos:** Steel railing, photo framing, and partitions (plus elevation previews for all six services) use bespoke fabricator-grade technical SVG line drawings labelled as drawings, never as completed photographs.
- **Safety Gate:** `npm run check:content` checks `src/content/photo-manifest.ts` and exits non-zero while any placeholder remains.

## 6. Page Map (19 static HTML routes)
| Hindi (default) | English | Purpose |
|---|---|---|
| `/` | `/en` | Home: Hero window, 4-stage process, 6-service index, dark gallery strip, workshop & trust line, size enquiry tool, visit & tap-to-load map |
| `/services/aluminium-doors` | `/en/services/aluminium-doors` | Aluminium doors detail + what to measure + preselected enquiry |
| `/services/aluminium-windows` | `/en/services/aluminium-windows` | Aluminium windows detail + what to measure + preselected enquiry |
| `/services/partitions` | `/en/services/partitions` | Partitions detail + drawing + what to measure + preselected enquiry |
| `/services/steel-railing` | `/en/services/steel-railing` | Steel railing detail + drawing + what to measure + preselected enquiry |
| `/services/glass-work` | `/en/services/glass-work` | Glass work detail + what to measure + preselected enquiry |
| `/services/photo-framing` | `/en/services/photo-framing` | Photo framing detail + drawing + what to measure + preselected enquiry |
| `/work` | `/en/work` | Full gallery with category filter and focus-trapped keyboard lightbox |
| `/contact` | `/en/contact` | Enquiry tool, both contacts, hours, tap-to-load Google Maps |
| `/404.html` | `/404.html` | Window opening onto a blank plastered wall, with links home & WhatsApp |

## 7. Motion Plan
- Shared shutter easing in `src/lib/motion.ts`: quick lift, heavy damped glide (`power3.out` / `cubic-bezier(0.16, 1, 0.3, 1)`).
- Only `transform`, `opacity`, and `clip-path` are animated. Hindi text is never split into characters.
- **Header:** Subtle compact height transition on scroll. Mobile menu slides sideways like a window shutter with focus trap.
- **Hero Window:** Loads closed with frosted reflection and softened field; once hydrated (and motion allowed), the two shutters animate in an alternating loop - right shutter slides open ~68% over 1.2s, waits 1s, closes over 1.05s, waits 1s, then the left shutter repeats the same sequence - sharpening the field via opacity crossfade (no animated blur) and spilling a soft daylight band from the open side. Any pointer drag (touch + mouse on either shutter) or keyboard press (ArrowLeft/ArrowRight/Home/End/Enter/Space) stops the loop immediately and hands over full manual control. Under reduced motion or low-power/Save-Data settings, the right shutter rests open with no loop.
- **Signature Pinned Sequence ("कैसे बनती है आपकी खिड़की"):** Lazy-loaded GSAP ScrollTrigger using `useGSAP` and `gsap.matchMedia()`. Desktop (`>= 1024px`) pins the canvas and scrubs through 4 discrete architectural stages (`नाप`, `कटिंग`, `जोड़ाई`, `फिटिंग`) with a stage indicator and synced elevation SVG. Mobile uses a shorter vertical scroll version. Under `prefers-reduced-motion: reduce`, `navigator.deviceMemory <= 2`, `navigator.connection.saveData`, or JS off, all 4 illustrated stages render cleanly as a static sequence.
- **Quieter After the Signature:** Services index uses a crisp instant/short crossfade inside the adjacent fixed window frame on hover/focus. Gallery uses native horizontal scroll-snap panels with previous/next track buttons on desktop and swipe on mobile. Workshop and Visit remain calm and legible.

## 8. WhatsApp Submission without `window.open`
- **Decision:** The enquiry button uses a validated `<a href="https://wa.me/..." target="_blank" rel="noopener noreferrer">` combined with an `onClick` Zod validation guard (`preventDefault()` only when invalid) and an `aria-live="polite"` status region announcing `"WhatsApp खुल गया है, वहाँ Send दबाएँ"` (never claiming the message was already sent). Fallback "Copy message" and "Call" actions sit directly beside it. No personal data is stored anywhere.
