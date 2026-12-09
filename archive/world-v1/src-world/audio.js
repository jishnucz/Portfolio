/**
 * Synthesised sound — no audio files to download or license. Muted by default;
 * the AudioContext is only created after the visitor turns sound on (browsers
 * require a user gesture anyway).
 */
export function createAudio() {
  let ctx = null;
  let engine;
  let engineGain;
  let filter;
  let windGain;
  let master;
  let enabled = false;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);

    // Engine: a sawtooth hum through a low-pass, pitched by speed.
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engine.connect(filter).connect(engineGain).connect(master);
    engine.start();

    // Ambience: filtered noise, like wind over paddy.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 500;
    nf.Q.value = 0.6;
    windGain = ctx.createGain();
    windGain.gain.value = 0.035;
    noise.connect(nf).connect(windGain).connect(master);
    noise.start();
  }

  return {
    get enabled() {
      return enabled;
    },
    setEnabled(on) {
      enabled = on;
      if (on && !ctx) init();
      if (ctx) on ? ctx.resume() : ctx.suspend();
    },
    /** Called every frame with |speed| in m/s. */
    update(speed) {
      if (!enabled || !ctx) return;
      const t = ctx.currentTime;
      engine.frequency.setTargetAtTime(48 + speed * 5.5, t, 0.08);
      filter.frequency.setTargetAtTime(300 + speed * 40, t, 0.1);
      engineGain.gain.setTargetAtTime(0.025 + Math.min(speed / 24, 1) * 0.05, t, 0.1);
    },
    bump(strength) {
      if (!enabled || !ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 90;
      o.type = 'triangle';
      g.gain.setValueAtTime(Math.min(0.35, strength * 0.04), ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      o.connect(g).connect(master);
      o.start();
      o.stop(ctx.currentTime + 0.3);
    },
    chime() {
      if (!enabled || !ctx) return;
      [660, 990].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        const t = ctx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 0.65);
      });
    },
    dispose() {
      ctx?.close();
    },
  };
}
