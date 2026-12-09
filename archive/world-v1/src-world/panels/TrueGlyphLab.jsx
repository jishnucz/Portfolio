import { useMemo, useState } from 'react';
import { check, samples } from '../demos/trueglyphLite.js';

const trustStyle = { high: 'text-emerald-300 border-emerald-400/40', low: 'text-red-300 border-red-400/40' };

export default function TrueGlyphLab() {
  const [text, setText] = useState(samples[0].text);
  const result = useMemo(() => check(text), [text]);
  return (
    <div className="space-y-3">
      <div role="group" aria-label="Sample extractions" className="flex flex-wrap gap-1.5">
        {samples.map((s) => (
          <button key={s.id} type="button" onClick={() => setText(s.text)} className="min-h-9 rounded-full border border-hair-strong px-3 text-xs text-fg-muted hover:border-accent/50 hover:text-fg">
            {s.label}
          </button>
        ))}
      </div>
      <label className="block text-xs text-fg-dim">
        Extracted text (edit or paste your own)
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} dir="auto" className="mt-1 w-full rounded-lg border border-hair-strong bg-ink/60 p-2.5 text-base text-fg" />
      </label>
      <div className="rounded-lg border border-hair bg-ink/50 p-3" aria-live="polite">
        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 font-mono text-xs uppercase ${trustStyle[result.trust]}`}>trust: {result.trust}</span>
          <span className="text-xs text-fg-dim">{result.issues.length ? `${result.issues.length} issue(s)` : 'no issues found'}</span>
        </div>
        <p dir="auto" className="mt-2 text-base text-fg">{result.text}</p>
        {result.issues.length > 0 && (
          <ul className="mt-2 space-y-1 text-xs text-fg-muted">
            {result.issues.map((i) => (
              <li key={i.code}><code className="text-accent">{i.code}</code> — {i.message}</li>
            ))}
          </ul>
        )}
        {Object.keys(result.repairs).length > 0 && (
          <p className="mt-2 font-mono text-[0.6875rem] text-fg-dim">repairs: {Object.entries(result.repairs).map(([k, v]) => `${k}=${v}`).join('  ')}</p>
        )}
      </div>
      <p className="text-xs leading-relaxed text-fg-dim">
        A browser port of 7 of TrueGlyph’s checks using Unicode alone. The real library adds word lists for 64+ languages, an extractor contest and Tesseract OCR — which is how it recovers the Hindi and Thai pages this demo can only flag.
      </p>
    </div>
  );
}
