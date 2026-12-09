/**
 * Shared state for the 3D world: the race's daily top 10 and two global counters (cookies, altar).
 * Pure validation helpers are exported for the unit tests; storage is Upstash Redis over its REST API
 * (env vars from Vercel → Storage → Upstash for Redis). Files starting with "_" are not deployed as functions.
 */

const DAY = 24 * 60 * 60 * 1000;
export const MIN_LAP_MS = 10_000; // faster than any real lap of the circuit
export const MAX_LAP_MS = 30 * 60 * 1000;

// Three-letter tags show on a public board: refuse the obvious slurs and swear words
const BLOCKED_TAGS = new Set([
  'ASS', 'CUM', 'DIC', 'DIK', 'FAG', 'FCK', 'FUC', 'FUK', 'FUQ', 'JIZ', 'KKK', 'KYS',
  'NAZ', 'NGR', 'NIG', 'PNS', 'PUS', 'SEX', 'SHT', 'SUK', 'TIT', 'VAG', 'XXX',
]);

export const dayKey = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
export const dayStart = (now = Date.now()) => now - (now % DAY);

/** Returns a clean race entry, or null if the request is not plausible. */
export function validateCircuitInsert(body) {
  if (!body || typeof body !== 'object') return null;
  const { uuid, tag, countryCode = '', duration, checkpointTimings = [] } = body;

  if (typeof uuid !== 'string' || !/^[0-9a-f-]{36}$/i.test(uuid)) return null;
  if (typeof tag !== 'string' || !/^[A-Z]{3}$/.test(tag) || BLOCKED_TAGS.has(tag)) return null;
  if (typeof countryCode !== 'string' || !/^([a-z]{2}(-[a-z]{2,3})?)?$/.test(countryCode)) return null;
  if (!Number.isInteger(duration) || duration < MIN_LAP_MS || duration > MAX_LAP_MS) return null;

  // Checkpoint times (ms since the start) must rise and fit inside the lap
  if (!Array.isArray(checkpointTimings) || checkpointTimings.length > 50) return null;
  let previous = 0;
  for (const t of checkpointTimings) {
    if (!Number.isInteger(t) || t < previous || t > duration + 1000) return null;
    previous = t;
  }

  return { uuid, tag, countryCode, duration };
}

/** Upstash REST: one round trip for several commands. */
async function redis(commands) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Object.assign(new Error('storage not configured'), { status: 503 });

  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!response.ok) throw Object.assign(new Error(`storage ${response.status}`), { status: 502 });
  const results = await response.json();
  return results.map((r) => {
    if (r.error) throw Object.assign(new Error(r.error), { status: 502 });
    return r.result;
  });
}

async function leaderboard(day) {
  const [ranked] = await redis([['ZRANGE', `circuit:${day}`, 0, 9, 'WITHSCORES']]);
  if (!ranked?.length) return [];
  const uuids = ranked.filter((_, i) => i % 2 === 0);
  const [labels] = await redis([['HMGET', `circuit:${day}:labels`, ...uuids]]);
  // The game's format: [tag, countryCode, durationMs]
  return uuids.map((_, i) => {
    const [tag, countryCode] = JSON.parse(labels[i] ?? '["???",""]');
    return [tag, countryCode, Number(ranked[i * 2 + 1])];
  });
}

export async function readState(now = Date.now()) {
  const [cookies, cataclysm] = await redis([['GET', 'cookies'], ['GET', 'cataclysm']]);
  return {
    circuitLeaderboard: await leaderboard(dayKey(now)),
    circuitResetTime: dayStart(now),
    cookiesCount: Number(cookies ?? 0),
    cataclysmCount: Number(cataclysm ?? 0),
  };
}

/** One best lap per player per day (ZADD LT adds new players, and only lowers existing times). Keys expire after two days. */
export async function insertLap(entry, now = Date.now()) {
  const day = dayKey(now);
  await redis([
    ['ZADD', `circuit:${day}`, 'LT', entry.duration, entry.uuid],
    ['HSET', `circuit:${day}:labels`, entry.uuid, JSON.stringify([entry.tag, entry.countryCode])],
    ['EXPIRE', `circuit:${day}`, 2 * 86400],
    ['EXPIRE', `circuit:${day}:labels`, 2 * 86400],
  ]);
  return leaderboard(day);
}

export async function addCookies(amount) {
  const [count] = await redis([['INCRBY', 'cookies', Math.max(1, Math.min(50, Math.floor(amount) || 1))]]);
  return Number(count);
}

export async function addCataclysm() {
  const [count] = await redis([['INCR', 'cataclysm']]);
  return Number(count);
}

/** At most `limit` writes per IP per minute. */
export async function allowWrite(ip, limit = 20) {
  const key = `rate:${ip}:${Math.floor(Date.now() / 60000)}`;
  const [count] = await redis([['INCR', key], ['EXPIRE', key, 60]]);
  return count <= limit;
}
