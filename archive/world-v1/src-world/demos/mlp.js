/**
 * A tiny multilayer perceptron (2 → H → 1, tanh hidden, sigmoid output) trained
 * with plain SGD and binary cross-entropy — real backpropagation, small enough
 * to read in one sitting. Used by the AI Lab's neural-network playground.
 */
import { rng } from '../builders-rng.js';

export function makeDataset(kind, n = 160, seed = 3) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    let x, y, label;
    if (kind === 'xor') {
      x = r() * 2 - 1;
      y = r() * 2 - 1;
      label = x * y > 0 ? 1 : 0;
    } else if (kind === 'spiral') {
      const cls = i % 2;
      const t = (i / n) * 3.2 + 0.25;
      const a = t * 2.4 + cls * Math.PI;
      x = Math.cos(a) * t * 0.3 + (r() - 0.5) * 0.08;
      y = Math.sin(a) * t * 0.3 + (r() - 0.5) * 0.08;
      label = cls;
    } else {
      x = r() * 2 - 1;
      y = r() * 2 - 1;
      label = x * x + y * y < 0.42 ? 1 : 0;
    }
    pts.push({ x, y, label });
  }
  return pts;
}

export function createNet(hidden, seed = 1) {
  const r = rng(seed);
  const g = () => (r() * 2 - 1) * Math.sqrt(1 / 2);
  return {
    hidden,
    w1: Array.from({ length: hidden }, () => [g(), g()]),
    b1: Array(hidden).fill(0),
    w2: Array.from({ length: hidden }, () => (r() * 2 - 1) * Math.sqrt(1 / hidden)),
    b2: 0,
  };
}

export function forward(net, x, y) {
  const h = net.w1.map((w, i) => Math.tanh(w[0] * x + w[1] * y + net.b1[i]));
  const z = h.reduce((s, v, i) => s + v * net.w2[i], net.b2);
  return { h, out: 1 / (1 + Math.exp(-z)) };
}

/** One epoch of SGD. Returns mean loss and accuracy over the data. */
export function trainEpoch(net, data, lr) {
  let loss = 0;
  let correct = 0;
  for (const p of data) {
    const { h, out } = forward(net, p.x, p.y);
    loss += -(p.label * Math.log(out + 1e-9) + (1 - p.label) * Math.log(1 - out + 1e-9));
    if ((out > 0.5 ? 1 : 0) === p.label) correct++;
    const dz = out - p.label; // dL/dz for sigmoid + BCE
    for (let i = 0; i < net.hidden; i++) {
      const dh = dz * net.w2[i] * (1 - h[i] * h[i]);
      net.w2[i] -= lr * dz * h[i];
      net.w1[i][0] -= lr * dh * p.x;
      net.w1[i][1] -= lr * dh * p.y;
      net.b1[i] -= lr * dh;
    }
    net.b2 -= lr * dz;
  }
  return { loss: loss / data.length, accuracy: correct / data.length };
}
