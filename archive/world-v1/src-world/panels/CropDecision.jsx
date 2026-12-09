import { useState } from 'react';
import { decide, expectedCost, sampleWeek } from '../demos/decision.js';

/** Spray or wait? A cost–loss decision over an illustrative (synthetic) week. */
export default function CropDecision() {
  const [ratio, setRatio] = useState(0.3);
  const [useRaw, setUseRaw] = useState(false);
  const prob = (d) => (useRaw ? d.raw : d.calibrated);
  const W = 300;
  const H = 120;
  const bw = W / sampleWeek.length;
  const cost = (p) => sampleWeek.reduce((s, d) => s + (decide(p(d), ratio) === 'go' ? d.calibrated : ratio), 0) / sampleWeek.length;

  return (
    <div className="space-y-3 text-sm">
      <label className="block">
        Cost of waiting a day ÷ cost of spray washed off (C/L): <b>{ratio.toFixed(2)}</b>
        <input type="range" min="0.05" max="0.9" step="0.01" value={ratio} onChange={(e) => setRatio(+e.target.value)} className="mt-1 w-full accent-[var(--color-accent)]" />
      </label>
      <div role="group" aria-label="Probability source" className="flex gap-1.5">
        {[[false, 'Calibrated probability'], [true, 'Raw model vote (0 · ⅓ · ⅔ · 1)']].map(([v, l]) => (
          <button key={l} type="button" aria-pressed={useRaw === v} onClick={() => setUseRaw(v)} className={`min-h-9 rounded-full border px-3 text-xs ${useRaw === v ? 'border-accent/60 bg-accent/15 text-accent' : 'border-hair-strong text-fg-muted'}`}>{l}</button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H + 34}`} className="w-full" role="img" aria-label={sampleWeek.map((d) => `${d.day}: ${Math.round(prob(d) * 100)}% rain, ${decide(prob(d), ratio)}`).join('; ')}>
        {sampleWeek.map((d, i) => {
          const p = prob(d);
          const go = decide(p, ratio) === 'go';
          return (
            <g key={d.day} transform={`translate(${i * bw + 8} 0)`}>
              <rect y={H - p * H} width={bw - 16} height={Math.max(p * H, 1)} rx="3" fill={go ? '#8cc96b' : '#6b7a8a'} />
              <text x={(bw - 16) / 2} y={H + 13} textAnchor="middle" fontSize="10" fill="var(--color-fg-muted)">{d.day}</text>
              <text x={(bw - 16) / 2} y={H + 27} textAnchor="middle" fontSize="10" fontWeight="700" fill={go ? '#8cc96b' : 'var(--color-fg-dim)'}>{go ? 'SPRAY' : 'WAIT'}</text>
            </g>
          );
        })}
        <line x1="0" x2={W} y1={H - ratio * H} y2={H - ratio * H} stroke="var(--color-accent)" strokeDasharray="4 3" />
        <text x={W - 2} y={H - ratio * H - 4} textAnchor="end" fontSize="9" fill="var(--color-accent)">spray below this line</text>
      </svg>
      <p className="font-mono text-xs text-fg-muted" aria-live="polite">
        expected loss / day: calibrated {expectedCost(sampleWeek, ratio).toFixed(3)} L · raw vote {cost((d) => d.raw).toFixed(3)} L
      </p>
      <p className="text-xs leading-relaxed text-fg-dim">
        Synthetic week for illustration — not CropCast output. The rule (spray only if P(rain) &lt; C/L) is the one CropCast’s go/wait calls are built on; its real evaluation found higher economic value than the official forecast at every C/L from 0.1 to 0.6.
      </p>
    </div>
  );
}
