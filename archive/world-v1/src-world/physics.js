/**
 * Arcade rover physics — pure functions, no three.js, so it is unit-testable.
 *
 * Why not Rapier: the world is flat, the rover is one body, and obstacles are
 * circles and boxes. A kinematic model with push-out collision gives tighter,
 * more predictable handling than a rigid-body sim and costs ~0 KB instead of
 * ~600 KB of WASM. shortcut: no slopes or ramps; switch to Rapier if the world
 * ever needs real terrain or stacking objects.
 */

export const ROVER = {
  radius: 1.7,
  accel: 20,
  reverseAccel: 11,
  brakeDecel: 42,
  maxSpeed: 24,
  maxReverse: -8,
  drag: 0.85, // per second, proportional
  rolling: 2.2, // constant decel when coasting
  steerRate: 1.9, // rad/s at full lock and moderate speed
  steerResponse: 9,
};

export function createRover(pose = { x: 0, z: 16, heading: Math.PI }) {
  return { x: pose.x, z: pose.z, heading: pose.heading, speed: 0, steer: 0, bumped: 0 };
}

/**
 * Advances the rover by dt seconds. `input` = { throttle: -1..1, steer: -1..1, brake: bool }.
 * `colliders` = [{ type:'circle', x, z, r } | { type:'box', x, z, hw, hd }], `bound` = drivable radius.
 * Mutates and returns `rover`. `rover.bumped` holds the impact speed of a collision this step.
 */
export function stepRover(rover, input, dt, colliders = [], bound = Infinity) {
  dt = Math.min(dt, 1 / 20); // a long frame (tab switch) must not tunnel through walls
  const c = ROVER;
  const throttle = clamp(input.throttle ?? 0, -1, 1);

  // Longitudinal
  let a = 0;
  if (input.brake) {
    a = -Math.sign(rover.speed) * c.brakeDecel;
  } else if (throttle > 0) {
    a = rover.speed < -0.2 ? c.brakeDecel : c.accel * throttle;
  } else if (throttle < 0) {
    a = rover.speed > 0.2 ? -c.brakeDecel : c.reverseAccel * throttle;
  } else if (Math.abs(rover.speed) > 0) {
    a = -Math.sign(rover.speed) * c.rolling;
  }
  const before = rover.speed;
  rover.speed += a * dt;
  rover.speed -= rover.speed * c.drag * dt * (Math.abs(throttle) > 0 ? 0.35 : 1);
  // Braking/rolling never flips direction on its own.
  if ((input.brake || throttle === 0) && Math.sign(rover.speed) !== Math.sign(before)) rover.speed = 0;
  rover.speed = clamp(rover.speed, c.maxReverse, c.maxSpeed);
  if (Math.abs(rover.speed) < 0.02 && throttle === 0) rover.speed = 0;

  // Steering: smoothed input, authority fades in at low speed and eases off at top speed.
  rover.steer += (clamp(input.steer ?? 0, -1, 1) - rover.steer) * Math.min(1, dt * c.steerResponse);
  const v = Math.abs(rover.speed);
  const authority = Math.min(1, v / 5) * (1 - 0.4 * Math.min(1, v / c.maxSpeed));
  rover.heading += rover.steer * c.steerRate * authority * Math.sign(rover.speed || 1) * dt;

  // Integrate. Forward is (sin h, cos h) in the xz plane.
  rover.x += Math.sin(rover.heading) * rover.speed * dt;
  rover.z += Math.cos(rover.heading) * rover.speed * dt;

  rover.bumped = 0;
  for (const col of colliders) resolve(rover, col);
  const d = Math.hypot(rover.x, rover.z);
  if (d > bound) {
    rover.x *= bound / d;
    rover.z *= bound / d;
    hit(rover, rover.x / d, rover.z / d);
  }
  return rover;
}

function resolve(rover, col) {
  const r = ROVER.radius;
  if (col.type === 'circle') {
    const dx = rover.x - col.x;
    const dz = rover.z - col.z;
    const min = col.r + r;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min) return;
    const d = Math.sqrt(d2) || 1e-6;
    rover.x = col.x + (dx / d) * min;
    rover.z = col.z + (dz / d) * min;
    hit(rover, -dx / d, -dz / d);
  } else {
    // Axis-aligned box (optionally rotated by col.rot around its centre).
    const cos = Math.cos(col.rot ?? 0);
    const sin = Math.sin(col.rot ?? 0);
    const lx = (rover.x - col.x) * cos - (rover.z - col.z) * sin;
    const lz = (rover.x - col.x) * sin + (rover.z - col.z) * cos;
    const px = clamp(lx, -col.hw, col.hw);
    const pz = clamp(lz, -col.hd, col.hd);
    let nx = lx - px;
    let nz = lz - pz;
    let d = Math.hypot(nx, nz);
    if (d >= r) return;
    if (d < 1e-6) {
      // Centre inside the box: push out along the shallowest axis.
      const ox = col.hw - Math.abs(lx);
      const oz = col.hd - Math.abs(lz);
      if (ox < oz) { nx = Math.sign(lx) || 1; nz = 0; d = -ox; } else { nx = 0; nz = Math.sign(lz) || 1; d = -oz; }
    } else {
      nx /= d;
      nz /= d;
    }
    const push = r - d;
    const lxNew = lx + nx * push;
    const lzNew = lz + nz * push;
    // Back to world space.
    rover.x = col.x + lxNew * cos + lzNew * sin;
    rover.z = col.z - lxNew * sin + lzNew * cos;
    const wnx = nx * cos + nz * sin;
    const wnz = -nx * sin + nz * cos;
    hit(rover, -wnx, -wnz);
  }
}

/** (ix, iz) points from the rover into the obstacle. Kill the speed going into it. */
function hit(rover, ix, iz) {
  const fx = Math.sin(rover.heading);
  const fz = Math.cos(rover.heading);
  const into = (fx * ix + fz * iz) * rover.speed; // velocity component toward the wall
  if (into > 0) {
    rover.bumped = Math.max(rover.bumped, into);
    rover.speed *= 0.25; // scrape along instead of sticking
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
