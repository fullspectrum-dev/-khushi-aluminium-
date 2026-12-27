// A release without the real address would put the wrong links into canonical tags, the sitemap and share previews.
const value = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim();
const fail = (why) => {
  console.error(`ERROR: ${why}\nSet NEXT_PUBLIC_SITE_URL to the live address, for example https://khushi-aluminium.vercel.app, and build again.`);
  process.exit(1);
};

if (!value) fail('NEXT_PUBLIC_SITE_URL is not set.');
let url;
try {
  url = new URL(value);
} catch {
  fail(`NEXT_PUBLIC_SITE_URL is not a valid address: ${value}`);
}
if (url.protocol !== 'https:') fail(`NEXT_PUBLIC_SITE_URL must start with https://: ${value}`);
if (/^(localhost|127\.|\[::1\])/.test(url.hostname)) fail(`NEXT_PUBLIC_SITE_URL points to this computer: ${value}`);
console.log(`Release build for ${url.origin}`);
