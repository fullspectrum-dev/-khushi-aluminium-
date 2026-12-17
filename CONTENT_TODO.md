# Content To-Do - Khushi Aluminium

## Photos and videos
Photos: originals in `raw-photos/`, listed in `src/content/gallery.ts`. To add or swap one, edit that list and `EXPECTED` in `scripts/optimize-images.mjs`, then run `npm run images:optimize`.
Videos: `public/videos/<id>.mp4` + `<id>.jpg` poster, listed in `src/content/videos.ts`.

## Check before publishing
- [ ] Permission from the workers who are recognisable (cutting, fitting, railing, window demo, shopfront).
- [ ] Permission from customers whose homes appear (kitchen window, cupboards, doors, windows).
- [ ] Confirm captions match the work shown.

## Still missing
- [ ] Photos of a completed partition and of photo framing (both pages still show line drawings).
- [ ] A photo of a finished steel railing (current picture is a video frame of welding).

## Business details to confirm with Suraj Bhai
- [ ] Opening hours (`Every day, 9:00 AM to 9:00 PM` comes from Google Maps).
- [ ] Final production domain; set `NEXT_PUBLIC_SITE_URL` before `npm run build:release`.
