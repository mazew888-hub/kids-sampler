// Sound for the tuning sample: eight stand-in sounds, cutting a recording into parts, and bending a sound without glitches.

// ---------- stand-ins: mouth noises built from a buzz and three moving formants, so the sample plays without a microphone ----------
const VOWEL = { a: [800, 1250, 2700], o: [520, 880, 2500], u: [330, 850, 2300], i: [310, 2300, 3100], e: [560, 1850, 2650] };
const WORDS = [                                                        // v: vowels over time, f: pitch over time, n: breath noise [level, centre Hz, decay], trill: lip flutter
  { d: .55, v: 'uoau', f: [190, 300, 250, 150] }, { d: .34, v: 'ouu', f: [150, 80, 62], n: [.5, 220, 90] }, { d: .2, v: '', f: [0], n: [.55, 5200, 22] },
  { d: .5, v: 'eaa', f: [330, 330, 326] }, { d: .5, v: 'ieaa', f: [262, 330, 300, 210] }, { d: .16, v: 'aa', f: [240, 180], n: [.9, 1700, 45] },
  { d: .5, v: 'uuu', f: [392, 392, 440] }, { d: .5, v: 'uoo', f: [125, 118, 95], trill: 24 }];
const along = (list, k) => { const p = k * (list.length - 1), i = Math.min(list.length - 2, Math.floor(p)); return list.length < 2 ? list[0] : list[i] + (list[i + 1] - list[i]) * (p - i); };
const makeWord = (w, sr) => {
  const n = Math.floor(w.d * sr), y = new Float32Array(n), z = [[0, 0], [0, 0], [0, 0]]; let ph = 0, n1 = 0, n2 = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, k = i / n; let s = 0;
    if (w.v) { const f = along(w.f, k) * (1 + .008 * Math.sin(t * 34)); ph = (ph + f / sr) % 1; const buzz = (ph < .6 ? Math.sin(Math.PI * ph / .6) ** 2 : 0) - .3 + (Math.random() - .5) * .04;
      for (let b = 0; b < 3; b++) { const fc = along([...w.v].map(c => VOWEL[c][b]), k), r = Math.exp(-Math.PI * (70 + b * 45) / sr), o = buzz * (1 - r) * [5, 3, 1.4][b] + 2 * r * Math.cos(2 * Math.PI * fc / sr) * z[b][0] - r * r * z[b][1]; z[b][1] = z[b][0]; z[b][0] = o; s += o; }
      s *= Math.min(1, t / .025) * Math.min(1, (w.d - t) / .09) * (w.trill ? .35 + .65 * Math.abs(Math.sin(Math.PI * w.trill * t)) : 1); }
    if (w.n) { const [lv, fc, dec] = w.n, r = .9, o = (Math.random() - .5) * .5 + 2 * r * Math.cos(2 * Math.PI * fc / sr) * n1 - r * r * n2; n2 = n1; n1 = o; s += o * lv * Math.exp(-t * dec) * Math.min(1, t / .003); }
    y[i] = s; }
  return level(y); };
const level = y => { let m = 1e-6; for (const v of y) m = Math.max(m, Math.abs(v)); const g = Math.min(12, .7 / m); for (let i = 0; i < y.length; i++) y[i] *= g; return y; };

// ---------- cut a recording where the kid took a breath: up to eight parts ----------
const chop = (x, sr) => {
  const h = Math.floor(sr * .01), e = []; for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let j = 0; j < h; j++) s += x[i + j] ** 2; e.push(Math.sqrt(s / h)); }
  const sorted = [...e].sort((a, b) => a - b), floor = sorted[Math.floor(e.length * .15)] || 0, top = sorted[Math.floor(e.length * .98)] || 0, thr = Math.max(.002, floor * 2.5, top * .1); if (top < .004) return [];
  let parts = [], a = -1, quiet = 0;
  e.forEach((v, i) => { if (v > thr) { if (a < 0) a = i; quiet = 0; } else if (a >= 0 && ++quiet > 7) { parts.push([a, i - quiet + 1]); a = -1; } }); if (a >= 0) parts.push([a, e.length]);
  parts = parts.filter(p => p[1] - p[0] >= 3).flatMap(([p, q]) => { const n = Math.min(4, Math.ceil((q - p) / 150)), s = (q - p) / n; return Array.from({ length: n }, (_, i) => [p + i * s, p + (i + 1) * s]); });
  return parts.slice(0, 8).map(([p, q]) => { const i0 = Math.max(0, Math.floor((p - 1) * h)), y = x.slice(i0, Math.min(x.length, Math.floor((q + 3) * h))), f = Math.min(Math.floor(sr * .005), y.length >> 1); for (let i = 0; i < f; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; } return { y: level(y), at: i0 / x.length, to: (i0 + y.length) / x.length }; }); };

// ---------- bending: short overlapping slices, each lined up with the one before, so pitch and length move on their own ----------
const GN = 2048, GH = GN / 2, HANN = Float32Array.from({ length: GN }, (_, i) => Math.sin(Math.PI * i / GN) ** 2);
const flipped = x => { const y = Float32Array.from(x); return y.reverse(); };
class Slices {                                                         // bend() gives { semi, len, back, wob } and may change between slices
  constructor(x, xr, sr, bend) { Object.assign(this, { x, xr, sr, bend, p: 0, prev: null, k: 0, back: bend().back }); }
  get at() { const q = Math.min(1, this.p / this.x.length); return this.back ? 1 - q : q; }
  next() { const b = this.bend(), n = this.x.length; if (b.back !== this.back) { this.back = b.back; this.p = Math.max(0, n - this.p); this.prev = null; }
    if (this.p >= n) return null;
    const x = this.back ? this.xr : this.x, r = 2 ** ((b.semi + 1.8 * b.wob * Math.sin(2 * Math.PI * 5.5 * this.k * GH / this.sr)) / 12), out = new Float32Array(GN); let s = Math.round(this.p);
    if (this.prev !== null) { const nat = Math.round(this.prev), span = Math.floor(GH * r); let best = -1e9, bs = s; for (let d = -360; d <= 360; d += 6) { const q = s + d; if (q < 0) continue; let c = 0; for (let i = 0; i < span; i += 8) c += (x[q + i] || 0) * (x[nat + i] || 0); if (c > best) { best = c; bs = q; } } s = bs; }
    for (let i = 0; i < GN; i++) { const f = s + i * r, j = Math.floor(f), g = this.k || i > GH ? HANN[i] : 1; out[i] = ((x[j] || 0) + ((x[j + 1] || 0) - (x[j] || 0)) * (f - j)) * g; }
    this.prev = s + GH * r; this.p += GH / b.len; this.k++; return out; } }
const bake = (x, xr, sr, b) => { if (b.semi === 0 && b.len === 1 && !b.back && !b.wob) return x; const g = new Slices(x, xr, sr, () => b), y = new Float32Array(Math.ceil(x.length * b.len) + 2 * GN); let o = 0; for (let s; (s = g.next()); o += GH) for (let i = 0; i < GN && o + i < y.length; i++) y[o + i] += s[i]; return y.subarray(0, Math.min(y.length, o + GH)); };
