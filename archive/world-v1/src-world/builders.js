/**
 * Procedural world construction. Everything is built from code: no downloaded
 * models, so there are no licences to track and nothing to fetch but the
 * project screenshots shown in the exhibition.
 *
 * Art direction: Kerala at golden hour — laterite red paths, paddy greens,
 * backwater teal, cream lime-plaster walls, terracotta hip roofs, with the
 * site's single amber accent for anything interactive.
 */
import * as THREE from 'three';
import { skyMaterial } from './style.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { districts, districtById, ISLAND_RADIUS, RING_ROAD } from './districts.js';
import { projects } from '../data/content.js';

// Kerala at golden hour, pushed towards toy-like saturation. Shadows are tinted
// violet by style.js, so these are the *lit* colours.
export const PALETTE = {
  grass: '#a9c23f',
  grassDark: '#7ea433',
  sand: '#f6d9a0',
  water: '#3cc0d2',
  road: '#4b3f55',
  laterite: '#e8693d',
  cream: '#fff3e2',
  terracotta: '#e5552f',
  wood: '#93552f',
  steel: '#cfc7c8',
  glass: '#a8e6f2',
  accent: '#f7a823',
  ink: '#2c2232',
  hills: '#8cae4c',
};

// ---------------------------------------------------------------- helpers
const matCache = new Map();
export function mat(color, { rough = 0.85, metal = 0, emissive, flat = false, transparent = false, opacity = 1, side } = {}) {
  const key = [color, rough, metal, emissive, flat, transparent, opacity, side].join('|');
  if (!matCache.has(key)) {
    matCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color, roughness: rough, metalness: metal, flatShading: flat, transparent, opacity,
        side: side ?? THREE.FrontSide,
        ...(emissive ? { emissive, emissiveIntensity: 0 } : {}),
      })
    );
  }
  return matCache.get(key);
}

function mesh(geo, material, x = 0, y = 0, z = 0, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}
const box = (w, h, d, m, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, o);

/** Square hip roof (Kerala style) scaled to w×d, with overhang. */
function hipRoof(w, d, h, material) {
  const geo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
  geo.rotateY(Math.PI / 4);
  geo.scale(w, h, d);
  return mesh(geo, material);
}

