import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createPeers, readPackets, SILENT_MS } from '../../src/lib/visitors.ts';

const me = '0'.repeat(16);
const a = 'a'.repeat(16);
const b = 'b'.repeat(16);

describe('live visitor count', () => {
  it('counts this page and every other page once, and answers a hello', () => {
    const peers = createPeers();
    expect(peers.count(0)).toBe(1);
    expect(peers.hear(`h${a}`, me, 0)).toBe(true);
    expect(peers.hear(`i${a}`, me, 0)).toBe(false);
    expect(peers.hear(`i${b}`, me, 0)).toBe(false);
    expect(peers.hear(`h${me}`, me, 0)).toBe(false);
    expect(peers.count(0)).toBe(3);
  });

  it('drops a page that says goodbye or goes silent, and ignores anything else', () => {
    const peers = createPeers();
    peers.hear(`i${a}`, me, 0);
    peers.hear(`i${b}`, me, 0);
    peers.hear('hello from a stranger', me, 0);
    peers.hear(`b${a}`, me, 0);
    expect(peers.count(0)).toBe(2);
    expect(peers.count(SILENT_MS + 1)).toBe(1);
  });

  it('reads packets that arrive joined or cut in half', () => {
    const publish = [0x30, 5, 0, 1, 116, 104, 105];
    const { packets, rest } = readPackets([0x20, 2, 0, 0, ...publish, ...publish.slice(0, 4)]);
    expect(packets).toEqual([{ type: 2, text: '' }, { type: 3, text: 'hi' }]);
    expect(readPackets([...rest, ...publish.slice(4)]).packets).toEqual([{ type: 3, text: 'hi' }]);
    expect(readPackets([]).packets).toEqual([]);
  });

  it('is allowed by both security header files', () => {
    for (const file of ['vercel.json', 'public/_headers']) {
      expect(fs.readFileSync(file, 'utf8')).toContain("connect-src 'self' wss://broker.emqx.io:8084;");
    }
  });
});
