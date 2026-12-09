/**
 * World layout. Districts sit on a ring around the Arrival Plaza; θ = 0 is
 * north (−z). Content for each district's panel lives in data/content.js —
 * this file only says *where* things are and what they are called.
 */
export const ISLAND_RADIUS = 124; // drivable limit
export const RING_ROAD = 52;
const R = 82;

const at = (deg, r = R) => {
  const t = (deg * Math.PI) / 180;
  return { x: +(Math.sin(t) * r).toFixed(2), z: +(-Math.cos(t) * r).toFixed(2) };
};

export const districts = [
  { id: 'arrival', letter: 'A', name: 'Arrival Plaza', subtitle: 'Who Jishnu is, résumé and contact', ...at(0, 0), radius: 13, color: '#e5a93c' },
  { id: 'ge', letter: 'B', name: 'GE Aerospace Hangar', subtitle: 'Data Science internship', ...at(0), radius: 20, color: '#8fb3d9' },
  { id: 'ailab', letter: 'C', name: 'AI Research Lab', subtitle: 'Neural nets, retrieval, YURI', ...at(40), radius: 17, color: '#b9a4e8' },
  { id: 'trueglyph', letter: 'E', name: 'TrueGlyph Language Center', subtitle: 'Trustworthy multilingual PDF text', ...at(80), radius: 16, color: '#7fd1c7' },
  { id: 'planco', letter: 'F', name: 'PlanCo Architecture Studio', subtitle: 'Rule-checked house plans', ...at(120), radius: 17, color: '#e98a5b' },
  { id: 'vitaguide', letter: 'G', name: 'VitaGuide Center', subtitle: 'Adaptive health screening (MERN)', ...at(160), radius: 14, color: '#9ed39b' },
  { id: 'cometcode', letter: 'H', name: 'Comet Code Campus', subtitle: 'Co-founded company · College ERP', ...at(200), radius: 19, color: '#f0c25e' },
  { id: 'education', letter: 'I', name: 'Academy & Research', subtitle: 'M.Tech, B.Tech, publications, timeline', ...at(240), radius: 17, color: '#d7c3a1' },
  { id: 'exhibition', letter: 'J', name: 'Project Exhibition', subtitle: 'Every case study in one gallery', ...at(280), radius: 18, color: '#e5a93c' },
  { id: 'cropcast', letter: 'D', name: 'CropCast Fields', subtitle: 'Calibrated forecasts for paddy farmers', ...at(322, 90), radius: 24, color: '#8cc96b' },
];

export const districtById = Object.fromEntries(districts.map((d) => [d.id, d]));

/** Where the rover is placed for a district: on its road, facing it. */
export function entryPose(id) {
  const d = districtById[id];
  if (!d || id === 'arrival') return { x: 0, z: 16, heading: Math.PI };
  const len = Math.hypot(d.x, d.z);
  const ux = d.x / len;
  const uz = d.z / len;
  const back = d.radius + 9;
  return { x: d.x - ux * back, z: d.z - uz * back, heading: Math.atan2(ux, uz) };
}

/** Recommended order for the guided tour. */
export const tourOrder = ['arrival', 'ge', 'cropcast', 'trueglyph', 'planco', 'ailab', 'cometcode', 'exhibition', 'education', 'vitaguide'];
