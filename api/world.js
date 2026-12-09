/**
 * GET  /api/world → the world's shared state (race top 10, counters), in the game's "init" message shape
 * POST /api/world → one game message (circuitInsert, cookiesInsert, cataclysmInsert); answers with the update message
 * Without storage configured it answers 503 and the game stays in its offline mode.
 * Visitor whispers are deliberately not supported (public free text would need moderation).
 */
import { validateCircuitInsert, readState, insertLap, addCookies, addCataclysm, allowWrite } from './_world.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  try {
    if (req.method === 'GET') {
      const state = await readState();
      // Shared by everyone: let the CDN answer most polls
      res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');
      return res.status(200).json({ type: 'init', ...state, cataclysmProgress: 0, cataclysmRunning: false, whispers: [] });
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
    const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
    if (!(await allowWrite(ip))) return res.status(429).json({ error: 'too many requests' });

    res.setHeader('Cache-Control', 'no-store');

    if (body.type === 'circuitInsert') {
      const entry = validateCircuitInsert(body);
      if (!entry) return res.status(400).json({ error: 'invalid lap' });
      return res.status(200).json({ type: 'circuitUpdate', circuitLeaderboard: await insertLap(entry) });
    }
    if (body.type === 'cookiesInsert')
      return res.status(200).json({ type: 'cookiesUpdate', cookiesCount: await addCookies(body.amount) });
    if (body.type === 'cataclysmInsert')
      return res.status(200).json({ type: 'cataclysmUpdate', cataclysmCount: await addCataclysm(), cataclysmProgress: 0 });

    return res.status(400).json({ error: 'unsupported message' });
  } catch (error) {
    return res.status(error.status ?? 500).json({ error: error.status ? error.message : 'server error' });
  }
}
