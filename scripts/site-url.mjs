/** The live address, used when no other is set. Change it here if the shop moves to its own domain. */
const LIVE_URL = 'https://khushi-aluminium.vercel.app';

/**
 * The address written into canonical tags, the sitemap and share previews.
 * A wrong one tells Google that the real site is somewhere else, so anything that is not a public https address stops the build.
 */
export function resolveSiteUrl(env = process.env) {
  const vercel = (env.VERCEL_PROJECT_PRODUCTION_URL ?? '').trim();
  const value = (env.NEXT_PUBLIC_SITE_URL ?? '').trim() || (vercel && `https://${vercel}`) || LIVE_URL;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`The site address is not valid: ${value}`);
  }
  if (url.protocol !== 'https:') throw new Error(`The site address must start with https://: ${value}`);
  if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname)) throw new Error(`The site address points to this computer: ${value}`);
  return url.origin;
}
