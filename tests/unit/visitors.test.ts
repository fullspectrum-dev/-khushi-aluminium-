import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleVisitors, memoryStore, redisStore } from '../../api/_visitors.mjs';

const visit = (headers: Record<string, string> = {}) =>
  new Request('https://shop.test/api/visitors', {
    method: 'POST',
    headers: { 'user-agent': 'Mozilla/5.0 Chrome/140', ...headers },
  });
const countOf = async (res: Response) => ((await res.json()) as { count: number | null }).count;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('visitor count', () => {
  it('counts each browser once and drops it when it stops reporting', async () => {
    vi.useFakeTimers();
    const store = memoryStore();
    const first = await handleVisitors(visit(), store);
    expect(await countOf(first)).toBe(1);
    const cookie = first.headers.get('set-cookie')!.split(';')[0]!;
    expect(await countOf(await handleVisitors(visit(), store))).toBe(2);

    vi.advanceTimersByTime(50_000);
    const again = await handleVisitors(visit({ cookie: `other=2; ${cookie}` }), store);
    expect(await countOf(again)).toBe(2);
    expect(again.headers.get('set-cookie')).toBeNull();

    vi.advanceTimersByTime(30_000);
    expect(await store.read()).toBe(1);
  });

  it('does not count reads, bots or other websites', async () => {
    const store = memoryStore();
    await store.touch('someone');
    expect(await countOf(await handleVisitors(new Request('https://shop.test/api/visitors'), store))).toBe(1);
    expect(await countOf(await handleVisitors(visit({ 'user-agent': 'Googlebot/2.1' }), store))).toBe(1);
    expect((await handleVisitors(visit({ 'sec-fetch-site': 'cross-site' }), store)).status).toBe(403);
    expect(await store.read()).toBe(1);
  });

  it('gives no number when the database is missing or failing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(redisStore({})).toBeNull();
    expect(await countOf(await handleVisitors(visit(), null))).toBeNull();

    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    const store = redisStore({ KV_REST_API_URL: 'https://redis.test', KV_REST_API_TOKEN: 't' });
    const res = await handleVisitors(visit(), store);
    expect(res.status).toBe(502);
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('reports to Redis, removes old browsers and reads the count in one request', async () => {
    const sent: { url: string; commands: unknown[][] }[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      const commands = JSON.parse(String(init.body)) as unknown[][];
      sent.push({ url, commands });
      return Response.json(commands.map(() => ({ result: 3 })));
    });
    const store = redisStore({ KV_REST_API_URL: 'https://redis.test', KV_REST_API_TOKEN: 't', VERCEL_ENV: 'production' })!;
    expect(await store.touch('abc')).toBe(3);
    expect(await store.read()).toBe(3);
    expect(sent[0]!.url).toBe('https://redis.test/multi-exec');
    expect(sent.map(({ commands }) => commands.map(([name, key]) => `${name} ${key}`))).toEqual([
      ['ZADD visitors:live:production', 'ZREMRANGEBYSCORE visitors:live:production', 'ZCARD visitors:live:production'],
      ['ZREMRANGEBYSCORE visitors:live:production', 'ZCARD visitors:live:production'],
    ]);
  });
});
