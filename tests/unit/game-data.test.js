import { describe, expect, it } from 'vitest';
import social from '../../game/sources/data/social.js';
import { careerLines, careerStart, careerEnd } from '../../game/sources/data/career.js';
import { projectEntries, labEntries } from '../../game/sources/data/portfolio.js';
import { projects } from '../../src/data/content.js';

describe('3D world data (game/sources/data)', () => {
  it('has one slot per social pedestal (8), links all from the real profile', () => {
    expect(social).toHaveLength(8);
    const links = social.filter(Boolean); // null = empty pedestal
    expect(links).toHaveLength(7);
    for (const link of links) expect(link.url).toMatch(/^(https:\/\/|mailto:|\/)/);
    expect(links.map((l) => l.url).join(' ')).not.toMatch(/bruno|simon|cometcode/i);
  });

  it('keeps Comet Code out of the world and board signs short enough to read', () => {
    expect(JSON.stringify(labEntries)).not.toMatch(/comet/i);
    for (const p of projectEntries)
      for (const value of Object.values(p.attributes).filter(Boolean)) expect(value.length).toBeLessThanOrEqual(22);
  });

  it('career lines fit the timeline and never overlap within a lane', () => {
    for (const line of careerLines) {
      expect(line.start).toBeGreaterThanOrEqual(careerStart);
      expect(line.start + line.size).toBeLessThanOrEqual(careerEnd + 1);
      expect(line.title.length).toBeLessThanOrEqual(20); // fits the career label at full size
    }
    for (const a of careerLines)
      for (const b of careerLines)
        if (a !== b && a.lane === b.lane) expect(a.start + a.size <= b.start || b.start + b.size <= a.start).toBe(true);
  });

  it('every project and lab entry links to a real case study or source', () => {
    const ids = new Set(projects.map((p) => p.id));
    for (const p of projectEntries) expect(ids.has(p.id)).toBe(true);
    expect(projectEntries.length + labEntries.length).toBeGreaterThan(0);
  });
});
