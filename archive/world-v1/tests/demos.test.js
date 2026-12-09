import { describe, expect, it } from 'vitest';
import { createNet, makeDataset, trainEpoch, forward } from '../../src/world/demos/mlp.js';
import { check, samples } from '../../src/world/demos/trueglyphLite.js';
import { decide, expectedCost, sampleWeek } from '../../src/world/demos/decision.js';

describe('neural network playground', () => {
  it.each(['circle', 'xor'])('learns %s (loss falls, accuracy > 90%%)', (kind) => {
    const data = makeDataset(kind);
    const net = createNet(6);
    const first = trainEpoch(net, data, 0.1);
    let last;
    for (let i = 0; i < 300; i++) last = trainEpoch(net, data, 0.1);
    expect(last.loss).toBeLessThan(first.loss);
    expect(last.accuracy).toBeGreaterThan(0.9);
  });
  it('outputs probabilities', () => {
    const { out } = forward(createNet(3), 0.2, -0.4);
    expect(out).toBeGreaterThan(0);
    expect(out).toBeLessThan(1);
  });
});

describe('TrueGlyph lite', () => {
  const byId = Object.fromEntries(samples.map((s) => [s.id, s.text]));
  it('maps Urdu presentation forms back to letters', () => {
    const r = check(byId.urdu);
    expect(r.text).toBe('تمہید چونکہ ہر انسان کی ذاتی عزت اور حرمت');
    expect(r.trust).toBe('high');
  });
  it('repairs vertical Japanese and Kangxi radicals', () => {
    expect(check(byId.japanese).text).toBe('〈前文〉人類社会のすべて');
  });
  it('never hides lost glyphs', () => {
    const r = check(byId.hindi);
    expect(r.trust).toBe('low');
    expect(r.issues[0].code).toBe('lost_glyphs');
  });
  it('fixes ligatures, soft hyphens and letter spacing', () => {
    expect(check(byId.english).text).toBe('The final flow of the SUMMARY section was clean.');
  });
  it('leaves clean text alone', () => {
    const r = check('A perfectly ordinary sentence.');
    expect(r.issues).toHaveLength(0);
    expect(r.text).toBe('A perfectly ordinary sentence.');
  });
});

describe('cost–loss decisions', () => {
  it('sprays only when rain is less likely than C/L', () => {
    expect(decide(0.1, 0.3)).toBe('go');
    expect(decide(0.5, 0.3)).toBe('wait');
  });
  it('calibrated probabilities cost no more than raw model votes on the sample week', () => {
    for (const ratio of [0.2, 0.4, 0.6]) {
      const cal = expectedCost(sampleWeek, ratio, (d) => d.calibrated);
      const rawPolicyCost = sampleWeek.reduce((s, d) => s + (decide(d.raw, ratio) === 'go' ? d.calibrated : ratio), 0) / sampleWeek.length;
      expect(cal).toBeLessThanOrEqual(rawPolicyCost + 1e-9);
    }
  });
});
