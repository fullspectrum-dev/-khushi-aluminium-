# Design & Engineering Decisions - Khushi Aluminium

## 1. Framework & Static Export Adaptation
- **Decision:** Keep the workspace's Vite + React 19 + Tailwind CSS v4 runtime (required by the hosting preview environment) and pair it with a React 19 SSR pre-render pipeline (`scripts/prerender.mjs`) that emits a complete, zero-JS-readable static site into `out/` (and mirrors `dist/` for container deployment).
- **Why:** Switching the container runtime to Next.js would break the environment's Vite dev server and build contract. Pre-rendering every route with `react-dom/server` (`renderToString`) via `vite build --ssr` delivers the exact same static-export guarantees requested in Section 6:
  - Separate static HTML files per route with the exact `<html lang="hi">` or `<html lang="en">`.
  - Complete semantic HTML, copy, SVG drawings, and JSON-LD present with JavaScript disabled.
  - Per-route `<title>`, `<meta name="description">`, `canonical`, `hreflang` (`hi-IN`, `en-IN`, `x-default`), Open Graph, Twitter cards, `sitemap.xml`, `robots.txt`, and `404.html`.
  - Progressive client hydration (`hydrateRoot` with `createRoot` fallback in dev) plus tiny History-API routing (~60 lines) over standard `<a href>` links so the initial JS bundle stays well under 200 KB gzipped.
  - Self-hosted fonts (see section 4); no third-party font requests.

## 2. Site URL and search
- **Site address:** `scripts/site-url.mjs` picks `NEXT_PUBLIC_SITE_URL`, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then the live address written in that file. Anything that is not a public `https://` address stops the build. An earlier deploy fell back to `http://127.0.0.1:4173`, which told search engines that every page lived on a local computer.
- **Structured data:** one linked graph per page (shop, website, page, service, breadcrumb), built in `src/lib/seo.ts` from `business.ts`. No ratings, reviews or prices, because the shop has given none.
- **Places:** headings and titles say Koini Bazar, Gopalganj, where the shop is. One page, `/areas`, covers Gopalganj and Siwan districts; each block opens the Google Maps route to the shop. There is no page per town, because Google treats those as doorway spam. The page invites enquiries and does not promise fitting everywhere.
- **Site name:** "Khushi Aluminium Koini Bazar NH-27", chosen by the owner. It is the `WebSite` name in the structured data and `og:site_name`, which Google can show above the title in place of "Vercel".
- **Home title:** "Aluminium Windows, Doors & Glass, Koini Bazar, Gopalganj", chosen by the owner, in both languages.

## 3. Single Source of Truth & Anti-Trap Hygiene
- **Decision:** Store every business fact (names, proprietor names, phone numbers, addresses, coordinates, Google Place ID, opening hours, Facebook URL, signboard statement) strictly inside `src/content/business.ts`. All `tel:` links come from `src/lib/phone.ts` and all WhatsApp links from `src/lib/whatsapp.ts`.
- **Verification:** Automated Vitest suite verifies every phone link in the built `out/` directory uses only the two approved numbers (`+919625369398`, `+919328075327`), and fails if any known data-trap string appears anywhere in `out/`.

## 4. Visual Identity
This replaces the earlier light "window" identity, including its ban on pills, glass and rounded boxes. The owner asked for the layout, proportions and motion of ankordmedia.com, rebuilt in our own code. No code, text, logo, photo, video or review comes from that site.

- **Theme:** dark only. Page `#0a0a0a`, white text at 100%, 70% and 55%, one accent family: copper `#b0794f` with lighter steps `#d9a978`, `#e8c9a4`, `#f2c8a9`. The red and yellow of the shop sign appear only inside the logo.
- **Shapes:** pills for buttons and the floating header; 24px large cards, 20px service cards, 16px tiles and questions, 14px photo cards.
- **Type:** headings are light (300) and large. Inter for Latin text, IBM Plex Sans for service card titles and the line above the moving strip, Poppins for Hindi. Hindi headings use line-height 1.35 and no letter-spacing. Text filled with a gradient has extra vertical padding so matras are not cut.
- **Fonts loaded:** each script is its own file with a `unicode-range`; `scripts/prerender.mjs` preloads only the page's language.
- **Styles:** all in `src/index.css`. Class names describe the part (`.bento`, `.faq`, `.dock`); Tailwind utilities are used for small spacing only.
- **Icons:** small inline SVGs in `Icons.tsx` and `WorkIcons.tsx`. No icon library.

