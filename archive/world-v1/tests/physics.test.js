import { describe, expect, it } from 'vitest';
import { createRover, stepRover, ROVER } from '../../src/world/physics.js';
import { districts, entryPose, ISLAND_RADIUS } from '../../src/world/districts.js';

const run = (rover, input, seconds, colliders = [], bound) => {
  for (let t = 0; t < seconds; t += 1 / 60) stepRover(rover, input, 1 / 60, colliders, bound);
  return rover;
};

describe('rover physics', () => {
  it('accelerates forward and caps at max speed', () => {
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1 }, 10);
    expect(r.speed).toBeGreaterThan(ROVER.maxSpeed * 0.8);
    expect(r.speed).toBeLessThanOrEqual(ROVER.maxSpeed);
    expect(r.z).toBeGreaterThan(50); // heading 0 = +z
    expect(Math.abs(r.x)).toBeLessThan(1e-6);
  });

  it('brakes to a stop without reversing', () => {
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1 }, 3);
    run(r, { brake: true }, 2);
    expect(r.speed).toBe(0);
  });

  it('coasts to a stop', () => {
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1 }, 2);
    run(r, {}, 20);
    expect(r.speed).toBe(0);
  });

  it('reverses when holding back from standstill', () => {
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: -1 }, 2);
    expect(r.speed).toBeLessThan(0);
    expect(r.speed).toBeGreaterThanOrEqual(ROVER.maxReverse);
  });

  it('does not turn on the spot, but turns while moving', () => {
    const still = run(createRover({ x: 0, z: 0, heading: 0 }), { steer: 1 }, 1);
    expect(still.heading).toBe(0);
    const moving = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1, steer: 1 }, 1);
    expect(moving.heading).toBeGreaterThan(0.3);
  });

  it('is stopped by a circle collider and never ends inside it', () => {
    const col = [{ type: 'circle', x: 0, z: 20, r: 3 }];
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1 }, 5, col);
    expect(Math.hypot(r.x - 0, r.z - 20)).toBeGreaterThanOrEqual(3 + ROVER.radius - 1e-6);
  });

  it('is stopped by a rotated box and never ends inside it', () => {
    const col = [{ type: 'box', x: 0, z: 25, hw: 10, hd: 2, rot: 0.4 }];
    const r = run(createRover({ x: 0, z: 0, heading: 0 }), { throttle: 1 }, 6, col);
    // Transform into box space and check the rover circle is outside.
    const c = Math.cos(0.4), s = Math.sin(0.4);
    const lx = (r.x) * c - (r.z - 25) * s, lz = (r.x) * s + (r.z - 25) * c;
    const dx = Math.max(Math.abs(lx) - 10, 0), dz = Math.max(Math.abs(lz) - 2, 0);
    expect(Math.hypot(dx, dz)).toBeGreaterThanOrEqual(ROVER.radius - 1e-3);
  });

  it('cannot leave the island', () => {
    const r = run(createRover({ x: 0, z: 0, heading: 0.3 }), { throttle: 1 }, 30, [], ISLAND_RADIUS);
    expect(Math.hypot(r.x, r.z)).toBeLessThanOrEqual(ISLAND_RADIUS + 1e-6);
  });

  it('a huge dt (tab switch) cannot tunnel through a wall', () => {
    const r = createRover({ x: 0, z: 0, heading: 0 });
    r.speed = ROVER.maxSpeed;
    stepRover(r, { throttle: 1 }, 5, [{ type: 'box', x: 0, z: 3, hw: 20, hd: 0.5 }]);
    expect(r.z).toBeLessThan(3);
  });
});

describe('district layout', () => {
  it('entry poses face their district and sit outside it', () => {
    for (const d of districts.filter((d) => d.id !== 'arrival')) {
      const p = entryPose(d.id);
      const dist = Math.hypot(d.x - p.x, d.z - p.z);
      expect(dist).toBeGreaterThan(d.radius);
      const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
      expect((fx * (d.x - p.x) + fz * (d.z - p.z)) / dist).toBeGreaterThan(0.99);
    }
  });
  it('districts do not overlap and stay on the island', () => {
    for (const a of districts) {
      expect(Math.hypot(a.x, a.z) + a.radius).toBeLessThan(ISLAND_RADIUS + 4);
      for (const b of districts) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(a.radius + b.radius - 6);
    }
  });
});