/** Canvas-texture text, as a camera-facing sprite. */
export function label(title, sub, { color = '#f6efe0', accent = PALETTE.accent, scale = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(28,20,42,0.82)';
  roundRect(g, 8, 40, 1008, 176, 36);
  g.fill();
  g.fillStyle = accent;
  g.fillRect(48, 70, 10, 116);
  g.fillStyle = color;
  g.font = '600 74px Inter, "Segoe UI", system-ui, sans-serif';
  g.textBaseline = 'middle';
  g.fillText(title, 86, sub ? 112 : 128, 900);
  if (sub) {
    g.fillStyle = '#d6cce6';
    g.font = '400 40px Inter, "Segoe UI", system-ui, sans-serif';
    g.fillText(sub, 88, 172, 900);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
  s.scale.set(16 * scale, 4 * scale, 1);
  s.renderOrder = 10;
  return s;
}

function textPanel(lines, { w = 512, h = 512, bg = '#f4ecd9', fg = '#1b1d22', font = 64 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    g.font = `${ln.weight ?? 600} ${ln.size ?? font}px ${ln.family ?? 'Inter, "Segoe UI", "Nirmala UI", "Leelawadee UI", "Yu Gothic", "Noto Sans", sans-serif'}`;
    g.fillStyle = ln.color ?? fg;
    g.fillText(ln.text, w / 2, ln.y ?? (h / (lines.length + 1)) * (i + 1), w - 40);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export { rng } from './builders-rng.js';
import { rng } from './builders-rng.js';

/** Group placed at a district, rotated to face the plaza. */
function siteGroup(d) {
  const g = new THREE.Group();
  g.position.set(d.x, 0, d.z);
  g.rotation.y = Math.atan2(-d.x, -d.z); // local +z points back toward the plaza
  return g;
}

/** Converts local-space colliders of a district group into world space. */
function worldColliders(group, list) {
  group.updateMatrixWorld(true);
  const rot = group.rotation.y;
  return list.map((c) => {
    const p = new THREE.Vector3(c.x, 0, c.z).applyMatrix4(group.matrixWorld);
    return c.type === 'circle' ? { ...c, x: p.x, z: p.z } : { ...c, x: p.x, z: p.z, rot: (c.rot ?? 0) + rot };
  });
}

// ---------------------------------------------------------------- environment
export function buildEnvironment(scene, quality) {
  const r = rng(7);

  // Sky = the fog gradient, so the island edge dissolves instead of meeting a horizon line.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMaterial());
  scene.add(sky);

  // Island ground with gentle colour variation baked into vertex colours.
  const ground = new THREE.CircleGeometry(150, 96, 0, Math.PI * 2);
  ground.rotateX(-Math.PI / 2);
  const col = [];
  const a = new THREE.Color(PALETTE.grass);
  const b = new THREE.Color(PALETTE.grassDark);
  const pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = 0.5 + 0.5 * Math.sin(pos.getX(i) * 0.05 + Math.cos(pos.getZ(i) * 0.04) * 2);
    const c = a.clone().lerp(b, t * 0.55 + r() * 0.1);
    col.push(c.r, c.g, c.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const groundMesh = mesh(ground, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 0, 0, 0, { cast: false });
  scene.add(groundMesh);

  const shore = new THREE.RingGeometry(149, 162, 96);
  shore.rotateX(-Math.PI / 2);
  scene.add(mesh(shore, mat(PALETTE.sand, { rough: 1 }), 0, -0.05, 0, { cast: false }));

  const waterGeo = new THREE.CircleGeometry(1000, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const water = mesh(waterGeo, mat(PALETTE.water, { rough: 0.25, metal: 0.1 }), 0, -0.4, 0, { cast: false });
  scene.add(water);

  // Western-Ghats-like hills across the water, softened by fog.
  const hillGeo = new THREE.ConeGeometry(1, 1, 6, 1);
  const hillCount = 46;
  const hills = new THREE.InstancedMesh(hillGeo, mat(PALETTE.hills, { flat: true, rough: 1 }), hillCount);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < hillCount; i++) {
    const t = (i / hillCount) * Math.PI * 2 + r() * 0.1;
    const dist = 230 + r() * 90;
    const h = 26 + r() * 50;
    const w = 40 + r() * 50;
    m4.compose(new THREE.Vector3(Math.sin(t) * dist, h / 2 - 2, -Math.cos(t) * dist), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 3, 0)), new THREE.Vector3(w, h, w * (0.7 + r() * 0.5)));
    hills.setMatrixAt(i, m4);
  }
  hills.receiveShadow = false;
  scene.add(hills);

  // Roads: a ring road and a spoke to every district.
  const roadMat = mat(PALETTE.road, { rough: 0.95 });
  const ring = new THREE.RingGeometry(RING_ROAD - 3.4, RING_ROAD + 3.4, 128);
  ring.rotateX(-Math.PI / 2);
  scene.add(mesh(ring, roadMat, 0, 0.03, 0, { cast: false }));
  const dashGeo = new THREE.BoxGeometry(0.35, 0.02, 2.2);
  const dashes = new THREE.InstancedMesh(dashGeo, mat('#efe3c4', { rough: 0.7 }), 80);
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * Math.PI * 2;
    m4.compose(new THREE.Vector3(Math.sin(t) * RING_ROAD, 0.05, -Math.cos(t) * RING_ROAD), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -t, 0)), new THREE.Vector3(1, 1, 1));
    dashes.setMatrixAt(i, m4);
  }
  scene.add(dashes);

  const spokes = [];
  for (const d of districts) {
    if (d.id === 'arrival') continue;
    const len = Math.hypot(d.x, d.z);
    const from = 12;
    const to = len - d.radius + 4;
    const geo = new THREE.PlaneGeometry(6, to - from);
    geo.rotateX(-Math.PI / 2);
    const m = mesh(geo, mat(PALETTE.laterite, { rough: 1 }), 0, 0.035, 0, { cast: false });
    const mid = (from + to) / 2;
    m.position.set((d.x / len) * mid, 0.035, (d.z / len) * mid);
    m.rotation.y = Math.atan2(d.x, d.z);
    scene.add(m);
    spokes.push({ id: d.id, from, to, ux: d.x / len, uz: d.z / len });
  }

  // Vegetation: instanced coconut palms and round trees, kept clear of roads and sites.
  const colliders = [];
  const palms = [];
  const trees = [];
  const density = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
  const attempts = Math.round(900 * density);
  const clear = (x, z) => {
    const rr = Math.hypot(x, z);
    if (rr < 20 || rr > 142) return false;
    if (Math.abs(rr - RING_ROAD) < 7) return false;
    for (const d of districts) if (Math.hypot(x - d.x, z - d.z) < d.radius + 7) return false;
    for (const s of spokes) {
      const along = x * s.ux + z * s.uz;
      const across = Math.abs(-x * s.uz + z * s.ux);
      if (along > 0 && along < s.to + 4 && across < 6) return false;
    }
    return true;
  };
  for (let i = 0; i < attempts; i++) {
    const t = r() * Math.PI * 2;
    const rr = 20 + Math.sqrt(r()) * 125;
    const x = Math.sin(t) * rr;
    const z = -Math.cos(t) * rr;
    if (!clear(x, z)) continue;
    // Palms cluster toward the shore and the fields, like the backwaters.
    (rr > 100 || r() < 0.45 ? palms : trees).push({ x, z, s: 0.8 + r() * 0.5, tilt: (r() - 0.5) * 0.35, rot: r() * 6.28 });
  }
  scene.add(instancedPalms(palms), instancedTrees(trees));
  for (const p of [...palms, ...trees]) if (Math.hypot(p.x, p.z) < ISLAND_RADIUS + 2) colliders.push({ type: 'circle', x: p.x, z: p.z, r: 0.6 * p.s });

  // Street lamps along every spoke.
  const lampPos = [];
  for (const s of spokes) for (let d = 20; d < s.to - 4; d += 14) for (const side of [-1, 1]) lampPos.push([s.ux * d - s.uz * 4.2 * side, s.uz * d + s.ux * 4.2 * side]);
  const lamps = instancedLamps(lampPos);
  scene.add(lamps.group);

  return { sky, water, colliders, lampMaterial: lamps.bulb, spokes };
}

function instancedPalms(list) {
  const g = new THREE.Group();
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 9, 6, 4);
  trunkGeo.translate(0, 4.5, 0);
  // Gentle curve: displace vertices sideways with height.
  const p = trunkGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.pow(p.getY(i) / 9, 2) * 1.4);
  trunkGeo.computeVertexNormals();
  const crownGeo = new THREE.ConeGeometry(3.4, 1.6, 9, 1, true);
  crownGeo.rotateX(Math.PI);
  crownGeo.translate(1.4, 9.2, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, mat('#8a6a4a', { rough: 1 }), list.length);
  const crowns = new THREE.InstancedMesh(crownGeo, mat('#74ad3c', { flat: true, rough: 0.9, side: THREE.DoubleSide }), list.length);
  const m4 = new THREE.Matrix4();
  list.forEach((t, i) => {
    m4.compose(new THREE.Vector3(t.x, 0, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(t.tilt * 0.3, t.rot, t.tilt * 0.3)), new THREE.Vector3(t.s, t.s, t.s));
    trunks.setMatrixAt(i, m4);
    crowns.setMatrixAt(i, m4);
  });
  trunks.castShadow = crowns.castShadow = true;
  g.add(trunks, crowns);
  return g;
}

