/**
 * Cost–loss decision rule used for CropCast's go/wait calls (simplified for the
 * demo). Waiting costs C (a lost day); spraying and then getting rain loses L
 * (the spray washes off). Expected loss of spraying is p·L, of waiting is C,
 * so spray only when p < C/L.
 */
export function decide(pRain, costLossRatio) {
  return pRain < costLossRatio ? 'go' : 'wait';
}

/** Expected cost per day (in units of L) for a policy over a set of days. */
export function expectedCost(days, ratio, prob = (d) => d.calibrated) {
  return days.reduce((s, d) => s + (decide(prob(d), ratio) === 'go' ? prob(d) : ratio), 0) / days.length;
}

/**
 * Illustrative 6-day forecast — SYNTHETIC, not CropCast output. `raw` is the
 * share of three weather models that predict rain (0, ⅓, ⅔, 1); `calibrated`
 * is what a post-processed probability for the same days might look like.
 */
export const sampleWeek = [
  { day: 'Mon', raw: 1, calibrated: 0.82 },
  { day: 'Tue', raw: 2 / 3, calibrated: 0.47 },
  { day: 'Wed', raw: 1 / 3, calibrated: 0.28 },
  { day: 'Thu', raw: 0, calibrated: 0.09 },
  { day: 'Fri', raw: 1 / 3, calibrated: 0.18 },
  { day: 'Sat', raw: 2 / 3, calibrated: 0.61 },
];
