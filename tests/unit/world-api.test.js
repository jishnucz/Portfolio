import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { validateCircuitInsert, MIN_LAP_MS } from '../../api/_world.js';
import handler from '../../api/world.js';

const uuid = '0b6f9c1e-3c1a-4c62-9a59-6a1f5f0f2b11';
const lap = (over = {}) => ({ type: 'circuitInsert', uuid, tag: 'JIS', countryCode: 'in', duration: 42_000, checkpointTimings: [10_000, 25_000, 41_000], ...over });

describe('race lap validation', () => {
  it('accepts a plausible lap', () => {
    expect(validateCircuitInsert(lap())).toEqual({ uuid, tag: 'JIS', countryCode: 'in', duration: 42_000 });
  });

  it.each([
    ['lowercase or long tags', { tag: 'jis' }],
    ['blocked tags', { tag: 'FUK' }],
    ['impossibly fast laps', { duration: MIN_LAP_MS - 1 }],
    ['non-integer times', { duration: 42_000.5 }],
    ['checkpoints out of order', { checkpointTimings: [20_000, 10_000] }],
    ['checkpoints after the finish', { checkpointTimings: [50_000] }],
    ['bad country codes', { countryCode: '<script>' }],
    ['missing player id', { uuid: 'x' }],
  ])('rejects %s', (_, over) => {
    expect(validateCircuitInsert(lap(over))).toBeNull();
  });
});

// In-memory stand-in for Upstash's REST pipeline, covering the commands the API uses
function fakeUpstash() {
  const kv = new Map(), zsets = new Map(), hashes = new Map();
  const run = ([cmd, key, ...args]) => {
    switch (cmd) {
      case 'GET': return kv.get(key) ?? null;
      case 'INCR': case 'INCRBY': { const v = Number(kv.get(key) ?? 0) + Number(args[0] ?? 1); kv.set(key, String(v)); return v; }
      case 'EXPIRE': return 1;
      case 'ZADD': { const z = zsets.get(key) ?? new Map(); zsets.set(key, z); const [flag, score, member] = args;
        if (!z.has(member) || Number(score) < z.get(member)) z.set(member, Number(score)); return 1; }
      case 'ZRANGE': { const z = [...(zsets.get(key) ?? new Map())].sort((a, b) => a[1] - b[1]).slice(Number(args[0]), Number(args[1]) + 1);
        return z.flatMap(([m, s]) => [m, String(s)]); }
      case 'HSET': { const h = hashes.get(key) ?? new Map(); hashes.set(key, h); h.set(args[0], args[1]); return 1; }
      case 'HMGET': return args.map((f) => hashes.get(key)?.get(f) ?? null);
      default: throw new Error(`unexpected ${cmd}`);
    }
  };
  return vi.fn(async (_url, init) => ({ ok: true, json: async () => JSON.parse(init.body).map((c) => ({ result: run(c) })) }));
}

function call(method, body) {
  const res = { statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
  return handler({ method, body, headers: { 'x-forwarded-for': '1.2.3.4' } }, res).then(() => res);
}

describe('/api/world', () => {
  beforeEach(() => {
    process.env.KV_REST_API_URL = 'https://example.upstash.io';
    process.env.KV_REST_API_TOKEN = 'test';
    vi.stubGlobal('fetch', fakeUpstash());
  });
  afterEach(() => { vi.unstubAllGlobals(); delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN; });

  it('keeps each player\'s best lap of the day, fastest first', async () => {
    await call('POST', lap({ duration: 50_000, checkpointTimings: [] }));
    await call('POST', lap({ duration: 45_000, checkpointTimings: [] }));
    await call('POST', lap({ duration: 60_000, checkpointTimings: [] })); // slower: ignored
    const friend = await call('POST', lap({ uuid: uuid.replace('0b6f', '1c7a'), tag: 'ANU', duration: 40_000, checkpointTimings: [] }));
    expect(friend.body.circuitLeaderboard).toEqual([['ANU', 'in', 40_000], ['JIS', 'in', 45_000]]);

    const state = await call('GET');
    expect(state.body.type).toBe('init');
    expect(state.body.circuitLeaderboard).toHaveLength(2);
    expect(state.body.whispers).toEqual([]);
  });

  it('counts cookies with a per-message cap and rejects unknown messages', async () => {
    expect((await call('POST', { type: 'cookiesInsert', amount: 1000 })).body.cookiesCount).toBe(50);
    expect((await call('POST', { type: 'whispersInsert', message: 'hi' })).statusCode).toBe(400);
    expect((await call('POST', lap({ tag: 'FUK' }))).statusCode).toBe(400);
  });

  it('answers 503 when no database is connected, so the game stays offline', async () => {
    delete process.env.KV_REST_API_URL;
    expect((await call('GET')).statusCode).toBe(503);
  });
});
