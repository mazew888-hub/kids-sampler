// The sound half of the sample. Every key press becomes one "note", and the six ideas change what happens inside it.
// Nothing here is the app's code except the ear guard (ear-guard.js), which every sound passes through last.
const Lab = (a, out) => {
  const FX = { shape: .5, stuff: 0, bounce: false, bloom: false, crowd: false };   // stuff: 0 off, 1 screw, 2 rubber, 3 paper
  const bufs = {}, notes = new Set(), frozen = [];
  const bus = a.createGain(); bus.gain.value = .8; bus.connect(out);
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // hosting can add silence or a tag to the front of a file, so find where the note really starts, then level it
  const addSample = (m, b) => {
    const d = b.getChannelData(0); let pk = 0, s = 0;
    for (const v of d) pk = Math.max(pk, Math.abs(v));
    while (s < d.length && Math.abs(d[s]) < pk * .02) s++;
    s = Math.max(0, s - 60);
    const n = a.createBuffer(1, d.length - s, b.sampleRate), o = n.getChannelData(0), k = .6 / (pk || 1);
    for (let i = 0; i < o.length; i++) o[i] = d[i + s] * k;
    bufs[m] = n;
  };
  const near = m => { let r = null; for (const k in bufs) if (r === null || Math.abs(k - m) < Math.abs(r - m)) r = +k; return r; };

  const noise = a.createBuffer(1, a.sampleRate, a.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // an odd curve that squares the wave off: that is what puts the spikes in a "star" sound
  const spike = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1; spike[i] = Math.tanh(9 * x) * .5 + Math.sin(x * 7) * .16; }

  // ---- idea 1, Shape: one control, four things under it (filter, extra harmonics, their mix, level)
  const tone = f => {
    const input = a.createGain(), lp = a.createBiquadFilter(), clean = a.createGain(), pre = a.createGain(), sh = a.createWaveShaper(), hp = a.createBiquadFilter(), top = a.createBiquadFilter(), sharp = a.createGain(), o = a.createGain();
    lp.type = 'lowpass'; lp.Q.value = .5; hp.type = 'highpass'; hp.frequency.value = f * 1.5; hp.Q.value = .5; top.type = 'lowpass'; top.frequency.value = 5200; sh.curve = spike; pre.gain.value = 2.2;
    input.connect(lp); lp.connect(clean); clean.connect(o); input.connect(pre); pre.connect(sh); sh.connect(hp); hp.connect(top); top.connect(sharp); sharp.connect(o);
    const set = (s, now) => {
      const r = Math.max(0, 1 - s * 2), k = Math.max(0, s * 2 - 1), t = a.currentTime, go = (p, v) => now ? (p.value = v) : p.setTargetAtTime(v, t, .03);
      go(lp.frequency, r > 0 ? Math.exp(Math.log(9000) * (1 - r) + Math.log(f * .9) * r) : 12000);
      go(clean.gain, (1 + r * .9) * (1 - k * .75)); go(sharp.gain, k * .24);
    };
    set(FX.shape, true);
    return { input, o, set };
  };

  const strike = (n, t, vel, few) => {
    const f = hz(n.m), root = near(n.m); if (root === null) return;
    const env = a.createGain(); env.connect(n.tone.input);
    const crowd = FX.crowd ? (few ? 3 : 7) : 1, rub = FX.stuff === 2, len = rub && !FX.bloom ? .5 : 4.6;
    for (let i = 0; i < crowd; i++) {
      const s = a.createBufferSource(), g = a.createGain(), k = crowd > 1 ? i - (crowd - 1) / 2 : 0;
      const open = FX.bloom && !few;
      s.buffer = open ? ice(root) : bufs[root]; s.loop = open;
      s.playbackRate.value = 2 ** ((n.m - root) / 12 + (crowd > 1 ? k * (few ? 20 : 11) + Math.random() * 4 - 2 : 0) / 1200);
      g.gain.value = 1 / Math.sqrt(crowd);
      s.connect(g); g.connect(env); s.start(t + (crowd > 1 && i && !open ? Math.random() * .08 : 0)); s.stop(t + len); n.srcs.push(s);
    }
    const e = env.gain;
    if (FX.bloom && !few) {   // idea 4: no strike, the note opens up. It swells up from the held, frozen part of the string, then fades.
      e.setValueAtTime(0, t); e.linearRampToValueAtTime(vel * .3, t + .25); e.linearRampToValueAtTime(vel * (rub ? 1.2 : 1.6), t + .9); e.setTargetAtTime(0, t + 1, rub ? .12 : 1.1);
    } else { e.setValueAtTime(rub ? vel * 1.7 : vel, t); if (rub) e.setTargetAtTime(0, t + .03, .075); }
    // idea 2: stuff on the strings
    if (FX.stuff === 1) {   // a screw: the string rings like a metal bar. Bar overtones sit at 2.76, 5.4 and 8.93 times the note.
      [[2.76, .2, .9], [5.4, .11, .5], [8.93, .05, .28]].forEach(([q, v, d]) => {
        if (f * q > 6500) return;
        const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * q * (1 + Math.random() * .006);
        const at = FX.bloom && !few ? .7 : .003;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * vel, t + at); g.gain.setTargetAtTime(0, t + at, d);
        o.connect(g); g.connect(n.tone.input); o.start(t); o.stop(t + 5 * d + at); n.srcs.push(o);
      });
    }
    if (FX.stuff === 3) {   // paper: noise that only gets through while the string is moving, so it buzzes in tune
      const ns = a.createBufferSource(), bp = a.createBiquadFilter(), rm = a.createGain(), dr = a.createGain();
      ns.buffer = noise; ns.loop = true; bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = .6; rm.gain.value = 0; dr.gain.value = 2.6;
      env.connect(dr); dr.connect(rm.gain); ns.connect(bp); bp.connect(rm); rm.connect(n.tone.input); ns.start(t); ns.stop(t + len); n.srcs.push(ns);
    }
  };

  // ---- idea 3, Bounce: the same note lands again and again, each gap 0.76 of the last, like a dropped ball
  const landings = () => { const r = [[0, 1]]; let g = .46, t = 0, v = 1; while (g > .05) { t += g; v *= .8; r.push([t, v]); g *= .76; } return r; };

  const noteOn = m => {
    const f = hz(m), n = { m, tone: tone(f), rel: a.createGain(), srcs: [], t0: a.currentTime + .005, hits: [[0, 1]], held: true, bloom: FX.bloom, bounce: FX.bounce };
    n.tone.o.connect(n.rel); n.rel.connect(bus);
    if (FX.bounce) n.hits = landings();
    n.hits.forEach(([dt, v], i) => strike(n, n.t0 + dt, v * .62, i > 0));
    n.end = n.t0 + (FX.bounce ? n.hits[n.hits.length - 1][0] + 1 : 4.6);
    notes.add(n);
    if (notes.size > 14) kill([...notes][0]);
    return n;
  };
  const kill = n => { const t = a.currentTime; n.rel.gain.cancelScheduledValues(t); n.rel.gain.setTargetAtTime(0, t, .03); n.end = Math.min(n.end, t + .15); };
  const noteOff = n => {
    if (!n || !n.held) return; n.held = false; if (n.bounce) return;       // a dropped ball keeps bouncing
    const t = Math.max(a.currentTime, n.t0 + (n.bloom ? 1.3 : 0));         // a tap still opens all the way
    n.rel.gain.setTargetAtTime(0, t, n.bloom ? .3 : .12); n.end = Math.min(n.end, t + (n.bloom ? 1.5 : .6));
  };
  const tidy = () => { const t = a.currentTime; for (const n of notes) if (t > n.end) { n.srcs.forEach(s => { try { s.stop() } catch (e) {} }); n.rel.disconnect(); notes.delete(n); } };

  // ---- idea 5, Freeze: keep the colour of the sound, throw away its time. Same sizes of every frequency, shuffled timing, and it loops with no seam.
  const fft = (re, im) => {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let l = 2; l <= n; l <<= 1) { const w = -2 * Math.PI / l, h = l >> 1, cs = new Float64Array(h), sn = new Float64Array(h); for (let k = 0; k < h; k++) { cs[k] = Math.cos(w * k); sn[k] = Math.sin(w * k); }
      for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, x = re[q] * cs[k] - im[q] * sn[k], y = re[q] * sn[k] + im[q] * cs[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
  };
  const iceBuf = {};
  const ice = root => {
    if (iceBuf[root]) return iceBuf[root];
    const N = 1 << 16, d = bufs[root].getChannelData(0), re = new Float64Array(N), im = new Float64Array(N), L = 24000, st = Math.floor(.25 * a.sampleRate);
    for (let i = 0; i < L; i++) re[i] = (d[st + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / L));
    fft(re, im);
    for (let k = 1; k < N / 2; k++) { const g = Math.hypot(re[k], im[k]), p = Math.random() * 2 * Math.PI; re[k] = g * Math.cos(p); im[k] = g * Math.sin(p); re[N - k] = re[k]; im[N - k] = -im[k]; }
    re[0] = im[0] = re[N / 2] = im[N / 2] = 0; for (let k = 0; k < N; k++) im[k] = -im[k]; fft(re, im);
    let sq = 0; for (const v of re) sq += v * v; const k = .13 / Math.sqrt(sq / N), b = a.createBuffer(1, N, a.sampleRate), o = b.getChannelData(0);
    for (let i = 0; i < N; i++) o[i] = re[i] * k; return iceBuf[root] = b;
  };
  const thaw = () => { const t = a.currentTime; for (const z of frozen) { z.g.gain.cancelScheduledValues(t); z.g.gain.setTargetAtTime(0, t, .35); z.s.stop(t + 2.5); } frozen.length = 0; };
  const freeze = ms => {
    thaw(); const t = a.currentTime, set = [...new Set(ms)].slice(-5);
    for (const m of set) { const r = near(m), s = a.createBufferSource(), g = a.createGain(), tn = tone(hz(m));
      s.buffer = ice(r); s.loop = true; s.playbackRate.value = 2 ** ((m - r) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.62 / Math.sqrt(set.length), t + .6);
      s.connect(tn.input); tn.o.connect(g); g.connect(bus); s.start(t); frozen.push({ m, s, g, tone: tn, t0: t }); }
    return set;
  };
  const setShape = v => { FX.shape = v; for (const n of notes) n.tone.set(v); for (const z of frozen) z.tone.set(v); };
  return { FX, bufs, ice, addSample, noteOn, noteOff, kill, tidy, freeze, thaw, setShape, notes, frozen, landings };
};
