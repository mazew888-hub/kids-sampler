// The buddies' voices, the cutter and the bender are the tuning sample's own code (tune-buddy/app/sound.js).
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

// ---------- a buddy's own sound, made to play a tune and keep a beat ----------
// how high is the sound, moment by moment? 0 where it is only noise or breath
const contour = (x, sr) => { const d = Math.max(1, Math.round(sr / 11025)), r = sr / d, n = Math.floor(x.length / d), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < d; j++) s += x[i * d + j]; y[i] = s / d; }
  const W = Math.floor(r * .03), lo = Math.floor(r / 1000), hi = Math.floor(r / 65), out = []; let top = 0; for (const v of y) top = Math.max(top, Math.abs(v));
  for (let o = 0; o + W + 2 <= n; o += Math.floor(r * .01)) { let e0 = 0; for (let i = 0; i < W; i++) e0 += y[o + i] ** 2; if (Math.sqrt(e0 / W) < top * .05) { out.push(0); continue; }
    const c = []; let m = 0; for (let l = lo; l <= hi && o + W + l < n; l++) { let a = 0, b = 0; for (let i = 0; i < W; i++) { a += y[o + i] * y[o + i + l]; b += y[o + i + l] ** 2; } const v = a / Math.sqrt(e0 * b + 1e-12); c.push(v); m = Math.max(m, v); }
    let f = 0; if (m > .82) for (let i = 1; i < c.length - 1; i++) if (c[i] > m * .93 && c[i] >= c[i - 1] && c[i] >= c[i + 1]) { const p = (c[i - 1] - c[i + 1]) / (2 * (c[i - 1] - 2 * c[i] + c[i + 1]) || 1); f = r / (lo + i + p); break; } out.push(f); }
  const v = out.filter(Boolean).sort((a, b) => a - b), mid = v[v.length >> 1] || 0; return { f: out.map(q => q && Math.abs(12 * Math.log2(q / mid)) < 14 ? q : 0), mid, part: v.length / Math.max(1, out.length), loud: out.length }; };
const midi = f => 69 + 12 * Math.log2(f / 440), PENTA = [0, 2, 4, 7, 9], scale = m => { for (let q = Math.round(m), d = 0; d < 7; d++) for (const s of [q + d, q - d]) if (PENTA.includes(((s % 12) + 12) % 12)) return s; };
// five notes around where the voice already sits, so a buddy still sounds like itself. A sound with no note in it gets five sizes of itself: that one is a drum
const voice = (y, sr, shift = 0) => { const max = Math.floor(sr * .85); if (y.length > max) { y = y.slice(0, max); for (let i = 0; i < sr * .06; i++) y[max - 1 - i] *= i / (sr * .06); }
  let pk = 0, a = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); while (a < y.length && Math.abs(y[a]) < pk * .08) a++; y = y.slice(Math.max(0, a - Math.floor(sr * .003)));
  const c = contour(y, sr), glide = (v => v.length ? 12 * Math.log2(v[Math.floor(v.length * .95)] / v[Math.floor(v.length * .05)]) : 0)(c.f.filter(Boolean).sort((a, b) => a - b)), sings = c.mid > 0 && c.part > .35 && glide < 14, rows = []; let notes = null;
  if (sings) { const line = []; let last = c.f.find(Boolean); for (const f of c.f) line.push(last = f || last); const mid = scale(midi(c.mid) + shift), all = []; for (let m = mid - 14; m <= mid + 14; m++) if (PENTA.includes(((m % 12) + 12) % 12)) all.push(m); const i = all.indexOf(mid); notes = all.slice(i - 2, i + 3);
    for (const m of notes) { const st = { semi: 0, len: 1, back: false, wob: 0 }; let g; g = new Slices(y, y, sr, () => { if (g) { const k = Math.min(line.length - 1, Math.floor((g.p + GH / 2) / sr / .01)); st.semi = m - midi(line[Math.max(0, k)]); } return st; }); const z = new Float32Array(y.length + 2 * GN); let o = 0; for (let s; (s = g.next()); o += GH) for (let i = 0; i < GN && o + i < z.length; i++) z[o + i] += s[i]; rows.push(z.subarray(0, Math.min(z.length, o + GH))); } }
  else for (const m of [-7, -3.5, 0, 3.5, 7]) { const r = 2 ** ((m + shift * .6) / 12), z = new Float32Array(Math.floor(y.length / r)); for (let i = 0; i < z.length; i++) { const f = i * r, j = Math.floor(f); z[i] = y[j] + ((y[j + 1] || 0) - y[j]) * (f - j); } rows.push(z); }
  // even out the loudness, and find where the ear hears the hit, so it can land on the beat
  for (const z of rows) { const h = Math.floor(sr * .01); let best = 0, p = 0; const e = []; for (let i = 0; i + h < z.length; i += h) { let s = 0; for (let j = 0; j < h; j++) s += z[i + j] ** 2; e.push(Math.sqrt(s / h)); best = Math.max(best, e[e.length - 1]); } for (const v of z) p = Math.max(p, Math.abs(v)); const g = Math.min(.22 / (best || 1), .75 / (p || 1)); for (let i = 0; i < z.length; i++) z[i] *= g; z.hit = Math.max(0, Math.min(.09, e.findIndex(v => v > best * .5) * .01)); }
  return { rows, sings, notes, own: c.mid, part: c.part }; };
