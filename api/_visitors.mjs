// Shared by the Vercel function (visitors.mjs), the local Vite server and the unit tests.
// Files starting with "_" are not published as functions.

const COOKIE = 'ka_live';
/** Pages report every 30 seconds, so one late report does not drop a visitor. */
const LIVE_MS = 75_000;
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp\//i;

/** Upstash Redis over HTTP. Returns null until the database is connected in Vercel. */
export function redisStore(env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  // Test deployments keep their own number.
  const key = `visitors:live:${env.VERCEL_ENV || 'development'}`;
  const run = async (extra) => {
    const now = Date.now();
    const commands = [
      ...extra(now),
      ['ZREMRANGEBYSCORE', key, '-inf', now - LIVE_MS],
      ['ZCARD', key],
    ];
    const res = await fetch(`${url.replace(/\/$/, '')}/multi-exec`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`Redis answered ${res.status}`);
    const count = (await res.json()).at?.(-1)?.result;
    if (typeof count !== 'number') throw new Error('Redis gave no count');
    return count;
  };
  return { read: () => run(() => []), touch: (id) => run((now) => [['ZADD', key, now, id]]) };
}

/** The same store in memory, for the local server and the tests. */
export function memoryStore() {
  const seen = new Map();
  const read = async () => {
    for (const [id, at] of seen) if (at <= Date.now() - LIVE_MS) seen.delete(id);
    return seen.size;
  };
  return { read, touch: async (id) => (seen.set(id, Date.now()), read()) };
}

/** GET reads how many browsers are on the site now. POST reports this one; its cookie holds only a random id. */
export async function handleVisitors(request, store) {
  const reply = (count, headers = {}, status = 200) =>
    Response.json({ count }, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

  if (!store) {
    console.warn('Visitor count is off: connect an Upstash Redis database to this project.');
    return reply(null);
  }
  try {
    if (request.method !== 'POST') {
      return reply(await store.read(), { 'Cache-Control': 'public, max-age=0, s-maxage=15' });
    }
    const site = request.headers.get('sec-fetch-site');
    if (site && site !== 'same-origin') return reply(null, {}, 403);

    const agent = request.headers.get('user-agent') ?? '';
    if (!agent || BOTS.test(agent)) return reply(await store.read());

    const known = /(?:^|;\s*)ka_live=([0-9a-f-]{36})(?:;|$)/.exec(request.headers.get('cookie') ?? '')?.[1];
    if (known) return reply(await store.touch(known));
    const id = crypto.randomUUID();
    return reply(await store.touch(id), {
      'Set-Cookie': `${COOKIE}=${id}; Path=/; HttpOnly; Secure; SameSite=Lax`,
    });
  } catch (error) {
    console.error('Visitor count failed:', error);
    return reply(null, {}, 502);
  }
}
