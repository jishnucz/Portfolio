import { useState } from 'react';

const inputs = ['PNR files', 'Inflation escalation sheets', 'MCE adder sheets', 'Control sheets'];
const outputs = ['CY & PY income statements', 'Summary financials', 'Scenario variance (CA) sheet'];

/**
 * The shape of the Deal Evaluation Tool rebuild, with no company data: input
 * kinds and the 10–30 → 1–5 minute ranges are from the résumé; nothing else.
 */
export default function DetWorkflow() {
  const [n, setN] = useState(4);
  const [step, setStep] = useState(-1);
  const run = () => {
    setStep(0);
    [1, 2, 3].forEach((s) => setTimeout(() => setStep(s), s * 550));
  };
  const box = (on) => `rounded-lg border px-3 py-2 text-xs transition-colors ${on ? 'border-accent/60 bg-accent/10 text-fg' : 'border-hair bg-ink/50 text-fg-muted'}`;
  return (
    <div className="space-y-4 text-sm">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <ul className="space-y-1.5">{inputs.map((x) => <li key={x} className={box(step >= 0)}>{x}</li>)}</ul>
        <div className={`${box(step >= 1)} text-center font-mono`}>Python computation engine<br /><span className="text-fg-dim">(replaces Excel-embedded formulas)</span></div>
        <ul className="space-y-1.5">{outputs.map((x) => <li key={x} className={box(step >= 2)}>{x}</li>)}</ul>
      </div>
      <button type="button" onClick={run} className="min-h-10 rounded-lg bg-accent px-4 font-medium text-ink">Run a scenario</button>
      {step >= 3 && <p className="text-xs text-fg-muted" aria-live="polite">Scenario compared against reference files — variances flagged for review.</p>}

      <label className="block pt-2">
        Scenarios to evaluate: <b>{n}</b>
        <input type="range" min="1" max="10" value={n} onChange={(e) => setN(+e.target.value)} className="mt-1 w-full accent-[var(--color-accent)]" />
      </label>
      <div className="space-y-2 font-mono text-xs">
        <Bar label="Before (Excel)" lo={10 * n} hi={30 * n} max={300} tone="#6b7a8a" />
        <Bar label="After (Python engine)" lo={1 * n} hi={5 * n} max={300} tone="var(--color-accent)" />
      </div>
      <p className="text-xs leading-relaxed text-fg-dim">Ranges per scenario from the résumé (10–30 min → 1–5 min). Illustration only — no GE Aerospace data, screens or logic are shown.</p>
    </div>
  );
}

function Bar({ label, lo, hi, max, tone }) {
  return (
    <div>
      <div className="flex justify-between text-fg-muted"><span>{label}</span><span>{lo}–{hi} min</span></div>
      <div className="relative mt-1 h-3 rounded-full bg-ink/60">
        <div className="absolute inset-y-0 left-0 rounded-full opacity-40" style={{ width: `${(hi / max) * 100}%`, background: tone }} />
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(lo / max) * 100}%`, background: tone }} />
      </div>
    </div>
  );
}
