// Bending a sound: pitch and length on their own, backwards, wobbly. Shared by the app (which plays the tuned sounds everywhere) and the tuning page (toys/bend.js).
window.BEND = (() => {
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
// what a buddy's shape means for the sound: taller = higher, wider = longer
const bendOf = s => ({ semi: s.h > 1 ? Math.min(12, (s.h - 1) / .75 * 12) : Math.max(-12, (s.h - 1) / .5 * 12), len: clamp(s.w, .4, 2.2), back: s.back, wob: s.wob });
const plain = s => !s || (s.h === 1 && s.w === 1 && !s.back && !s.wob);
return { Slices, flipped, bake, bendOf, plain, GH };
})();
