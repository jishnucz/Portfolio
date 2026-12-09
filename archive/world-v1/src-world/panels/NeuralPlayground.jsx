import { useEffect, useRef, useState } from 'react';
import { createNet, forward, makeDataset, trainEpoch } from '../demos/mlp.js';

/** Train a real 2→H→1 network in the browser and watch the boundary form. */
export default function NeuralPlayground() {
  const [kind, setKind] = useState('circle');
  const [hidden, setHidden] = useState(5);
  const [lr, setLr] = useState(0.1);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ epoch: 0, loss: null, accuracy: null });
  const canvas = useRef(null);
  const state = useRef(null);

  const reset = () => {
    state.current = { data: makeDataset(kind), net: createNet(hidden, Date.now() % 1000), epoch: 0 };
    setStats({ epoch: 0, loss: null, accuracy: null });
    draw();
  };

  useEffect(reset, [kind, hidden]);

  useEffect(() => {
    if (!running) return;
    let id;
    const loop = () => {
      const s = state.current;
      let res;
      for (let i = 0; i < 4; i++) res = trainEpoch(s.net, s.data, lr);
      s.epoch += 4;
      setStats({ epoch: s.epoch, ...res });
      draw();
      if (s.epoch >= 600) setRunning(false);
      else id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [running, lr]);

  function draw() {
    const c = canvas.current;
    if (!c || !state.current) return;
    const g = c.getContext('2d');
    const N = 48;
    const cell = c.width / N;
    const { net, data } = state.current;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = forward(net, (i / N) * 2 - 1, 1 - (j / N) * 2).out;
      g.fillStyle = `rgba(${Math.round(229 * p + 60 * (1 - p))},${Math.round(169 * p + 110 * (1 - p))},${Math.round(60 * p + 140 * (1 - p))},0.75)`;
      g.fillRect(i * cell, j * cell, cell + 1, cell + 1);
    }
    for (const p of data) {
      g.beginPath();
      g.arc(((p.x + 1) / 2) * c.width, ((1 - p.y) / 2) * c.height, 3.2, 0, Math.PI * 2);
      g.fillStyle = p.label ? '#fff4dc' : '#14202b';
      g.strokeStyle = p.label ? '#9a6414' : '#9fc6d6';
      g.fill();
      g.stroke();
    }
  }

  const sel = 'min-h-10 rounded-lg border border-hair-strong bg-ink/60 px-2 text-sm text-fg';
  return (
    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
      <canvas ref={canvas} width={240} height={240} className="aspect-square w-full rounded-lg border border-hair" role="img" aria-label={`Decision boundary of the network on the ${kind} dataset after ${stats.epoch} epochs`} />
      <div className="space-y-3 text-sm">
        <label className="flex items-center justify-between gap-3">
          Dataset
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel}>
            <option value="circle">Circle</option>
            <option value="xor">XOR</option>
            <option value="spiral">Spiral (hard)</option>
          </select>
        </label>
        <label className="block">
          Hidden neurons: <b>{hidden}</b>
          <input type="range" min="1" max="12" value={hidden} onChange={(e) => setHidden(+e.target.value)} className="mt-1 w-full accent-[var(--color-accent)]" />
        </label>
        <label className="block">
          Learning rate: <b>{lr}</b>
          <input type="range" min="0.01" max="0.5" step="0.01" value={lr} onChange={(e) => setLr(+e.target.value)} className="mt-1 w-full accent-[var(--color-accent)]" />
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => setRunning((r) => !r)} className="min-h-10 flex-1 rounded-lg bg-accent px-3 font-medium text-ink">{running ? 'Pause' : 'Train'}</button>
          <button type="button" onClick={() => { setRunning(false); reset(); }} className="min-h-10 rounded-lg border border-hair-strong px-3 text-fg-muted">Reset</button>
        </div>
        <p className="font-mono text-xs text-fg-muted" aria-live="polite">
          epoch {stats.epoch} · loss {stats.loss?.toFixed(3) ?? '—'} · accuracy {stats.accuracy != null ? `${Math.round(stats.accuracy * 100)}%` : '—'}
        </p>
        <p className="text-xs leading-relaxed text-fg-dim">Real backpropagation (tanh hidden layer, sigmoid output, cross-entropy, SGD) running in your browser. Try 1 neuron on XOR — it can’t separate it; 4+ can.</p>
      </div>
    </div>
  );
}