## 5. Real content only
- **Photos:** every photo comes from `src/content/gallery.ts`. Partitions and photo framing have no real photos, so they show line drawings with a "Line drawing" label.
- **uPVC:** the six pictures are illustrations. Each carries an "Illustration" tag, and the section says they are not photos of our own work.
- **No reviews, prices or counts:** where the reference shows client reviews, the home page shows what to measure for each kind of work. Three real entries in `src/content/reviews.ts` switch that section to reviews. The numbers in the home cards come from data (photo count, services, opening hours).
- **Visitor count:** the number beside the home buttons is real but approximate. There is no server of our own: each visible page adds 1 to a shared counter at Abacus (a free third-party service) every 10 seconds, and the growth per 10 seconds, averaged over up to 50 seconds so that timing cannot shift it, is the number of visitors now. A faster version over a public MQTT broker was tried and replaced: that broker is meant for testing only. The number starts at 1, the person looking, until the first reading. Abacus sees visitors' IP addresses, and gives no uptime promise. If it does not answer three times in a row, the number is hidden; it is never made up. Local testing uses a separate counter.
- **Photo sizes:** nothing is shown larger than its own pixels in the photo view. The six reel photos also get a full-width version.
- **Safety gate:** `npm run check:content` fails while a listed photo is missing.

## 6. Page Map (19 static HTML routes)
| Hindi (default) | English | Purpose |
|---|---|---|
| `/` | `/en` | Home: typed hero with photo rows, work strip, photo reel, services carousel, bento cards with the draggable window, icon dock, photo wall, what to measure, questions, call to action |
| `/services/aluminium-doors` | `/en/services/aluminium-doors` | Aluminium doors particle hero, what to measure, statement, sphere, photos, preselected enquiry |
| `/services/aluminium-windows` | `/en/services/aluminium-windows` | Same, plus the pinned four-stage process (`#process`) and uPVC (`#upvc`) |
| `/services/partitions` | `/en/services/partitions` | Partitions particle hero, what to measure, statement, sphere, photos or drawing, preselected enquiry |
| `/services/steel-railing` | `/en/services/steel-railing` | Steel railing particle hero, what to measure, statement, sphere, photos or drawing, preselected enquiry |
| `/services/glass-work` | `/en/services/glass-work` | Glass work particle hero, what to measure, statement, sphere, photos, preselected enquiry |
| `/services/photo-framing` | `/en/services/photo-framing` | Photo framing particle hero, what to measure, statement, sphere, photos or drawing, preselected enquiry |
| `/work` | `/en/work` | Filterable photo grid, full-page photo view with keyboard support, videos |
| `/contact` | `/en/contact` | Enquiry tool (`#enquiry-section`), visit cards and tap-to-load map (`#visit`), workshop photos (`#workshop`) |
| `/404.html` | `/404.html` | Large "404" with links home and to WhatsApp |

## 7. Motion
- **Easing:** `cubic-bezier(.22,1,.36,1)`, quicker parts `cubic-bezier(.16,1,.3,1)`.
- **Nothing depends on motion.** The prerendered HTML is complete and visible. Script adds the "waiting" class only to parts still below the screen, so without JavaScript everything can be read.
- **One switch:** `prefersReducedMotionOrLowPower()` covers the reduced-motion setting, weak devices and data saver. Those visitors get the first typed phrase, rows they scroll by hand, line drawings in place of particles, no pinning, and all four process steps as a list.
- **Moving rows, the photo reel and videos** pause on hover, on keyboard focus and off screen. Copies used for endless rows are `aria-hidden` and `inert`.
- **Hindi is split by words** in headings, and by whole letters with their matras (`Intl.Segmenter`) in typed lines.
- **Particles:** `src/lib/particles.ts`, a 2D canvas with 1,400 points (700 on phones). Loaded only on service pages and stopped off screen.
- **Pinned sections** use CSS `position: sticky`. Only the four-stage process uses GSAP ScrollTrigger, loaded when that section is mounted.
- **Sliding window:** opens and closes in turn while on screen. The first drag or key press stops it for good.

## 8. WhatsApp Submission without `window.open`
- **Decision:** The enquiry button uses a validated `<a href="https://wa.me/..." target="_blank" rel="noopener noreferrer">` combined with an `onClick` Zod validation guard (`preventDefault()` only when invalid) and an `aria-live="polite"` status region announcing `"WhatsApp खुल गया है, वहाँ Send दबाएँ"` (never claiming the message was already sent). Fallback "Copy message" and "Call" actions sit directly beside it. No personal data is stored anywhere.
