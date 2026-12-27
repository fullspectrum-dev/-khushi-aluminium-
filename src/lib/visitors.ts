import { useEffect, useState } from 'react';

/**
 * There is no server of our own. Open pages talk to each other through a free public MQTT broker
 * (EMQX): a new page says hello, the others answer, and the broker says goodbye for a page that drops.
 * Anyone can read these messages, so they carry only a random id made for each page load.
 */
const BROKER = 'wss://broker.emqx.io:8084/mqtt';
const TOPIC = 'afbe9aa6156240c0a650c4dbcdd7db41';
const HEARTBEAT_MS = 20_000;
/** A page that has been silent this long is gone, even if its goodbye was lost. */
export const SILENT_MS = 50_000;
/** The others answer within this time, so the number moves once and not from 1 upwards. */
const ANSWER_MS = 500;
/** Without a connection for this long, the number is hidden. */
const GIVE_UP_MS = 12_000;

type Count = number | null;
/** h: hello, please answer. i: I am here. b: goodbye. */
type Kind = 'h' | 'i' | 'b';

// ---- Who is here ----

/** The other open pages, by random id. */
export function createPeers() {
  const seen = new Map<string, number>();
  return {
    /** Takes one message. Returns true when it asks for an answer. */
    hear(message: string, me: string, now: number): boolean {
      const [, kind, id] = /^([hib])([0-9a-f]{16})$/.exec(message) ?? [];
      if (!kind || !id || id === me) return false;
      if (kind === 'b') seen.delete(id);
      else if (seen.has(id) || seen.size < 2000) seen.set(id, now);
      return kind === 'h';
    },
    /** Everyone here now, with this page. */
    count(now: number): number {
      for (const [id, at] of seen) if (now - at > SILENT_MS) seen.delete(id);
      return seen.size + 1;
    },
    clear: () => seen.clear(),
  };
}

// ---- The few MQTT 3.1.1 packets this needs. All are shorter than 128 bytes. ----

const ascii = (text: string) => Array.from(text, (c) => c.charCodeAt(0));
const field = (text: string) => [text.length >> 8, text.length & 255, ...ascii(text)];
const packet = (type: number, body: number[] = []) => new Uint8Array([type, body.length, ...body]);

/** Splits received bytes into publish texts and packet types; keeps an unfinished packet for later. */
export function readPackets(bytes: number[]): { packets: { type: number; text: string }[]; rest: number[] } {
  const packets: { type: number; text: string }[] = [];
  let at = 0;
  for (;;) {
    let size = 0;
    let p = at + 1;
    let shift = 0;
    while (p < bytes.length && bytes[p]! & 128) {
      size += (bytes[p++]! & 127) << shift;
      shift += 7;
    }
    if (p >= bytes.length) break;
    size += bytes[p++]! << shift;
    if (p + size > bytes.length) break;
    const type = bytes[at]! >> 4;
    const body = bytes.slice(p, p + size);
    const text = type === 3 ? String.fromCharCode(...body.slice(2 + (body[0]! << 8) + body[1]!, 64 + TOPIC.length)) : '';
    packets.push({ type, text });
    at = p + size;
  }
  return { packets, rest: bytes.slice(at) };
}

// ---- The connection ----

/** This visitor is here, so the number starts at 1. */
let current: Count = 1;
let started = false;
const listeners = new Set<(count: Count) => void>();

function show(count: Count): void {
  if (count === current) return;
  current = count;
  listeners.forEach((listener) => listener(count));
}

/** Runs on every page. A page counts while it is on screen. */
export function startPresence(): void {
  if (started || typeof WebSocket === 'undefined') return;
  started = true;

  const me = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => n.toString(16).padStart(2, '0')).join('');
  // Tests on a computer or the home network keep their own number.
  const local = /^(localhost|127\.|10\.|192\.168\.)/.test(location.hostname);
  const topic = `${TOPIC}/${local ? 'test' : 'live'}`;
  const peers = createPeers();
  let socket: WebSocket | null = null;
  let ready = false;
  let tries = 0;
  let retry = 0;
  let giveUp = 0;

  const say = (kind: Kind) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(packet(0x30, [...field(topic), ...ascii(kind + me)]));
  };
  const update = () => {
    if (ready) show(peers.count(Date.now()));
  };

  const connect = () => {
    window.clearTimeout(retry);
    if (socket || document.hidden) return;
    giveUp ||= window.setTimeout(() => show(null), GIVE_UP_MS);
    const ws = new WebSocket(BROKER, 'mqtt');
    ws.binaryType = 'arraybuffer';
    socket = ws;
    let rest: number[] = [];

    // Clean session, 30 second keep-alive, and a goodbye the broker sends if this page drops.
    ws.onopen = () => ws.send(packet(0x10, [...field('MQTT'), 4, 0x06, 0, 30, ...field(`ka${me}`), ...field(topic), ...field(`b${me}`)]));
    ws.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      if (socket !== ws) return;
      const read = readPackets([...rest, ...new Uint8Array(event.data)]);
      rest = read.rest;
      for (const { type, text } of read.packets) {
        if (type === 2) ws.send(packet(0x82, [0, 1, ...field(topic), 0]));
        if (type === 9) {
          say('h');
          window.setTimeout(() => {
            if (socket !== ws) return;
            ready = true;
            tries = 0;
            window.clearTimeout(giveUp);
            giveUp = 0;
            update();
          }, ANSWER_MS);
        }
        if (type === 3) {
          if (peers.hear(text, me, Date.now())) window.setTimeout(() => say('i'), Math.random() * 150);
          update();
        }
      }
    };
    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      ready = false;
      if (document.hidden) return;
      giveUp ||= window.setTimeout(() => show(null), GIVE_UP_MS);
      retry = window.setTimeout(connect, Math.min(30_000, 1000 * 2 ** tries++));
    };
  };

  const leave = () => {
    window.clearTimeout(retry);
    window.clearTimeout(giveUp);
    giveUp = 0;
    say('b');
    const ws = socket;
    socket = null;
    ready = false;
    tries = 0;
    peers.clear();
    ws?.close();
  };

  window.setInterval(() => {
    say('i');
    update();
  }, HEARTBEAT_MS);
  document.addEventListener('visibilitychange', () => (document.hidden ? leave() : connect()));
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', connect);
  connect();
}

/** Visitors on the site now: null when unavailable. */
export function useVisitorCount(): Count {
  const [count, setCount] = useState<Count>(1);
  useEffect(() => {
    setCount(current);
    listeners.add(setCount);
    return () => void listeners.delete(setCount);
  }, []);
  return count;
}
