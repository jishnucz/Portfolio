/**
 * The 3D world runtime: renderer, camera, input, physics loop, intro, minimap.
 * React (WorldPage.jsx) owns all UI; this class owns everything per-frame and
 * talks back only through the callbacks passed in — so the HUD never causes a
 * WebGL re-render and the render loop never causes a React re-render.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildDistricts, buildEnvironment, PALETTE } from './builders.js';
import { LOOK, styleUniforms, stylize } from './style.js';
import { districts, districtById, entryPose, ISLAND_RADIUS, RING_ROAD } from './districts.js';
import { createRover, stepRover } from './physics.js';
import { createAudio } from './audio.js';

export const PRESETS = {
  low: { dpr: 1, shadows: false, shadowSize: 0, antialias: false },
  medium: { dpr: 1.5, shadows: true, shadowSize: 1024, antialias: true },
  high: { dpr: 2, shadows: true, shadowSize: 2048, antialias: true },
};

/** Picks a starting preset from the device, before any frame is measured. */
export function detectQuality() {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (coarse || small || cores <= 4) return 'low';
  return 'medium';
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const INTRO_SECONDS = 4.2;
const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export class World {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts;
    this.quality = opts.quality; // 'low' | 'medium' | 'high'
    this.auto = opts.auto ?? true;
    this.preset = PRESETS[this.quality];
    this.dprScale = 1;
    this.paused = false;
    this.inputLocked = false;
    this.keys = new Set();
    this.touch = { x: 0, y: 0 };
    this.camYaw = 0;
    this.camPitch = 0.32;
    this.camDist = 15;
    this.near = null;
    this.visited = new Set(opts.visited ?? []);
    this.frames = 0;
    this.fps = 60;
    this.audio = createAudio();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.preset.antialias, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // No tone mapping: the stylised shader works in palette colours, ACES would grey them.
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    // Patched materials replace the fog colour with the sky gradient; this colour only affects sprites/lines.
    this.scene.fog = new THREE.Fog(LOOK.fogA, LOOK.fogNear, LOOK.fogFar);
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.5, 1200);

    // Only the sun's direction and shadow map are used; colours come from style.js.
    this.sun = new THREE.DirectionalLight('#ffffff', 1);
    this.sun.position.set(-60, 70, 40);
    this.sun.shadow.camera.left = -55;
    this.sun.shadow.camera.right = 55;
    this.sun.shadow.camera.top = 55;
    this.sun.shadow.camera.bottom = -55;
    this.sun.shadow.camera.far = 260;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);

    this.env = buildEnvironment(this.scene, this.quality);
    this.sites = buildDistricts(this.scene, this.quality);
    this.colliders = [...this.env.colliders, ...Object.values(this.sites).flatMap((s) => s.colliders)];
    this.buildRover();
    this.buildSignals();
    stylize(this.scene);
    this.applyPreset();

    const start = opts.start && districtById[opts.start] ? entryPose(opts.start) : entryPose('arrival');
    this.rover = createRover(start);
    this.introT = opts.skipIntro ? INTRO_SECONDS : 0;
    this.snapCamera();

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.bindInput();
    this.resize();
    this.renderer.setAnimationLoop(() => this.tick());

    // Test/debug hook — read-only state plus the same actions the UI uses.
    const self = this;
    window.__world = {
      get rover() { return { ...self.rover }; },
      get fps() { return self.fps; },
      get frames() { return self.frames; },
      get near() { return self.near; },
      get quality() { return { preset: self.quality, dpr: self.renderer.getPixelRatio() }; },
      get introDone() { return self.introT >= INTRO_SECONDS; },
      info: () => self.renderer.info,
      teleport: (id) => self.teleport(id),
    };
  }

  // ------------------------------------------------------------ construction
  buildRover() {
    // A Kerala auto-rickshaw: marigold body, black canvas canopy, one steered front wheel. +z is forward.
    const g = new THREE.Group();
    const M = (color, extra) => new THREE.MeshStandardMaterial({ color, ...extra });
    const yellow = M(PALETTE.accent);
    const canvas = M(PALETTE.ink);
    const box = (w, h, d, r, m, x, y, z) => {
      const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
      o.position.set(x, y, z);
      g.add(o);
      return o;
    };
    box(2.2, 0.75, 2.4, 0.22, yellow, 0, 1.0, -0.45); // passenger tub
    box(1.25, 1.25, 1.0, 0.3, yellow, 0, 1.3, 0.95); // driver's nose cowl
    box(2.24, 0.12, 2.36, 0.05, canvas, 0, 1.2, -0.45); // black waist stripe
    box(2.3, 0.2, 3.0, 0.1, canvas, 0, 2.85, -0.3); // canopy roof
    box(2.3, 1.45, 0.14, 0.06, yellow, 0, 2.1, -1.72); // canopy back (yellow, so the chase camera sees colour)
    box(1.5, 0.55, 0.06, 0.03, canvas, 0, 2.4, -1.8); // rear window
    const tail = M('#ff4d3a', { emissive: '#ff2a1a', emissiveIntensity: 0.9 });
    for (const x of [-0.85, 0.85]) box(0.3, 0.18, 0.08, 0.04, tail, x, 1.05, -1.68);
    box(1.9, 0.32, 0.9, 0.12, M('#d43a2f'), 0, 1.55, -0.95); // red bench seat
    box(1.9, 0.75, 0.2, 0.1, M('#d43a2f'), 0, 1.9, -1.45); // seat back
    const screen = box(1.45, 1.0, 0.06, 0.03, M(PALETTE.glass, { transparent: true, opacity: 0.55 }), 0, 2.25, 0.62);
    screen.rotation.x = -0.12;
    const post = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6);
    for (const x of [-1.05, 1.05]) {
      const p = new THREE.Mesh(post, canvas);
      p.position.set(x, 2.05, 0.6);
      g.add(p);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), canvas);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 2.0, 0.45);
    g.add(bar);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14), M('#fff6e0', { emissive: '#fff1c9', emissiveIntensity: 1.4 }));
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(0, 1.75, 1.47);
    g.add(lamp);
    this.beacon = M(PALETTE.accent, { emissive: '#ffb347', emissiveIntensity: 1.6 });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), this.beacon);
    tip.position.set(0, 3.02, 1.05);
    g.add(tip);

    this.wheels = [];
    const tyreGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.36, 18);
    tyreGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.38, 12);
    hubGeo.rotateZ(Math.PI / 2);
    const tyre = M('#2a2430');
    const hub = M(PALETTE.cream);
    for (const [x, z] of [[0, 1.3], [-1.05, -1.05], [1.05, -1.05]]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.55, z);
      const w = new THREE.Mesh(tyreGeo, tyre);
      w.add(new THREE.Mesh(hubGeo, hub));
      pivot.add(w);
      g.add(pivot);
      this.wheels.push({ pivot, w, front: z > 0 });
    }
    g.traverse((o) => o.isMesh && (o.castShadow = true));
    this.roverBody = new THREE.Group();
    this.roverBody.add(g);
    this.roverMesh = new THREE.Group();
    this.roverMesh.add(this.roverBody);
    this.scene.add(this.roverMesh);
  }

  /** Intro: one glowing signal per district travels out from the plaza and switches it on. */
  buildSignals() {
    const geo = new THREE.SphereGeometry(0.7, 12, 8);
    const m = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
    this.signals = districts.filter((d) => d.id !== 'arrival').map((d, i) => {
      const s = new THREE.Mesh(geo, m);
      s.visible = false;
      this.scene.add(s);
      return { mesh: s, d, delay: 0.25 + i * 0.12 };
    });
  }

  applyPreset() {
    const p = PRESETS[this.quality];
    this.preset = p;
    this.renderer.shadowMap.enabled = p.shadows;
    this.sun.castShadow = p.shadows;
    if (p.shadows) {
      this.sun.shadow.mapSize.set(p.shadowSize, p.shadowSize);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    this.scene.traverse((o) => o.material && (o.material.needsUpdate = true));
    this.resize();
  }

  setQuality(q, auto = false) {
    this.quality = q;
    this.auto = auto;
    this.dprScale = 1;
    this.applyPreset();
  }

  // ------------------------------------------------------------ input
  bindInput() {
    const drive = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft']);
    this.onKeyDown = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [role="dialog"]')) return;
      if (drive.has(e.code)) {
        this.keys.add(e.code);
        e.preventDefault();
        if (this.introT < INTRO_SECONDS) this.skipIntro();
      }
    };
    this.onKeyUp = (e) => this.keys.delete(e.code);
    this.onBlur = () => this.keys.clear();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    // Drag to orbit, wheel/pinch to zoom, click a building to travel there.
    let drag = null;
    this.onPointerDown = (e) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
    };
    this.onPointerMove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      this.camYaw -= dx * 0.006;
      this.camPitch = Math.max(0.08, Math.min(1.25, this.camPitch + dy * 0.004));
      this.lastOrbit = this.elapsed;
    };
    this.onPointerUp = (e) => {
      if (drag && drag.moved < 6 && e.pointerType === 'mouse') this.pick(e);
      drag = null;
    };
    this.onWheel = (e) => {
      e.preventDefault();
      this.camDist = Math.max(8, Math.min(42, this.camDist * (1 + Math.sign(e.deltaY) * 0.08)));
    };
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });

    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.onVisibility = () => this.clock.getDelta();
    document.addEventListener('visibilitychange', this.onVisibility);
    this.onContextLost = (e) => {
      e.preventDefault();
      this.opts.onError?.('The graphics context was lost (the GPU may be busy or out of memory).');
    };
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
  }

  setTouch(x, y) {
    this.touch.x = x;
    this.touch.y = y;
    if ((x || y) && this.introT < INTRO_SECONDS) this.skipIntro();
  }

  readInput() {
    if (this.inputLocked || this.paused) return { throttle: 0, steer: 0, brake: true };
    const k = this.keys;
    let throttle = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    let steer = (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) - (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0);
    let brake = k.has('Space');
    // Touch joystick: up = forward, left = left.
    if (this.touch.x || this.touch.y) {
      throttle = -this.touch.y;
      steer = -this.touch.x;
    }
    // Gamepad: left stick steers, triggers drive, A brakes.
    const pad = navigator.getGamepads?.().find((p) => p && p.connected);
    if (pad) {
      const lx = Math.abs(pad.axes[0]) > 0.15 ? pad.axes[0] : 0;
      const rt = pad.buttons[7]?.value ?? 0;
      const lt = pad.buttons[6]?.value ?? 0;
      if (lx || rt || lt) {
        steer = -lx;
        throttle = rt - lt;
      }
      if (pad.buttons[0]?.pressed) brake = true;
      const rx = Math.abs(pad.axes[2] ?? 0) > 0.15 ? pad.axes[2] : 0;
      this.camYaw -= rx * 0.04;
      if (pad.buttons[3]?.pressed && !this.padY) this.opts.onInteract?.();
      this.padY = pad.buttons[3]?.pressed;
    }
    return { throttle, steer, brake };
  }

  pick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    let best = null;
    for (const [id, s] of Object.entries(this.sites)) {
      const hit = ray.intersectObjects([s.group, s.sign], true)[0];
      if (hit && (!best || hit.distance < best.distance)) best = { id, distance: hit.distance };
    }
    if (best && best.id !== 'arrival') this.opts.onSelect?.(best.id);
  }

  // ------------------------------------------------------------ actions
  teleport(id) {
    const p = entryPose(id);
    Object.assign(this.rover, { x: p.x, z: p.z, heading: p.heading, speed: 0, steer: 0 });
    this.camYaw = 0;
    this.skipIntro();
    this.snapCamera();
  }

  skipIntro() {
    this.introT = INTRO_SECONDS;
  }

  snapCamera() {
    this.camPos = null;
  }

  setSound(on) {
    this.audio.setEnabled(on);
  }

  setPaused(p) {
    this.paused = p;
    if (p) this.keys.clear();
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.preset.dpr) * this.dprScale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.getDrawingBufferSize(styleUniforms.uRes.value);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 70 : 55; // portrait phones need a wider view
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------ frame
  tick() {
    if (document.hidden) return;
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.elapsed += dt;
    this.frames++;
    this.measure(dt);

    // Intro power-up
    if (this.introT < INTRO_SECONDS) this.introT += dt;
    const p = this.opts.reducedMotion ? 1 : clamp01(this.introT / INTRO_SECONDS);
    const power = smooth(clamp01((p - 0.15) / 0.75));
    this.powerUp(power, p);

    if (!this.paused) {
      const input = this.introT >= INTRO_SECONDS ? this.readInput() : { throttle: 0, steer: 0, brake: true };
      stepRover(this.rover, input, dt, this.colliders, ISLAND_RADIUS);
      if (this.rover.bumped > 3) this.audio.bump(this.rover.bumped);
      this.audio.update(Math.abs(this.rover.speed));
      // Camera drifts back behind the rover once you drive and stop orbiting.
      if (Math.abs(this.rover.speed) > 2 && this.elapsed - (this.lastOrbit ?? -10) > 1.5) this.camYaw *= 1 - Math.min(1, dt * 1.5);
    }

    this.updateRoverMesh(dt);
    this.updateNear();
    const ctx = { power, near: this.near };
    for (const s of Object.values(this.sites)) s.update(this.elapsed, dt, ctx);
    this.updateCamera(dt, p);
    this.drawMinimap();

    // Sun shadow follows the rover so a small shadow map stays sharp.
    this.sun.position.set(this.rover.x - 60, 70, this.rover.z + 40);
    this.sun.target.position.set(this.rover.x, 0, this.rover.z);
    this.renderer.render(this.scene, this.camera);
  }

  powerUp(power, p) {
    styleUniforms.uPower.value = 0.14 + 0.86 * power;
    this.env.lampMaterial.emissiveIntensity = 0.3 + (1 - power) * 1.2;
    const t = p * INTRO_SECONDS;
    for (const s of this.signals) {
      const k = clamp01((t - s.delay) / 1.4);
      const len = Math.hypot(s.d.x, s.d.z);
      s.mesh.visible = k > 0 && k < 1;
      s.mesh.position.set((s.d.x / len) * len * k, 0.9, (s.d.z / len) * len * k);
      const lit = k >= 1 ? 1 : 0;
      const site = this.sites[s.d.id];
      site.sign.material.opacity += ((lit ? 1 : 0) - site.sign.material.opacity) * 0.08;
      for (const m of site.glow) m.emissiveIntensity = lit * 0.9;
    }
    const plaza = this.sites.arrival;
    for (const m of plaza.glow) m.emissiveIntensity = 0.2 + power * 0.8;
    const name = plaza.api.nameSprite;
    name.material.opacity = clamp01((p - 0.3) * 2.5);
  }

  updateRoverMesh(dt) {
    const r = this.rover;
    this.roverMesh.position.set(r.x, 0, r.z);
    this.roverMesh.rotation.y = r.heading;
    // A little body roll and pitch sells the weight.
    const accel = (r.speed - (this.lastSpeed ?? 0)) / Math.max(dt, 1e-3);
    this.lastSpeed = r.speed;
    this.roverBody.rotation.x += (-accel * 0.006 - this.roverBody.rotation.x) * Math.min(1, dt * 6);
    this.roverBody.rotation.z += (-r.steer * Math.min(1, Math.abs(r.speed) / 12) * 0.08 - this.roverBody.rotation.z) * Math.min(1, dt * 6);
    for (const w of this.wheels) {
      w.w.rotation.x += (r.speed * dt) / 0.55;
      if (w.front) w.pivot.rotation.y = r.steer * 0.45;
    }
    this.beacon.emissiveIntensity = 1 + Math.sin(this.elapsed * 4) * 0.6;
    // The two-stroke shudder every auto-rickshaw has, stronger when moving.
    this.roverBody.position.y = Math.sin(this.elapsed * 31) * (Math.abs(r.speed) > 0.5 ? 0.03 : 0.015);
  }

  updateNear() {
    let near = null;
    let best = Infinity;
    for (const d of districts) {
      const dist = Math.hypot(this.rover.x - d.x, this.rover.z - d.z);
      if (dist < d.radius + 10 && dist < best) {
        best = dist;
        near = d.id;
      }
    }
    if (near !== this.near) {
      this.near = near;
      if (near && !this.visited.has(near)) {
        this.visited.add(near);
        this.audio.chime();
        this.opts.onDiscover?.(near, [...this.visited]);
      }
      this.opts.onNear?.(near);
    }
  }

  updateCamera(dt, p) {
    const r = this.rover;
    const yaw = r.heading + Math.PI + this.camYaw;
    const dist = this.camDist + Math.min(Math.abs(r.speed) * 0.25, 5);
    const target = new THREE.Vector3(r.x + Math.sin(r.heading) * 3, 1.6, r.z + Math.cos(r.heading) * 3);
    const want = new THREE.Vector3(r.x + Math.sin(yaw) * dist * Math.cos(this.camPitch), 1.5 + dist * Math.sin(this.camPitch), r.z + Math.cos(yaw) * dist * Math.cos(this.camPitch));

    if (p < 1 && !this.opts.reducedMotion) {
      // Intro: start high over the island and descend onto the rover.
      const k = smooth(clamp01((p - 0.2) / 0.8));
      const high = new THREE.Vector3(110, 150, 170);
      want.lerpVectors(high, want, k);
      target.lerpVectors(new THREE.Vector3(0, 0, -10), target, k);
      this.camPos = want.clone();
      this.camLook = target.clone();
    }
    if (!this.camPos) {
      this.camPos = want.clone();
      this.camLook = target.clone();
    }
    const k = 1 - Math.exp(-dt * 6);
    this.camPos.lerp(want, k);
    this.camLook.lerp(target, 1 - Math.exp(-dt * 10));
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  /** Adaptive resolution: trade pixels for frame rate, then win them back. */
  measure(dt) {
    this.fps = this.fps * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05;
    this.sinceAdapt = (this.sinceAdapt ?? 0) + dt;
    if (!this.auto || this.introT < INTRO_SECONDS || this.sinceAdapt < 2) return;
    this.sinceAdapt = 0;
    const before = this.dprScale;
    if (this.fps < 42 && this.dprScale > 0.6) this.dprScale = Math.max(0.6, this.dprScale - 0.15);
    else if (this.fps > 57 && this.dprScale < 1) this.dprScale = Math.min(1, this.dprScale + 0.1);
    if (this.dprScale !== before) this.resize();
    if (this.fps < 30 && this.quality !== 'low' && this.dprScale <= 0.6) {
      this.setQuality('low', true);
      this.opts.onQuality?.('low');
    }
  }

  drawMinimap() {
    const c = this.opts.minimap?.current;
    if (!c || this.frames % 3) return;
    const g = c.getContext('2d');
    const S = c.width;
    const k = (S / 2 - 6) / 150;
    const X = (x) => S / 2 + x * k;
    const Z = (z) => S / 2 + z * k;
    g.clearRect(0, 0, S, S);
    g.fillStyle = 'rgba(44,122,130,0.9)';
    g.beginPath();
    g.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = PALETTE.grass;
    g.beginPath();
    g.arc(S / 2, S / 2, 150 * k, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(40,40,46,0.85)';
    g.lineWidth = 6.8 * k;
    g.beginPath();
    g.arc(S / 2, S / 2, RING_ROAD * k, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(181,88,58,0.9)';
    g.lineWidth = 6 * k;
    for (const s of this.env.spokes) {
      g.beginPath();
      g.moveTo(X(s.ux * 12), Z(s.uz * 12));
      g.lineTo(X(s.ux * s.to), Z(s.uz * s.to));
      g.stroke();
    }
    g.font = `700 ${Math.round(S / 17)}px Inter, system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const d of districts) {
      g.fillStyle = d.id === this.near ? PALETTE.accent : 'rgba(20,20,24,0.85)';
      g.beginPath();
      g.arc(X(d.x), Z(d.z), S / 22, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = d.id === this.near ? '#120e1b' : '#f6efe0';
      g.fillText(d.letter, X(d.x), Z(d.z) + 0.5);
    }
    // Rover arrow
    const r = this.rover;
    g.save();
    g.translate(X(r.x), Z(r.z));
    g.rotate(-r.heading + Math.PI);
    g.fillStyle = PALETTE.accent;
    g.strokeStyle = '#120e1b';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, -S / 22);
    g.lineTo(S / 34, S / 34);
    g.lineTo(-S / 34, S / 34);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.audio.dispose();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      const m = o.material;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => {
        x.map?.dispose();
        x.dispose();
      });
    });
    this.renderer.dispose();
    delete window.__world;
  }
}