function instancedTrees(list) {
  const g = new THREE.Group();
  const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 2.6, 6);
  trunkGeo.translate(0, 1.3, 0);
  const crownGeo = new THREE.IcosahedronGeometry(2.4, 1);
  crownGeo.translate(0, 4, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, mat('#6d4c33', { rough: 1 }), list.length);
  const crowns = new THREE.InstancedMesh(crownGeo, mat('#ffffff', { flat: true, rough: 0.95 }), list.length); // white: instance colours below are the real colour
  const c = new THREE.Color();
  const m4 = new THREE.Matrix4();
  list.forEach((t, i) => {
    m4.compose(new THREE.Vector3(t.x, 0, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, t.rot, 0)), new THREE.Vector3(t.s, t.s * (0.9 + (t.rot % 0.3)), t.s));
    trunks.setMatrixAt(i, m4);
    crowns.setMatrixAt(i, m4);
    crowns.setColorAt(i, c.set(['#7fb83e', '#98c548', '#64a13a', '#b7cc4c'][i % 4]));
  });
  trunks.castShadow = crowns.castShadow = true;
  g.add(trunks, crowns);
  return g;
}

function instancedLamps(points) {
  const g = new THREE.Group();
  const pole = new THREE.CylinderGeometry(0.08, 0.12, 4.2, 6);
  pole.translate(0, 2.1, 0);
  const bulbGeo = new THREE.SphereGeometry(0.28, 8, 6);
  bulbGeo.translate(0, 4.3, 0);
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffcc80', emissiveIntensity: 0 });
  const poles = new THREE.InstancedMesh(pole, mat('#2d2f35', { metal: 0.4, rough: 0.6 }), points.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulb, points.length);
  const m4 = new THREE.Matrix4();
  points.forEach(([x, z], i) => {
    m4.makeTranslation(x, 0, z);
    poles.setMatrixAt(i, m4);
    bulbs.setMatrixAt(i, m4);
  });
  g.add(poles, bulbs);
  return { group: g, bulb };
}

// ---------------------------------------------------------------- districts
/**
 * Builds every district. Returns per-district handles:
 * { group, colliders (world space), update(t, dt, ctx), glow: Material[], api }.
 */
export function buildDistricts(scene, quality) {
  const out = {};
  for (const d of districts) {
    const g = d.id === 'arrival' ? new THREE.Group() : siteGroup(d);
    const handle = (BUILDERS[d.id] ?? (() => ({})))(g, d, quality) ?? {};
    const sign = label(d.name, d.subtitle, { accent: d.color, scale: d.id === 'arrival' ? 0 : 1 });
    sign.position.set(d.x, d.id === 'cropcast' ? 15 : 14, d.z);
    if (d.id !== 'arrival') scene.add(sign);
    scene.add(g);
    out[d.id] = {
      group: g,
      sign,
      colliders: worldColliders(g, handle.colliders ?? []),
      update: handle.update ?? (() => {}),
      glow: handle.glow ?? [],
      api: handle.api ?? {},
    };
  }
  return out;
}

const BUILDERS = {
  arrival(g) {
    const plaza = mesh(new THREE.CylinderGeometry(13, 13.4, 0.3, 64), mat('#c9b08a', { rough: 0.9 }), 0, 0.15, 0, { cast: false });
    const inlay = mesh(new THREE.RingGeometry(6, 7, 64), mat(PALETTE.laterite), 0, 0.31, 0, { cast: false });
    inlay.rotation.x = -Math.PI / 2;
    g.add(plaza, inlay);

    // Monument: a cream pylon wrapped by a slowly turning amber ring.
    const glowMat = new THREE.MeshStandardMaterial({ color: PALETTE.accent, emissive: PALETTE.accent, emissiveIntensity: 0, metalness: 0.4, roughness: 0.3 });
    g.add(mesh(new RoundedBoxGeometry(2.2, 8, 2.2, 3, 0.25), mat(PALETTE.cream, { rough: 0.6 }), 0, 4.3, 0));
    g.add(box(2.4, 0.4, 2.4, glowMat, 0, 6.4, 0));
    const ring = mesh(new THREE.TorusGeometry(3.6, 0.14, 8, 64), glowMat, 0, 5.2, 0);
    ring.rotation.x = Math.PI / 2.4;
    g.add(ring);

    const name = label('JISHNU M.', 'AI/ML Engineer · Software Developer · Technology Builder', { scale: 1.25 });
    name.position.set(0, 12, 0);
    g.add(name);

    // Benches around the inlay
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2 + 0.3;
      const b = box(2.6, 0.5, 0.8, mat(PALETTE.wood), Math.sin(t) * 10, 0.55, Math.cos(t) * 10);
      b.rotation.y = t;
      g.add(b);
    }
    return {
      colliders: [{ type: 'circle', x: 0, z: 0, r: 2.3 }],
      glow: [glowMat],
      update: (t) => {
        ring.rotation.z = t * 0.35;
        name.material.opacity = Math.max(name.material.opacity, 0);
      },
      api: { nameSprite: name },
    };
  },

  ge(g) {
    // Hangar: half-cylinder shell, open toward the plaza, floor you can drive onto.
    const shell = new THREE.CylinderGeometry(11, 11, 24, 28, 1, true, -Math.PI / 2, Math.PI);
    shell.rotateX(-Math.PI / 2);
    g.add(mesh(shell, mat('#b8c1ca', { metal: 0.55, rough: 0.45, side: THREE.DoubleSide, flat: true }), 0, 0, 0));
    const back = new THREE.CircleGeometry(11, 28, 0, Math.PI);
    g.add(mesh(back, mat('#8d97a2', { metal: 0.4, rough: 0.6, side: THREE.DoubleSide }), 0, 0, -12));
    g.add(mesh(new THREE.BoxGeometry(22, 0.12, 24), mat('#9aa0a6', { rough: 0.7 }), 0, 0.06, 0, { cast: false }));
    // Hangar door frame
    const frameMat = mat(PALETTE.ink, { metal: 0.6, rough: 0.4 });
    g.add(box(0.6, 7, 0.6, frameMat, -10.9, 3.5, 12), box(0.6, 7, 0.6, frameMat, 10.9, 3.5, 12));

    // Turbofan-inspired engine on a stand — data-science work, but this is the program it served.
    const engine = new THREE.Group();
    const profile = [[2.1, -3.6], [2.45, -2.8], [2.55, -0.5], [2.4, 1.8], [2.05, 3.4], [1.85, 3.5], [2.1, 1.6], [2.2, -0.5], [2.05, -2.9], [1.95, -3.6]].map(([r, y]) => new THREE.Vector2(r, y));
    const nacelle = new THREE.LatheGeometry(profile, 40);
    nacelle.rotateX(Math.PI / 2);
    engine.add(mesh(nacelle, mat('#dfe3e7', { metal: 0.65, rough: 0.28, side: THREE.DoubleSide })));
    const fan = new THREE.Group();
    fan.position.z = 2.5;
    const bladeGeo = new THREE.BoxGeometry(0.42, 1.75, 0.06);
    bladeGeo.translate(0, 1.15, 0);
    const blades = new THREE.InstancedMesh(bladeGeo, mat('#4a5058', { metal: 0.8, rough: 0.3 }), 22);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 22; i++) {
      m4.compose(new THREE.Vector3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, (i / 22) * Math.PI * 2, 'ZYX')), new THREE.Vector3(1, 1, 1));
      blades.setMatrixAt(i, m4);
    }
    fan.add(blades);
    const spinner = new THREE.ConeGeometry(0.62, 1.3, 24);
    spinner.rotateX(Math.PI / 2);
    fan.add(mesh(spinner, mat('#2a2e33', { metal: 0.7, rough: 0.35 }), 0, 0, 0.55));
    engine.add(fan);
    const core = new THREE.ConeGeometry(1.1, 2.2, 24, 1, true);
    core.rotateX(-Math.PI / 2);
    engine.add(mesh(core, mat('#6b7178', { metal: 0.7, rough: 0.4, side: THREE.DoubleSide }), 0, 0, -4.4));
    engine.position.set(0, 3.4, 0);
    g.add(engine);
    const standMat = mat(PALETTE.accent, { rough: 0.5, metal: 0.3 });
    g.add(box(0.4, 1.4, 4, standMat, -1.4, 0.7, 0), box(0.4, 1.4, 4, standMat, 1.4, 0.7, 0), box(3.2, 0.3, 4.4, standMat, 0, 0.15, 0));

    // Control tower and a runway stripe beside the hangar.
    g.add(mesh(new THREE.CylinderGeometry(1.4, 1.8, 12, 12), mat(PALETTE.cream), 18, 6, -4));
    const cabGlow = new THREE.MeshStandardMaterial({ color: '#2c3b48', emissive: '#ffd59a', emissiveIntensity: 0, metalness: 0.3, roughness: 0.2 });
    g.add(mesh(new THREE.CylinderGeometry(2.6, 2.2, 2.4, 12), cabGlow, 18, 13.2, -4));
    g.add(mesh(new THREE.ConeGeometry(2.8, 1.2, 12), mat(PALETTE.ink), 18, 15, -4));
    const runway = mesh(new THREE.PlaneGeometry(9, 60), mat('#34353a', { rough: 1 }), -22, 0.04, -6, { cast: false });
    runway.rotation.x = -Math.PI / 2;
    g.add(runway);
    for (let i = 0; i < 9; i++) {
      const s = mesh(new THREE.PlaneGeometry(0.6, 3.4), mat('#f2ead7'), -22, 0.05, -32 + i * 6.6, { cast: false });
      s.rotation.x = -Math.PI / 2;
      g.add(s);
    }
    return {
      colliders: [
        { type: 'box', x: -11, z: 0, hw: 0.7, hd: 12 },
        { type: 'box', x: 11, z: 0, hw: 0.7, hd: 12 },
        { type: 'box', x: 0, z: -12, hw: 11, hd: 0.7 },
        { type: 'circle', x: 0, z: 0, r: 2.9 },
        { type: 'circle', x: 18, z: -4, r: 2.2 },
      ],
      glow: [cabGlow],
      update: (t, dt) => {
        fan.rotation.z -= dt * 6;
      },
    };
  },

  ailab(g) {
    g.add(mesh(new THREE.CylinderGeometry(10, 10.4, 0.8, 48), mat('#d9d2c2'), 0, 0.4, 0));
    const dome = new THREE.SphereGeometry(9.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    g.add(mesh(dome, new THREE.MeshStandardMaterial({ color: PALETTE.glass, metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), 0, 0.8, 0, { cast: false }));
    // Ribs
    for (let i = 0; i < 8; i++) {
      const rib = mesh(new THREE.TorusGeometry(9.25, 0.09, 6, 40, Math.PI), mat(PALETTE.ink, { metal: 0.6 }), 0, 0.8, 0);
      rib.rotation.y = (i / 8) * Math.PI;
      g.add(rib);
    }
    // A 4-6-6-3 network whose nodes pulse layer by layer, like a forward pass.
    const layers = [4, 6, 6, 3];
    const nodeGeo = new THREE.SphereGeometry(0.42, 16, 12);
    const nodes = [];
    const pts = [];
    layers.forEach((n, li) => {
      const m = new THREE.MeshStandardMaterial({ color: '#efe7ff', emissive: '#b9a4e8', emissiveIntensity: 0 });
      for (let i = 0; i < n; i++) {
        const p = new THREE.Vector3((li - 1.5) * 3.2, 2.2 + (i - (n - 1) / 2) * 1.3 + 2.2, 0);
        const node = mesh(nodeGeo, m, p.x, p.y, p.z);
        g.add(node);
        nodes.push({ p, li });
      }
      m.userData.layer = li;
    });
    const byLayer = layers.map((_, li) => nodes.filter((n) => n.li === li));
    for (let li = 0; li < layers.length - 1; li++) for (const a of byLayer[li]) for (const b of byLayer[li + 1]) pts.push(a.p, b.p);
    const edges = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#8c7bc0', transparent: true, opacity: 0.55 }));
    g.add(edges);
    const nodeMats = [];
    g.traverse((o) => o.material?.userData?.layer !== undefined && !nodeMats.includes(o.material) && nodeMats.push(o.material));
    return {
      colliders: [{ type: 'circle', x: 0, z: 0, r: 10.2 }],
      glow: [],
      update: (t, dt, ctx) => {
        nodeMats.forEach((m) => {
          const phase = (t * 1.2 - m.userData.layer * 0.45) % 2.2;
          m.emissiveIntensity = ctx.power * (0.25 + Math.max(0, 1 - Math.abs(phase - 0.4) * 2.2) * 1.6);
        });
      },
    };
  },

  trueglyph(g) {
    const tiers = [[9, 3, 9], [7.4, 3, 7.4], [5.8, 3, 5.8], [4.2, 3.4, 4.2]];
    let y = 0;
    tiers.forEach(([w, h, d], i) => {
      g.add(mesh(new RoundedBoxGeometry(w, h, d, 2, 0.3), mat(i % 2 ? '#7fd1c7' : PALETTE.cream, { rough: 0.6 }), 0, y + h / 2, 0));
      y += h;
    });
    // Script samples taken from TrueGlyph's own demo output.
    const samples = [
      ['हिन्दी', 'OK', '#3c8a5a'], ['اردو', 'OK', '#3c8a5a'], ['ไทย', 'WARN', '#b7832a'],
      ['人類', 'OK', '#3c8a5a'], ['മലയാളം', 'LOW', '#a3412f'], ['Ελληνικά', 'OK', '#3c8a5a'],
    ];
    const ring = new THREE.Group();
    samples.forEach(([txt, trust, c], i) => {
      const tex = textPanel([{ text: txt, size: 120, y: 230 }, { text: `trust: ${trust}`, size: 46, color: c, weight: 700, y: 400 }], { w: 512, h: 512 });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }));
      const t = (i / samples.length) * Math.PI * 2;
      panel.position.set(Math.sin(t) * 8.2, 4 + (i % 2) * 3.4, Math.cos(t) * 8.2);
      panel.rotation.y = t;
      panel.castShadow = true;
      ring.add(panel);
    });
    g.add(ring);
    const beacon = new THREE.MeshStandardMaterial({ color: '#7fd1c7', emissive: '#7fd1c7', emissiveIntensity: 0 });
    g.add(mesh(new THREE.OctahedronGeometry(1, 0), beacon, 0, y + 1.6, 0));
    return {
      colliders: [{ type: 'circle', x: 0, z: 0, r: 5 }],
      glow: [beacon],
      update: (t, dt) => {
        ring.rotation.y += dt * 0.12;
      },
    };
  },

  planco(g) {
    // Plot with setback lines.
    g.add(mesh(new THREE.BoxGeometry(20, 0.15, 16), mat('#90ad62'), 0, 0.08, 0, { cast: false }));
    const lineMat = mat('#f4f1e8');
    for (const [w, d, x, z] of [[20, 0.15, 0, 8], [20, 0.15, 0, -8], [0.15, 16, 10, 0], [0.15, 16, -10, 0]]) g.add(box(w, 0.05, d, lineMat, x, 0.18, z, { cast: false }));

    const house = new THREE.Group();
    house.position.set(0, 0.15, -1);
    const wall = mat(PALETTE.cream, { rough: 0.8 });
    house.add(box(11, 0.4, 8.4, mat('#b9a98c'), 0, 0.2, 0)); // plinth
    // Exterior walls as thin slabs so the plan inside shows when the roof lifts.
    const H = 3.2;
    house.add(box(11, H, 0.25, wall, 0, 0.4 + H / 2, -4.1), box(0.25, H, 8.4, wall, -5.4, 0.4 + H / 2, 0), box(0.25, H, 8.4, wall, 5.4, 0.4 + H / 2, 0));
    house.add(box(4, H, 0.25, wall, -3.4, 0.4 + H / 2, 4.1), box(4, H, 0.25, wall, 3.4, 0.4 + H / 2, 4.1), box(3, 0.8, 0.25, wall, 0, 0.4 + H - 0.4, 4.1));
    // Interior partitions: 2 bedrooms, living, kitchen.
    const part = mat('#e6dcc6');
    house.add(box(0.15, H - 0.4, 8.2, part, -1.2, 0.4 + (H - 0.4) / 2, 0), box(4.1, H - 0.4, 0.15, part, -3.3, 0.4 + (H - 0.4) / 2, 0), box(6.6, H - 0.4, 0.15, part, 2.1, 0.4 + (H - 0.4) / 2, -1.2));
    // Floor tones per room
    for (const [w, d, x, z, c] of [[4, 4, -3.3, -2, '#c9a77a'], [4, 4, -3.3, 2, '#c3a073'], [6.5, 2.8, 2.1, -2.7, '#d7c9a8'], [6.5, 5.2, 2.1, 1.5, '#ccb894']]) house.add(box(w, 0.05, d, mat(c), x, 0.43, z, { cast: false }));
    // Windows
    const glassMat = new THREE.MeshStandardMaterial({ color: '#2b3a45', emissive: '#ffcf8a', emissiveIntensity: 0, roughness: 0.2, metalness: 0.3 });
    for (const x of [-3.4, 3.4]) house.add(box(1.6, 1.2, 0.3, glassMat, x, 2.2, 4.12));
    for (const z of [-2, 2]) house.add(box(0.3, 1.2, 1.4, glassMat, -5.42, 2.2, z), box(0.3, 1.2, 1.4, glassMat, 5.42, 2.2, z));
    // Sit-out with wooden columns
    house.add(box(5, 0.3, 2.6, mat('#b9a98c'), 0, 0.15, 5.4));
    for (const x of [-2.2, 2.2]) house.add(box(0.3, H, 0.3, mat(PALETTE.wood), x, 0.4 + H / 2, 6.4));

    const roof = new THREE.Group();
    const roofMesh = hipRoof(14, 12, 3.6, mat(PALETTE.terracotta, { rough: 0.75, flat: true }));
    roofMesh.position.y = 1.8;
    roof.add(roofMesh);
    roof.position.y = 0.4 + H;
    house.add(roof);
    g.add(house);

    let lift = 0;
    let forced = null;
    return {
      colliders: [{ type: 'box', x: 0, z: 0.2, hw: 5.8, hd: 6.2 }],
      glow: [glassMat],
      update: (t, dt, ctx) => {
        // Exploded view: the roof lifts when the rover is close, or when toggled.
        const want = forced ?? (ctx.near === 'planco' ? 1 : 0);
        lift += (want - lift) * Math.min(1, dt * 3);
        roof.position.y = 0.4 + H + lift * 6;
        roof.rotation.z = lift * 0.12;
      },
      api: { setRoof: (v) => (forced = v), isRoofLifted: () => (forced ?? 0) === 1 },
    };
  },

  vitaguide(g) {
    g.add(mesh(new RoundedBoxGeometry(11, 4.2, 7, 4, 1.2), mat('#e9efe4', { rough: 0.7 }), 0, 2.1, -1));
    g.add(box(11.4, 0.35, 7.4, mat('#9ed39b'), 0, 4.3, -1));
    // Adaptive questionnaire as a branching sculpture: 1 → 2 → 4, one path lit.
    const nodeMat = mat('#f5f2e8');
    const lit = new THREE.MeshStandardMaterial({ color: '#9ed39b', emissive: '#9ed39b', emissiveIntensity: 0 });
    const levels = [[[0, 0]], [[-1.6, 0], [1.6, 0]], [[-2.4, 0], [-0.8, 0], [0.8, 0], [2.4, 0]]];
    const path = [0, 1, 2];
    const pts = [];
    levels.forEach((lvl, li) => lvl.forEach(([x], i) => {
      const y = 6.2 - li * 1.9;
      g.add(mesh(new THREE.SphereGeometry(0.38, 14, 10), path[li] === i ? lit : nodeMat, x, y, 5));
      if (li < 2) for (const j of [i * 2, i * 2 + 1]) pts.push(new THREE.Vector3(x, y, 5), new THREE.Vector3(levels[li + 1][j][0], y - 1.9, 5));
    }));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#6e8f6b' })));
    g.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.2, 6), mat(PALETTE.ink), 0, 3.1, 5));
    for (const x of [-4.5, 4.5]) g.add(mesh(new THREE.CylinderGeometry(1, 1.1, 0.9, 12), mat(PALETTE.terracotta), x, 0.45, 4), mesh(new THREE.IcosahedronGeometry(1.1, 1), mat('#5f9a45', { flat: true }), x, 1.5, 4));
    return { colliders: [{ type: 'box', x: 0, z: -1, hw: 5.6, hd: 3.6 }, { type: 'circle', x: 0, z: 5, r: 0.5 }], glow: [lit] };
  },

  cometcode(g) {
    const winTex = (() => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff';
      x.fillRect(0, 0, 64, 128);
      x.fillStyle = '#20252c';
      for (let yy = 8; yy < 128; yy += 20) for (let xx = 6; xx < 64; xx += 20) x.fillRect(xx, yy, 12, 12);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const glows = [];
    const blocks = [[7, 12, 7, -7, -3, '#efe5cf'], [9, 8, 7, 3, -4, '#e3d6bb'], [6, 16, 6, 9, 4, '#f0c25e']];
    for (const [w, h, d, x, z, c] of blocks) {
      const t = winTex.clone();
      t.repeat.set(w / 3, h / 3);
      t.needsUpdate = true;
      const m = new THREE.MeshStandardMaterial({ color: c, map: t, emissive: '#ffd08a', emissiveMap: t, emissiveIntensity: 0, roughness: 0.7 });
      glows.push(m);
      g.add(box(w, h, d, m, x, h / 2, z));
      g.add(box(w + 0.4, 0.4, d + 0.4, mat(PALETTE.ink), x, h + 0.2, z));
    }
    // Comet sculpture with ten satellites — one per ERP role portal.
    const comet = new THREE.Group();
    comet.position.set(-4, 9, 7);
    const head = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: PALETTE.accent, emissiveIntensity: 0 });
    comet.add(mesh(new THREE.IcosahedronGeometry(1.2, 2), head));
    const tail = new THREE.ConeGeometry(1.1, 6, 16, 1, true);
    tail.rotateZ(Math.PI / 2);
    tail.translate(3.2, 0, 0);
    comet.add(mesh(tail, new THREE.MeshStandardMaterial({ color: PALETTE.accent, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, { cast: false }));
    const sats = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * Math.PI * 2;
      sats.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), mat('#f6efe0'), Math.sin(t) * 3.4, Math.cos(t * 2) * 0.5, Math.cos(t) * 3.4));
    }
    comet.add(sats);
    g.add(comet, mesh(new THREE.CylinderGeometry(0.12, 0.2, 9, 8), mat(PALETTE.ink), -4, 4.5, 7));
    glows.push(head);
    return {
      colliders: [
        { type: 'box', x: -7, z: -3, hw: 3.8, hd: 3.8 },
        { type: 'box', x: 3, z: -4, hw: 4.8, hd: 3.8 },
        { type: 'box', x: 9, z: 4, hw: 3.3, hd: 3.3 },
        { type: 'circle', x: -4, z: 7, r: 0.6 },
      ],
      glow: glows,
      update: (t, dt) => {
        sats.rotation.y += dt * 0.5;
        comet.rotation.y = Math.sin(t * 0.3) * 0.4;
      },
    };
  },

  education(g) {
    g.add(box(18, 0.6, 10, mat('#cdbb98'), 0, 0.3, -2));
    for (let i = 0; i < 3; i++) g.add(box(10 - i, 0.25, 1.2, mat('#d8c7a4'), 0, 0.12 + i * 0.25, 3.6 - i * 0.6));
    g.add(box(16, 5.6, 7, mat(PALETTE.cream), 0, 3.4, -3));
    for (let i = 0; i < 8; i++) g.add(mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.4, 12), mat('#f6efe0'), -7 + i * 2, 3.3, 1.6));
    g.add(box(17, 0.5, 2.6, mat(PALETTE.cream), 0, 6.2, 1.6));
    const roof = hipRoof(19, 11, 3.4, mat(PALETTE.terracotta, { rough: 0.75, flat: true }));
    roof.position.set(0, 8.1, -2);
    g.add(roof);
    const glass = new THREE.MeshStandardMaterial({ color: '#33424e', emissive: '#ffd49a', emissiveIntensity: 0, roughness: 0.2 });
    for (let i = 0; i < 6; i++) g.add(box(1.2, 2, 0.2, glass, -5.5 + i * 2.2, 3.2, 0.52));
    return {
      colliders: [{ type: 'box', x: 0, z: -2, hw: 9.2, hd: 5.4 }],
      glow: [glass],
    };
  },

  exhibition(g) {
    g.add(box(24, 0.2, 13, mat('#d6cbb5'), 0, 0.1, 0, { cast: false }));
    g.add(box(25, 0.6, 14, mat(PALETTE.cream), 0, 6.3, 0));
    g.add(box(25.4, 0.25, 14.4, mat(PALETTE.accent, { rough: 0.5 }), 0, 6.7, 0));
    const colliders = [];
    for (const x of [-11.5, -3.8, 3.8, 11.5]) for (const z of [-6, 6]) {
      g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 6, 10), mat(PALETTE.ink, { metal: 0.5 }), x, 3, z));
      colliders.push({ type: 'circle', x, z, r: 0.4 });
    }
    // One framed panel per project — real screenshots where the project has them.
    const loader = new THREE.TextureLoader();
    const list = projects.slice(0, 7);
    const glow = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffd59a', emissiveIntensity: 0 });
    list.forEach((p, i) => {
      const x = -9 + (i % 4) * 6;
      const z = i < 4 ? -2.2 : 2.6;
      const rotY = i < 4 ? 0 : Math.PI;
      const frame = new THREE.Group();
      frame.position.set(x + (i < 4 ? 0 : 3), 0, z);
      frame.rotation.y = rotY;
      frame.add(box(0.25, 2.2, 0.25, mat(PALETTE.ink), 0, 1.1, 0));
      frame.add(box(4.3, 2.9, 0.18, mat(PALETTE.ink), 0, 3.6, 0));
      const tex = p.cover
        ? loader.load(p.cover.src, (t) => (t.colorSpace = THREE.SRGBColorSpace))
        : textPanel([{ text: p.shortName, size: 76, y: 220 }, { text: p.badge.split('·')[0].trim(), size: 30, color: '#6b6355', weight: 400, y: 320 }], { w: 640, h: 440 });
      if (p.cover) tex.colorSpace = THREE.SRGBColorSpace;
      frame.add(mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), 0, 3.6, 0.1, { cast: false }));
      frame.add(mesh(new THREE.BoxGeometry(3.6, 0.08, 0.08), glow, 0, 5.15, 0.18));
      g.add(frame);
      colliders.push({ type: 'circle', x: frame.position.x, z, r: 0.5 });
    });
    return { colliders, glow: [glow] };
  },

  cropcast(g, d, quality) {
    // Paddy terraces: instanced plots in varied greens, some flooded.
    const r = rng(11);
    const plotGeo = new THREE.BoxGeometry(4.6, 0.25, 4.6);
    const n = 9;
    const plots = new THREE.InstancedMesh(plotGeo, new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.05 }), n * n);
    const c = new THREE.Color();
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = (i - (n - 1) / 2) * 5;
      const z = (j - (n - 1) / 2) * 5 - 4;
      if (Math.abs(x + z * 0.45 - 2) < 3) continue; // the river runs through here
      m4.makeTranslation(x, 0.12, z);
      plots.setMatrixAt(k, m4);
      plots.setColorAt(k, c.set(r() < 0.22 ? '#6aa0a0' : ['#8cc96b', '#9fcf63', '#7bb55a', '#b4cf62'][Math.floor(r() * 4)]));
      k++;
    }
    plots.count = k;
    plots.receiveShadow = true;
    g.add(plots);
    // River (a ribbon through the fields)
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-26, 0, 14), new THREE.Vector3(-8, 0, 5), new THREE.Vector3(4, 0, -2), new THREE.Vector3(16, 0, -14), new THREE.Vector3(26, 0, -26)]);
    const ribbon = [];
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const p = curve.getPoint(i / steps);
      const tan = curve.getTangent(i / steps);
      const nrm = new THREE.Vector3(-tan.z, 0, tan.x).multiplyScalar(2.2);
      ribbon.push(p.clone().add(nrm), p.clone().sub(nrm));
    }
    const rg = new THREE.BufferGeometry().setFromPoints(ribbon);
    const idx = [];
    for (let i = 0; i < steps; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    rg.setIndex(idx);
    rg.computeVertexNormals();
    g.add(mesh(rg, mat('#3d8f96', { rough: 0.2, metal: 0.1, side: THREE.DoubleSide }), 0, 0.06, 0, { cast: false }));

    // Weather station: mast, anemometer, wind vane, Stevenson screen, solar panel.
    const st = new THREE.Group();
    st.position.set(-16, 0, 16);
    st.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 8), mat(PALETTE.steel, { metal: 0.6 }), 0, 4, 0));
    const anem = new THREE.Group();
    anem.position.y = 8.2;
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = (i / 3) * Math.PI * 2;
      arm.add(box(1.2, 0.06, 0.06, mat(PALETTE.steel), 0.6, 0, 0));
      arm.add(mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI), mat('#f2f2f2'), 1.2, 0, 0));
      anem.add(arm);
    }
    st.add(anem);
    const vane = new THREE.Group();
    vane.add(box(1.6, 0.4, 0.05, mat(PALETTE.accent), 0.4, 7.2, 0));
    st.add(vane);
    st.add(box(1.4, 1.2, 1.2, mat('#fafafa'), 1.6, 1.6, 0), box(0.2, 1, 0.2, mat(PALETTE.steel), 1.6, 0.5, 0));
    const panel = box(1.8, 0.06, 1.2, mat('#25364a', { metal: 0.4, rough: 0.2 }), -0.4, 5, 0.6);
    panel.rotation.x = -0.6;
    st.add(panel);
    const led = new THREE.MeshStandardMaterial({ color: '#c9f2b0', emissive: '#8cc96b', emissiveIntensity: 0 });
    st.add(mesh(new THREE.SphereGeometry(0.15, 8, 6), led, 0, 8.05, 0));
    g.add(st);

    // A monsoon cloud over part of the fields, with rain.
    const cloud = new THREE.Group();
    cloud.position.set(10, 20, 4);
    const cm = mat('#d9dde2', { flat: true, rough: 1 });
    for (const [x, y, z, s] of [[0, 0, 0, 3.6], [3, 0.5, 0.5, 3], [-3, -0.2, -0.5, 2.8], [1, 1.6, 0, 2.6], [-1.4, 0.4, 2, 2.4]]) cloud.add(mesh(new THREE.IcosahedronGeometry(s, 1), cm, x, y, z, { receive: false }));
    g.add(cloud);
    const drops = quality === 'low' ? 160 : 420;
    const rainPos = new Float32Array(drops * 3);
    for (let i = 0; i < drops; i++) rainPos.set([(r() - 0.5) * 10, r() * 19, (r() - 0.5) * 8], i * 3);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#cfe3ee', size: 0.16, transparent: true, opacity: 0.75 }));
    rain.position.set(10, 0, 4);
    g.add(rain);

    // Farmer's hut with a Kerala roof.
    g.add(box(4, 2.6, 3.4, mat(PALETTE.cream), 18, 1.3, 16));
    const hr = hipRoof(5.6, 5, 2.2, mat(PALETTE.terracotta, { flat: true }));
    hr.position.set(18, 3.7, 16);
    g.add(hr);

    return {
      colliders: [{ type: 'circle', x: -16, z: 16, r: 0.6 }, { type: 'box', x: -14.4, z: 16, hw: 0.8, hd: 0.7 }, { type: 'box', x: 18, z: 16, hw: 2.2, hd: 1.9 }],
      glow: [led],
      update: (t, dt) => {
        anem.rotation.y += dt * 5;
        vane.rotation.y = Math.sin(t * 0.4) * 0.6;
        const p = rainGeo.attributes.position;
        for (let i = 0; i < drops; i++) {
          let y = p.getY(i) - dt * 18;
          if (y < 0) y += 19;
          p.setY(i, y);
        }
        p.needsUpdate = true;
        cloud.position.x = 10 + Math.sin(t * 0.08) * 3;
        rain.position.x = cloud.position.x;
      },
    };
  },
};

export { districtById };
