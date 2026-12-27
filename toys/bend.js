// Tuning: bend a buddy. Opened from the menu, or straight out of Record (tuneFrom, called by crt.js). What you pull is saved with the buddy, so every mode plays it that way. One verb: pull him. Up = higher, down = lower, out = longer, in = shorter, through himself = backwards, a flick = wobbly.
// The recording throws its sounds down Record's rainbow on the beat. A buddy nobody touches sings and rolls on to his shelf; one you grab stays until you leave him alone.
{
const { Slices, flipped, bake, bendOf, plain, GH } = BEND;
const cv = document.getElementById('c'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL = ART.BUD.map(b => b[0]), INK = ART.INK, BT = 60 / 112;                                             // one beat, seconds
const PATS = [[0], [0, 4, 8, 11, 12], [2, 6, 10, 14], [3, 7], [14], [2, 6, 10, 13, 14], [5, 13], [15]];           // where each buddy sings in the loop, 16 half-beats
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
let from = null, camT = 0, landed = false;                                                                         // from: where Record's rainbow is, when we roll in from there
let W, H, k, P, bg, YS, S1, S2, R1, MIC, XL, XR, path = [], len = 0, dStage, dSlot = [], dRow = [], slots = [];
let ctx = null, bus, band, solo, mode = 'start', T0 = 0, buds = [], queue = [], flights = [], cur = -1, leave = 0, held = null, kept = false, touched = false, everPulled = false, done = false, rec = null, note = '', noteT = -9, rings = [], live = null, step = 0, playing = [], hopT = -9, micFace = 'tapme', throwT = 0, seatT = 0;
const now = () => ctx ? ctx.currentTime : performance.now() / 1000, beat = t => (t - T0) / BT, atBeat = b => T0 + b * BT;

// ---------- pictures: the app's own faces, mic and TV, as images ----------
const PIC = {}, pic = (key, inner, box = '-100 -100 200 200', s = 400) => { if (!PIC[key]) { const i = new Image(), [, , w, h] = box.split(' ').map(Number); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s * h / w}" viewBox="${box}">${inner}</svg>`); PIC[key] = i; } return PIC[key].complete && PIC[key].naturalWidth ? PIC[key] : null; };
// an open mouth is one solid shape, no inside and no tongue (Asher, 24 Dec), and big eyes push it down a little so the two never touch
const mouth = m => m === 'tongue' ? `<path d="M-16 29 q16 7 32 0 q-1 20 -16 20 q-15 0 -16 -20z" fill="${INK}"/>` : ART.MO[m].replace(/<path[^>]*fill="#1E1D20"\/>/g, '');
const face = (e, m) => pic(e + '|' + m, ART.EY[e] + (e === 'big' && m === 'laugh' ? `<g transform="translate(0 9)">${mouth(m)}</g>` : mouth(m)));
const micPic = f => pic('mic' + f, `<g fill="#1D1C20" stroke="#F3C48A" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${ART.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>${ART.MIC[f].split('#1E1D20').join('#1D1C20')}`, '-150 -120 300 390', 600);
const tvPic = () => pic('tv', ART.TV, '-18 -20 38 38', 120);
for (const [, e, m] of ART.BUD) face(e, m); for (const [e, m] of [['arcs', 'laugh'], ['spiral', 'wobble'], ['big', 'o'], ['half', 'o'], ['squeeze', 'o'], ['round', 'tiny'], ['big', 'eek']]) face(e, m); for (const f in ART.MIC) micPic(f); tvPic();

// ---------- the world: one rainbow, from the mic on Record down to the shelves on Tuning ----------
const at = d => { d = clamp(d, 0, len - .01); let a = 0, b = path.length - 1; while (b - a > 1) { const m = (a + b) >> 1; path[m].d <= d ? a = m : b = m; } const p = path[a], q = path[b], f = (d - p.d) / (q.d - p.d || 1); return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, nx: p.nx, ny: p.ny }; };
const near = (x, y) => path.reduce((m, p) => (p.x - x) ** 2 + (p.y - y) ** 2 < (m.x - x) ** 2 + (m.y - y) ** 2 ? p : m).d;
const build = () => {
  W = innerWidth; P = Math.min(from && W > 600 ? 1.5 : 2, devicePixelRatio || 1); H = innerHeight; k = Math.min(W / 390, H / 720); cv.width = W * P; cv.height = H * P;
  XL = 32 * k; XR = W - 32 * k; YS = .545 * H; S1 = .71 * H; S2 = .855 * H; R1 = .62 * H; MIC = { x: 84 * k, y: .27 * H, s: .52 * k };
  const R = 32 * k, X0 = MIC.x - 14 * k; path = []; len = 0; let x = X0, y = MIC.y + 90 * k * .52, dx = 0, dy = 1;
  const add = (nx, ny, tx, ty) => { const l = path.length ? Math.hypot(nx - x, ny - y) : 0; len += l; path.push({ x: nx, y: ny, d: len, nx: ty, ny: -tx }); x = nx; y = ny; };
  const line = (tx, ty) => { const n = Math.max(1, Math.ceil(Math.hypot(tx - x, ty - y) / 6)), sx = x, sy = y; for (let i = 1; i <= n; i++) add(sx + (tx - sx) * i / n, sy + (ty - sy) * i / n, dx, dy); };
  const turn = s => { const a0 = Math.atan2(dy, dx), ox = x - Math.sin(a0) * R * s, oy = y + Math.cos(a0) * R * s, b0 = Math.atan2(y - oy, x - ox); for (let i = 1; i <= 14; i++) { const a = b0 + s * Math.PI / 2 * i / 14; add(ox + Math.cos(a) * R, oy + Math.sin(a) * R, -s * Math.sin(a), s * Math.cos(a)); } const a1 = a0 + s * Math.PI / 2; dx = Math.round(Math.cos(a1)); dy = Math.round(Math.sin(a1)); };
  if (from) {                                                                                                        // Record hangs up and to the right: its rainbow runs off its left edge and in at our right edge
    const TY = H + .06 * H, ox = W, oy = TY - from.yR, q = from.pts.filter((p, i) => p[0] > 0 && i % 5 === 0); from.x = ox; from.y = oy;
    if (q.length) { x = q[0][0] + ox; y = q[0][1] + oy; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], z = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1; add(p[0] + ox, p[1] + oy, (z[0] - a[0]) / l, (z[1] - a[1]) / l); }); } else { x = W + 90 * k; y = TY; }
    dx = -1; dy = 0; line(XR + R, TY); turn(-1); }
  else { add(x, y, 0, 1); line(x, R1 - R); turn(-1); line(XR - R, R1); turn(1); }
  line(XR, H + YS - R); turn(1); line(XL + R, H + YS); turn(-1); line(XL, H + S1 - R); turn(-1); line(XR - R, H + S1); turn(1); line(XR, H + S2 - R); turn(1); line(-60, H + S2);
  dStage = near(W / 2, H + YS); slots = Array.from({ length: 8 }, (_, i) => ({ x: W / 2 + (i % 4 - 1.5) * Math.min(66 * k, (W - 110 * k) / 4), y: H + (i < 4 ? S1 : S2) - 16 * k })); dSlot = slots.map(s => near(s.x, s.y + 16 * k));
  bg = document.createElement('canvas'); const over = from ? 80 * k : 0; bg.width = (W + over) * P; bg.height = (from ? 1 : 2) * H * P; const b = bg.getContext('2d'); b.scale(P, P); if (from) b.translate(0, -H); const seen = path.filter(p => p.x < W + 160 * k && (!from || p.y > H)); b.lineJoin = 'round';
  const lane = o => { b.beginPath(); seen.forEach((p, i) => b[i ? 'lineTo' : 'moveTo'](p.x + p.nx * o, p.y + p.ny * o)); };
  for (const glow of [1, 0]) ART.LANES.forEach((c, i) => { lane((1 - i) * 10 * k); b.strokeStyle = c; b.lineWidth = 10 * k + .4; b.shadowColor = c; b.shadowBlur = glow ? 16 * k * P : 0; b.globalAlpha = glow ? .8 : 1; b.stroke(); }); b.globalAlpha = 1; b.shadowBlur = 0;
  if (from) { const q = b.createLinearGradient(W, 0, W + over, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); b.globalCompositeOperation = 'destination-out'; b.fillStyle = q; b.fillRect(W, H, over + 1, H); b.globalCompositeOperation = 'source-over'; }   // melts into Record's own rainbow, so there is no seam
  for (const b of buds) b.spr = null; for (const i of queue) if (buds[i]) buds[i].qd = Math.min(buds[i].qd, dWait()); };

// ---------- one buddy, any shape. The app's box (same rim, fill and glow), rebuilt at the new size so the rim never gets fat or thin ----------
const pinch = hh => clamp((hh / 80 - 1) * 9, 0, 9);
const body = (c, hw, hh, wob = 0) => { wob *= Math.min(1, hw / 80) ** 2; const r = Math.min(44, hw * .62, hh * .62), px = pinch(hh) + wob, py = clamp((hw / 80 - 1) * 7, 0, 9) - wob;
  c.beginPath(); c.moveTo(-hw + r, -hh); c.quadraticCurveTo(0, -hh + 2 * py, hw - r, -hh); c.quadraticCurveTo(hw, -hh, hw, -hh + r); c.quadraticCurveTo(hw - 2 * px, 0, hw, hh - r); c.quadraticCurveTo(hw, hh, hw - r, hh); c.lineTo(-hw + r, hh); c.quadraticCurveTo(-hw, hh, -hw, hh - r); c.quadraticCurveTo(-hw + 2 * px, 0, -hw, -hh + r); c.quadraticCurveTo(-hw, -hh, -hw + r, -hh); c.closePath(); };
const buddy = (c, x, feet, size, col, sh, f, o = {}) => { const s = size / 200, hw = 80 * sh.w, hh = 80 * sh.h; c.save(); c.translate(x, feet); c.rotate(o.rot || 0); c.scale(s, s); c.translate(0, -hh - 6);
  body(c, hw, hh, o.wob); c.fillStyle = '#1E1D20'; c.shadowColor = col; c.shadowBlur = 34 * s * P; c.fill(); c.shadowBlur = 0; c.lineWidth = 13;
  for (const [ox, cc, a] of [[Math.max(.9, size / 30) / s, 'rgb(246,48,15)', .5], [-Math.max(.9, size / 30) / s, 'rgb(59,79,138)', .35]]) { c.save(); c.translate(ox * .7, 0); c.globalAlpha = a; c.strokeStyle = cc; c.stroke(); c.restore(); }
  c.fillStyle = rgba(col, o.lit ? .5 : .32); c.fill(); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 16 * s * P; c.stroke(); c.shadowBlur = 0;
  const im = face(...f); if (im) { const fy = Math.min(sh.h ** .75, (hh - 11) / 60), fx = Math.min(sh.w ** (sh.w > 1 ? .4 : .75), (hw - 13 - pinch(hh)) / 58, fy * 1.06), up = o.up ?? (sh.h > 1.12 ? 1 : 0), lo = Math.min(4, hh - 15 - 56 * fy), dy = !o.act ? -6 : lo + (Math.min(lo, -(hh - 30) + 24 * fy) - lo) * up; c.scale(sh.back ? -1 : 1, 1); c.shadowColor = INK; c.shadowBlur = 5 * s * P; c.drawImage(im, (f[0] === 'cur' ? -121 : -112) * fx, dy - 112 * fy, 224 * fx, 224 * fy); }
  c.restore(); };

// ---------- what a shape means for the sound ----------
const words = s => [s.h > 1.02 ? 'HIGH' : s.h < .98 ? 'LOW' : '', s.w > 1.02 ? 'LONG' : s.w < .98 ? 'SHORT' : ''].filter(Boolean).join(' + ') || (s.back ? '' : s.wob ? '' : 'JUST LIKE YOU MADE IT');
const label = s => [words(s), s.back ? 'BACKWARDS' : '', s.wob ? 'WOBBLY' : ''].filter(Boolean).slice(-2).join(' + ');
const faceOf = (b, t) => { const s = b.s; let f = [ART.BUD[b.look][1], ART.BUD[b.look][2]]; if (b.i === cur && touched) f = s.w < .75 ? ['round', 'o'] : s.back ? ['spiral', 'wobble'] : s.wob ? ['big', 'eek'] : s.h > 1.25 ? ['big', 'o'] : s.h < .8 ? ['half', 'o'] : s.w > 1.3 ? ['squeeze', 'o'] : ['arcs', 'laugh'];
  if (!b.f) { b.f = f; b.fT = t; } if (f.join() !== b.f.join() && t - b.fT > .55) { b.f = f; b.fT = t; b.spr = null; } return b.f; };

// ---------- sound ----------
const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} };
const engine = () => Host.ctx();
const wire = c => { ctx = c; bus = ctx.createGain(); bus.connect(Host.guard().in); band = ctx.createGain(); band.gain.value = .7; band.connect(bus); solo = ctx.createGain(); solo.connect(bus); };
let ticking = 0, spare = null, hush = null;
const audio = () => { if (!ctx) { session('playback'); wire(engine()); ticking = ticking || setInterval(tick, 25); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); };
// iPhones and iPads: the silent switch mutes web sound unless a normal sound is playing too, so loop a silent one (same trick as Bounce)
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const hushOn = () => { if (!IOS) return; if (!hush) { const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); let q = ''; for (const c of b) q += String.fromCharCode(c); hush = new Audio('data:audio/wav;base64,' + btoa(q)); hush.loop = true; }
  if (hush.paused) hush.play().catch(() => {}); };
// they also only switch sound on when a finger lifts, so every finished tap wakes it, and nothing starts until the sound clock really runs
const wake = () => { audio(); if (spare && spare.state !== 'running') spare.resume().catch(() => {}); if (!rec) hushOn(); };
for (const n of ['touchend', 'click']) addEventListener(n, wake, true);
const runs = async (c, ms = 700) => { const end = performance.now() + ms; let from = null; while (performance.now() < end) { if (c.state === 'running') { if (from === null) from = c.currentTime; else if (c.currentTime > from) return true; } else c.resume().catch(() => {}); await new Promise(q => setTimeout(q, 20)); } return false; };
const shot = (x, t, out, vol = 1) => { const b = ctx.createBuffer(1, x.length, ctx.sampleRate), s = ctx.createBufferSource(), a = ctx.createGain(); b.getChannelData(0).set(x); s.buffer = b; a.gain.value = vol; s.connect(a); a.connect(out); s.start(Math.max(t, ctx.currentTime)); return { s, a, stop: at => { a.gain.setTargetAtTime(0, at, .008); s.stop(at + .06); } }; };
const thump = t => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + .09); a.gain.setValueAtTime(.26, t); a.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(a); a.connect(bus); o.start(t); o.stop(t + .22); };
const whoosh = (t, d = .34) => { const n = Math.floor(ctx.sampleRate * d), x = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const q = i / n; lp += (Math.random() * 2 - 1 - lp) * (.03 + .16 * q); x[i] = lp * Math.sin(Math.PI * q ** 1.6) * .5; } shot(x, t, bus); };
const rebake = b => { b.y = bake(b.x, b.xr, ctx.sampleRate, bendOf(b.s)); const n = 26, w = b.x.length / n, e = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = Math.floor(i * w); j < (i + 1) * w; j += 3) m = Math.max(m, Math.abs(b.x[j] || 0)); return m; }); b.env = e; b.spr = null; };
const say = (b, t) => { if (b.v) b.v.stop(t); b.v = shot(b.y, t, solo); b.on = t; b.off = t + b.y.length / ctx.sampleRate; };
const tick = () => { if (mode !== 'tune') return; const t = ctx.currentTime;
  for (; atBeat(step / 2) < t + .12; step++) { const ts = atBeat(step / 2); if (ts < t - .05) continue; if (step % 2 === 0) { thump(ts); if (cur >= 0 && !held && buds[cur].there && step >= buds[cur].from && (buds[cur].off || 0) <= ts + .02) { buds[cur].hop = ts; say(buds[cur], ts); } }
    for (const b of buds) if (b.seated && PATS[b.i].includes(step % 16)) { if (b.v) b.v.stop(ts); b.v = shot(b.y, ts, band, .8); b.hop = ts; } }
  if (live) { if (live.t < t) live.t = t + .01; while (live.t < t + .09) { const s = live.g.next(); if (s) { shot(s, live.t, solo); live.t += GH / ctx.sampleRate; } else { live.t = Math.max(live.t + .05, atBeat(Math.ceil(beat(live.t + .05)))); live.g = new Slices(live.b.x, live.b.xr, ctx.sampleRate, () => bendOf(live.b.s)); } } }
  band.gain.setTargetAtTime(held ? .22 : cur >= 0 ? .42 : .75, t, .06); };

// ---------- the flow ----------
const load = (list, t) => { buds = list.map((o, i) => ({ i, c: o.c ?? i, look: o.look ?? i, x: o.y, xr: flipped(o.y), at: o.at, to: o.to, s: o.s ? { ...o.s } : { w: 1, h: 1, back: false, wob: 0 }, d: { w: o.s ? o.s.w : 1, h: o.s ? o.s.h : 1, vw: 0, vh: 0 }, twin: !!o.twin, there: false, seated: false, hop: -9, px: 0, py: 0, shift: 0 })); buds.forEach(rebake);
  const x0 = MIC.x + 40 * k, x1 = XR - 40 * k; dRow = buds.map(b => from ? (from.at[b.i] ? near(from.at[b.i][0] + from.x, from.at[b.i][1] + from.y) : 0) : near(x0 + (x1 - x0) * (b.at + b.to) / 2, R1));
  buds.forEach(b => b.qd = dRow[b.i]); queue = buds.map(b => b.i); flights = []; cur = -1; touched = kept = done = false; live = null; step = 0; T0 = throwT = t; mode = 'tune'; hopT = t; micFace = 'yay'; whoosh(t); launch(t + .03, atBeat(1)); };
const launch = (t0, t1) => { const i = queue.shift(); if (i === undefined) return; flights.push({ i, d0: buds[i].qd, d1: dStage, t0, t1, in: true, first: i === 0 }); };
const arrive = (f, t) => { const b = buds[f.i]; flights = flights.filter(q => q !== f); if (f.in) { if (cur >= 0) seat(t); cur = f.i; touched = kept = false; b.there = true; b.from = Math.round(beat(t) * 2); b.land = t; leave = f.recall ? Infinity : atBeat(Math.round(beat(t)) + 2); if (b.off === undefined || b.off < t) say(b, t); ripple(W / 2, H + YS, b.c, 1); }
  else { b.seated = true; b.land = t; seatT = t; b.spr = null; ripple(slots[f.i].x, slots[f.i].y, b.c, .5); if (!queue.length && cur < 0 && !flights.length && !done) { done = true; } } };
const seat = t => { if (cur < 0) return; const b = buds[cur]; live = null; b.there = false; b.f = null; flights.push({ i: cur, d0: dStage, d1: dSlot[cur], t0: t, t1: t + .36 }); cur = -1; touched = false; };
const requeue = f => { buds[f.i].qd = f.d0; queue.unshift(f.i); }, dWait = () => near(XR, H + YS - 74 * k);
const recall = i => { const t = now(), b = buds[i], s = slots[i]; if (cur === i) return; seat(t); b.seated = false; flights = flights.filter(f => { if (f.in) requeue(f); return !f.in; }); arrive({ i, in: true, recall: !queue.length }, t); b.px = s.x - W / 2; b.py = s.y - (H + YS - 50 * k); };
const ripple = (x, y, c, a) => { const t = now(); rings.push({ x, y, c, a, t }); for (const b of buds) if (b.seated) { const d = Math.hypot(slots[b.i].x - x, slots[b.i].y - y), q = a * Math.max(0, 1 - d / (520 * k)); if (q > .15 && t - b.hop > .3) { b.hop = t + d / (1600 * k); b.hopA = q; } } };
const update = t => { if (mode !== 'tune') return;
  for (const f of [...flights]) if (t >= f.t1) arrive(f, t);
  const dt0 = Math.min(.05, t - (update.t || t)), dq = dWait(); update.t = t; queue.forEach((i, j) => { const b = buds[i]; if (t > throwT + j * .012) b.qd += (dq - j * 37 * k - b.qd) * (1 - Math.exp(-dt0 * 10)); });
  const inbound = flights.some(f => f.in);
  if (cur < 0 && !inbound && queue.length) launch(t, Math.max(t + .2, atBeat(Math.ceil(beat(t) + .35))));
  if (cur >= 0 && !held && t >= leave - BT * .45 && queue.length && !inbound) launch(t, leave);
  if (cur >= 0 && !held && t >= leave) seat(leave > t - .1 ? leave : t);
  for (const b of buds) { const s = b.s, d = b.d, dt = Math.min(.05, t - (b.t || t)); b.t = t; const pull = held && held.b === b;
    for (const q of ['w', 'h']) { const to = s[q] * (s.wob && !pull ? 1 + s.wob * .1 * Math.sin(t * 34 + (q === 'w' ? 0 : Math.PI)) : 1); if (pull && held.moved) { d[q] = to; d['v' + q] = 0; } else { d['v' + q] += ((to - d[q]) * 620 - d['v' + q] * 17) * dt; d[q] = clamp(d[q] + d['v' + q] * dt, .3, 2.5); } }
    const z = Math.exp(-dt * 16); b.px *= z; b.py *= z; if (!pull) { const to = Math.min(0, roomR(b.s.w)); b.shift = to + (b.shift - to) * z; } } };

// the kid's own buddies, as they made them, each with the shape it was left in
const resample = (y, a, b) => a === b ? Float32Array.from(y) : Float32Array.from({ length: Math.floor(y.length * b / a) }, (_, i) => { const p = i * a / b, j = Math.floor(p); return y[j] + ((y[j + 1] || 0) - y[j]) * (p - j); });
const APP = parent !== self && parent.rawSound ? parent : null;
const mine = sr => { try { return parent.eval('S').pads.slice(0, 8).map((p, i) => { const r = parent.rawSound(p); return { y: resample(r.y, r.rate, sr), c: parent.colOf(i), look: parent.faceOf(i) % 8, s: p.tune, twin: p.twin }; }); } catch (e) { return []; } };
const throwIn = () => { const sr = ctx.sampleRate, m = APP ? mine(sr) : [], list = m.length ? m : WORDS.map(w => ({ y: makeWord(w, sr) })), n = list.length; load(list.map((o, i) => ({ ...o, at: i / n + .012, to: (i + 1) / n - .012 })), now() + .01); };
// straight out of Record: the camera whips down the same rainbow, and Record is pushed off the screen by the same amount in the same frame
window.tuneFrom = f => { from = f; build(); audio(); hushOn(); throwIn(); camT = performance.now(); document.documentElement.classList.add('over'); requestAnimationFrame(frame); };
const land = () => { landed = true; document.documentElement.classList.remove('over'); from.done(); from.pts = []; from.at = []; };
// OPEN PICK for Asher: does pulling change the buddy, or make a new one and keep both? One switch, both built
const keepBoth = () => { try { return localStorage.getItem('ep_tune_keep') === '1'; } catch (e) { return false; } };
const keepShape = (b, t) => { if (!APP) return b; if (!keepBoth() || b.twin) { APP.tuneSound(b.i, b.s); return b; }
  if (plain(b.s)) return b; const r = APP.tuneTwin(b.i, b.s); if (!r) return b; if (r.full) { b.twin = true; note = 'OLD ONE IS IN YOUR HEARTS'; noteT = t; touched = false; return b; }
  const n = { ...b, i: r.i, c: r.c, look: r.look % 8, twin: true, spr: null, f: null }, old = parent.eval('S').pads[b.i].tune; buds.push(n); cur = n.i;       // the bent one is a new buddy in a new colour; the old one hops back to its shelf as it was
  b.s = old ? { ...old } : { w: 1, h: 1, back: false, wob: 0 }; b.d = { w: b.s.w, h: b.s.h, vw: 0, vh: 0 }; b.v = null; b.f = null; b.there = false; b.seated = true; b.land = b.hop = t; rebake(b); ripple(slots[b.i].x, slots[b.i].y, b.c, 1); return n; };

let opening = false;
const ours = async () => { if (opening) return; opening = true; audio(); hushOn(); const ok = await runs(ctx); opening = false; if (!ok) { note = 'TAP AGAIN!'; noteT = now(); return; } throwIn(); };

// ---------- fingers ----------
const TAGS = () => mode === 'start' || mode === 'ask' ? [{ id: 'tv', x: W / 2, y: .86 * H, w: 174, t: parent.MENU_WORD || 'LEVELS', tv: true }] : mode === 'tune' ? [{ id: 'again', x: W / 2 - 96 * k, y: .945 * H, w: 106, t: 'AGAIN?', dim: true }, { id: 'tv', x: W / 2 + 60 * k, y: .945 * H, w: 174, t: parent.MENU_WORD || 'LEVELS', tv: true }] : [];
const hitTag = p => TAGS().find(q => Math.abs(p.x - q.x) < q.w * k / 2 + 6 && Math.abs(p.y - q.y) < 30 * k);
const grab = (p, id) => { const b = buds[cur], t = now(); held = { b, id, x: p.x, y: p.y, s0: { ...b.s }, side: p.x < W / 2 + b.px ? -1 : 1, moved: false, hist: [], t }; if (b.v) b.v.stop(t); };
const roomR = w => (XR - 40 * k - W / 2) / (120 * k) - w / 2;
const reshape = p => { const { b, s0, side, x, y } = held, u = 120 * k, s = b.s, w = s0.w + side * (p.x - x) / u, h = s0.h - (p.y - y) / u, soft = (v, lo, hi) => v > hi ? hi + (1 - 1 / (1 + v - hi)) * .25 : v < lo ? lo - (1 - 1 / (1 + lo - v)) * .12 : v, snap = v => Math.abs(v - 1) < .07 ? 1 : v;
  s.back = w < 0 ? !s0.back : s0.back; s.w = snap(soft(Math.abs(w), .4, 2.2)); s.h = snap(soft(h, .5, 1.75)); { const L = Math.min(0, s.w / 2 - (W / 2 - 40 * k) / u); b.shift = clamp(side * (w - s0.w) / 2, L, Math.max(L, roomR(s.w))); } };
const xy = e => ({ x: e.clientX, y: e.clientY });
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const p = xy(e), t = now(); if (held) return; if (ctx) audio(); const tag = hitTag(p); if (tag) { hot = tag.id; return; }
  if (mode === 'start') { if (Math.hypot(p.x - MIC.x, p.y - MIC.y) < 80 * k || (p.y > MIC.y - 60 * k && p.y < MIC.y + 90 * k)) hot = 'mic'; return; } if (mode === 'rec') { hot = 'stop'; return; } if (mode !== 'tune') return;
  const wy = p.y + H, w8 = queue.find(i => { const q = at(buds[i].qd); return Math.abs(q.x - p.x) < 34 * k && Math.abs(q.y - wy) < 19 * k; });
  if (w8 !== undefined) { const q = at(buds[w8].qd); flights = flights.filter(z => !(z.in && (requeue(z), true))); queue = queue.filter(i => i !== w8); seat(t); arrive({ i: w8, in: true, recall: !queue.length }, t); const b = buds[cur]; b.px = q.x - W / 2; b.py = q.y - (H + YS); return grab(p, e.pointerId); }
  for (const f of flights) { const q = at(f.d0 + (f.d1 - f.d0) * flightK(f, t)); if (Math.hypot(q.x - p.x, q.y - wy) < 62 * k) { if (!f.in) { recallFlight(f, t); } else { flights = flights.filter(z => z !== f); seat(t); arrive({ i: f.i, in: true, recall: !queue.length }, t); } const b = buds[cur]; b.px = q.x - W / 2; b.py = q.y - (H + YS); grab(p, e.pointerId); return; } }
  if (cur >= 0) { const b = buds[cur], c = { x: W / 2 + b.px + b.shift * 120 * k, y: YS + b.py - 40 * k }; if (Math.abs(p.x - c.x) < 60 * k * b.s.w + 30 * k && p.y < c.y + 24 * k && p.y > c.y - 120 * k * b.s.h - 34 * k) return grab(p, e.pointerId); }
  for (const b of buds) if (b.seated && Math.abs(p.x - slots[b.i].x) < 31 * k && Math.abs(p.y + H - slots[b.i].y + 22 * k) < 36 * k) { recall(b.i); return grab(p, e.pointerId); }
  if (cur >= 0) leave = Math.min(leave, atBeat(Math.ceil(beat(t) + .2))); });                                      // a tap anywhere else: move on, on the very next beat
const recallFlight = (f, t) => { flights = flights.filter(z => z !== f && !(z.in && (requeue(z), true))); seat(t); arrive({ i: f.i, in: true, recall: !queue.length }, t); };
let hot = null;
cv.addEventListener('pointermove', e => { if (!held || e.pointerId !== held.id) return; const p = xy(e), t = now(); held.now = p; if (!held.moved && Math.hypot(p.x - held.x, p.y - held.y) > 7) { held.moved = everPulled = touched = true; held.x = p.x; held.y = p.y; buds[cur].v && buds[cur].v.stop(t); live = { b: held.b, t: t + .01, g: new Slices(held.b.x, held.b.xr, ctx.sampleRate, () => bendOf(held.b.s)) }; }
  if (held.moved) { reshape(p); const te = e.timeStamp / 1000; held.hist.push([te, p.x, p.y]); while (held.hist.length > 2 && te - held.hist[0][0] > .08) held.hist.shift(); if (held.still === undefined || Math.hypot(p.x - held.sx, p.y - held.sy) > 5) { held.still = t; held.sx = p.x; held.sy = p.y; } } });
const drop = e => { const h = hot; hot = null; if (h && !held) { if (h === 'mic') return ours(); if (h === 'again') { if (from && APP) { APP.show('record'); APP.CRT && APP.CRT.again && APP.CRT.again(); return; } if (ctx) for (const b of buds) b.v && b.v.stop(now()); mode = 'start'; micFace = 'tapme'; buds = []; flights = []; cur = -1; live = null; backT = now(); return; } if (h === 'tv') { Host.channels(); return; } }
  if (!held || e.pointerId !== held.id) return; let { b, moved, hist } = held; const t = now(); held = null;
  if (moved) { const a = hist[0], z = hist[hist.length - 1], v = a && z && z[0] > a[0] && e.timeStamp / 1000 - z[0] < .06 ? Math.hypot(z[1] - a[1], z[2] - a[2]) / (z[0] - a[0]) / k : 0; b.s.wob = v > 900 ? clamp(v / 2200, .5, 1) : b.s.wob; b.s.w = clamp(b.s.w, .4, 2.2); b.s.h = clamp(b.s.h, .5, 1.75); b.d.vw += v / 260; b.d.vh -= v / 260; live = null; rebake(b); b = keepShape(b, t); b.off = 0; b.from = Math.ceil(beat(t) * 2); ripple(W / 2, H + YS, b.c, 1); }
  else { b.off = 0; b.hop = t; say(b, t); b.from = Math.ceil(beat(t) + .3) * 2; }
  leave = queue.length || flights.some(f => f.in) ? atBeat(Math.ceil(beat(t)) + 4) : Infinity; };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('keydown', e => { if (e.key === 'Enter' && mode === 'start') ours(); });

// ---------- drawing ----------
let backT = -9; const flightK = (f, t) => { const q = clamp((t - f.t0) / (f.t1 - f.t0), 0, 1); return q ** (f.first ? .75 : 1.35); };
const WHIP = calm ? .01 : .42;
const camera = t => { const d = calm ? .01 : .3; if (from) { const s = (performance.now() - camT) / 1000, q = clamp(s / WHIP, 0, 1), e = ease(q), over = q >= 1 && !calm ? Math.sin(clamp((s - WHIP) / .22, 0, 1) * Math.PI) * .012 : 0; return { x: from.x * (1 - e), y: (from.y + (H - from.y) * e) / H + over, w: q > 0 && q < 1 && !calm ? Math.sin(Math.PI * q) : 0, end: q >= 1 }; } if (mode === 'tune') { const q = clamp((t - throwT) / d, 0, 1), over = q >= 1 && !calm ? Math.sin(clamp((t - throwT - d) / .22, 0, 1) * Math.PI) * -.012 : 0; return { y: ease(q) - over, w: q > 0 && q < 1 && !calm ? Math.sin(Math.PI * q) : 0 }; } const q = clamp((t - backT) / d, 0, 1); return { y: 1 - ease(q), w: q > 0 && q < 1 && !calm ? Math.sin(Math.PI * q) : 0 }; };
const glowText = (s, x, y, size, a = 1, c = INK, flat) => { g.save(); g.globalAlpha = a; g.font = `900 ${size}px SP`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (!flat) { g.fillStyle = '#E5571F'; g.fillText(s, x + size * .1, y + size * .1); g.fillStyle = '#F6B41C'; g.fillText(s, x + size * .05, y + size * .05); } g.fillStyle = c; g.shadowColor = '#F0A050'; g.shadowBlur = 12 * P * k; g.fillText(s, x, y); g.restore(); };
const drawTag = (q, lit) => { const w = q.w * k, h = (q.dim ? 36 : 44) * k, s = 9 * k, { x, y } = q; g.save(); g.globalAlpha = q.dim && !lit ? .55 : 1; g.beginPath(); g.moveTo(x - w / 2 + s, y - h / 2); g.lineTo(x + w / 2, y - h / 2); g.lineTo(x + w / 2 - s, y + h / 2); g.lineTo(x - w / 2, y + h / 2); g.closePath(); g.lineJoin = 'round'; g.fillStyle = '#1E1D20'; g.shadowColor = '#F0A050'; g.shadowBlur = (lit ? 30 : 13) * k * P; g.fill(); g.shadowBlur = 0;
  if (q.tv) { g.save(); g.clip(); g.translate(x, y); g.rotate(-20 * Math.PI / 180); ART.LANES.forEach((c, i) => { g.fillStyle = rgba(c, lit ? .85 : .5); g.fillRect(-w, (i - 1.5) * 13 * k, 2 * w, 13 * k); }); g.restore(); } g.strokeStyle = INK; g.lineWidth = 3.4 * k; g.stroke(); g.restore();
  const im = q.tv && tvPic(); if (im) g.drawImage(im, x - w / 2 + 16 * k, y - 18 * k, 34 * k, 34 * k); glowText(q.t, x + (q.tv ? 20 * k : 0), y + 1.5 * k, (q.dim ? 14 : 17) * k, q.dim && !lit ? .55 : 1, INK, true); };
const bubble = (s, x, y) => { const w = 176 * k, h = 46 * k, r = 14 * k; g.save(); g.beginPath(); g.moveTo(x + r, y - h / 2); g.arcTo(x + w, y - h / 2, x + w, y + h / 2, r); g.arcTo(x + w, y + h / 2, x, y + h / 2, r); g.arcTo(x, y + h / 2, x, y - h / 2, r); g.lineTo(x, y + 6 * k); g.lineTo(x - 11 * k, y); g.lineTo(x, y - 6 * k); g.arcTo(x, y - h / 2, x + w, y - h / 2, r); g.closePath(); g.fillStyle = '#29282C'; g.shadowColor = '#F0A050'; g.shadowBlur = 14 * k * P; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6 * k; g.stroke(); g.fillStyle = INK; g.font = `900 ${18 * k}px SP`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x + w / 2, y + 1.5 * k); g.restore(); };
const light = (x, y, r, col, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.18, `rgba(255,246,226,${.9 * a})`); q.addColorStop(.42, rgba(col, .5 * a)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const glow = (x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(col, a)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const orb = (x, y, r, col) => { glow(x, y, r * 2.5, col, .75); g.fillStyle = rgba(col, 1); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const tail = (d, l, col, from) => { for (let n = 12; n > 0; n--) { const p = at(Math.max(from, d - l * n / 12)); glow(p.x, p.y, (24 - n) * k, col, .6 * (1 - n / 13)); } };
// the sound itself, sitting on the rainbow: coloured haze, two white-hot beams, cream bars. Longer sound = wider, higher = bars closer to full height, backwards = mirrored
const soundOn = (x, y, w, env, col, back, tall, head) => { const h = 38 * k; g.save(); g.fillStyle = '#1D1C20'; g.fillRect(x - w / 2, y - 21 * k, w, 42 * k); const q = g.createLinearGradient(0, y - h, 0, y + h); q.addColorStop(0, rgba(col, 0)); q.addColorStop(.25, rgba(col, .42)); q.addColorStop(.5, rgba(col, .62)); q.addColorStop(.75, rgba(col, .42)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(x - w / 2, y - h, w, 2 * h);
  g.strokeStyle = INK; g.lineWidth = Math.max(1.4, 2 * k); g.lineCap = 'round'; const n = clamp(Math.floor(w / (4.4 * k)), 3, env.length), pick = i => env[Math.floor(i * env.length / n)]; g.beginPath(); for (let i = 0; i < n; i++) { const e = pick(back ? n - 1 - i : i), bx = x - w / 2 + (i + .5) * w / n, a = Math.max(1, e * 34 * k * tall); g.moveTo(bx, y - a); g.lineTo(bx, y + a); } g.stroke();
  g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const bq = g.createLinearGradient(0, y - 44 * k, 0, y + 44 * k); bq.addColorStop(0, rgba(col, 0)); bq.addColorStop(.3, col); bq.addColorStop(.45, '#fff'); bq.addColorStop(.55, '#fff'); bq.addColorStop(.7, col); bq.addColorStop(1, rgba(col, 0)); g.fillStyle = bq; g.shadowColor = col; g.shadowBlur = 8 * k * P; g.globalAlpha = clamp(w / (90 * k), .35, 1); const bw = Math.min(4 * k, w * .12); g.fillRect(x + s * w / 2 - bw / 2, y - 44 * k, bw, 88 * k); g.globalAlpha = 1; } g.shadowBlur = 0; if (head !== null) light(x - w / 2 + w * head, y, Math.min(26 * k, w * .4), col); g.restore(); };
const react = (b, t) => { const v = t - b.hop, A = b.hopA || 1; let sx = 1, sy = 1, dy = 0; if (v >= 0 && v < .62) { const u = v < .06 ? v : Math.floor(v * 12) / 12; if (u < .07) { sx = 1 + .22 * A; sy = 1 - .22 * A; } else if (u < .24) { const q = (u - .07) / .17; sx = 1 - .1 * A; sy = 1 + .15 * A; dy = -11 * A * Math.sin(Math.PI * q); } else if (u < .32) { sx = 1 + .12 * A; sy = 1 - .11 * A; } else { const q = Math.cos(Math.PI * (u - .32) / .3 * 2.5) * (1 - (u - .32) / .3) * A; sx = 1 + .06 * q; sy = 1 - .07 * q; } } else if (v >= .62) b.hopA = 1; return { sx, sy, dy }; };
const small = s => ({ w: s.w ** .5, h: s.h ** .55, back: s.back });
const sprite = (b, t) => { const f = faceOf(b, t); if (!b.spr || !b.ok) { const z = 56 * k, q = document.createElement('canvas'); q.width = 130 * k * P; q.height = 120 * k * P; const c = q.getContext('2d'); c.scale(P, P); buddy(c, 65 * k, 96 * k, z, COL[b.c], small(b.s), f); b.spr = q; b.ok = !!face(...f); } return b.spr; };
let lastPose = -1, pose = {};
const frame = () => { const t = now(); update(t); const cam = camera(t), cx = cam.x || 0, cy = cam.y * H, t12 = Math.floor(t * 12); g.setTransform(P, 0, 0, P, 0, 0); g.clearRect(0, 0, W, H); if (from && !landed) { if (cam.end) land(); else from.move(from.x - cx, from.y - cy); }
  const recX = mode === 'rec' && rec ? MIC.x + 40 * k + (XR - 80 * k - MIC.x) * Math.min(1, rec.n / ctx.sampleRate / 7) : 0, bare = mode !== 'tune' && cy < 1;                         // on Record the rainbow only exists where the voice has already been
  if (from) g.drawImage(bg, -cx, H - cy, bg.width / P, H); else if (!bare || recX) { g.save(); if (bare) { g.beginPath(); g.rect(0, 0, recX, R1 + 60 * k); g.clip(); } g.drawImage(bg, 0, clamp(cy, 0, H) * P, W * P, H * P, 0, 0, W, H); g.restore(); }
  g.save(); g.translate(-cx, -cy);
  if (cy < H && !from) { // Record's end of the rainbow
    const x0 = MIC.x + 40 * k, x1 = XR - 40 * k; if (mode === 'rec' && rec) { const n = rec.lv.length, f = Math.min(1, rec.n / ctx.sampleRate / 7), m = Math.max(.03, ...rec.lv); g.strokeStyle = INK; g.lineWidth = 2 * k; g.beginPath(); const st = Math.max(1, Math.floor(n / 90)); for (let i = 0; i < n; i += st) { const x = x0 + (x1 - x0) * f * i / n, a = Math.max(1, rec.lv[i] / m * 34 * k); g.moveTo(x, R1 - a); g.lineTo(x, R1 + a); } g.stroke(); g.globalCompositeOperation = 'lighter'; light(x0 + (x1 - x0) * f, R1, (34 + 60 * (rec.lv[n - 1] || 0) / m) * k, '#F0A050'); g.globalCompositeOperation = 'source-over'; }
    for (const b of buds) soundOn(x0 + (x1 - x0) * (b.at + b.to) / 2, R1, Math.max(5 * k, (x1 - x0) * (b.to - b.at)), b.env, COL[b.c], false, .9, null);
    const im = micPic(micFace), v = Math.floor((t - hopT) * 12) / 12, hop = v >= 0 && v < .5 ? -Math.sin(v / .5 * Math.PI) * 16 * k : 0, z = MIC.s * (mode === 'rec' && rec ? 1 + .05 * Math.min(1, (rec.lv[rec.lv.length - 1] || 0) * 8) : 1); if (im) { g.save(); g.translate(MIC.x, MIC.y + hop); g.scale(z, z); g.shadowColor = '#F0A050'; g.shadowBlur = 16 * k * P; g.drawImage(im, -150, -120, 300, 390); g.restore(); }
    bubble(t - noteT < 2.2 && mode === 'start' ? note : mode === 'rec' ? 'MAKE NOISES!' : mode === 'ask' ? 'TAP ALLOW!' : mode === 'tune' ? 'GO!' : 'TAP ME!', MIC.x + 70 * k, MIC.y - 6 * k); }
  rings = rings.filter(r => t - r.t < .45); for (const r of rings) { const q = (t - r.t) / .45, o = 1 - (1 - q) ** 3; g.strokeStyle = rgba(COL[r.c], (1 - q) * .9 * r.a); g.lineWidth = (4 * (1 - q) + .6) * k; g.beginPath(); g.arc(r.x, r.y - 60 * k * r.a, (50 + 90 * o) * k * r.a, 0, 7); g.stroke(); }
  if (mode === 'tune') {
  // each sound is one light in its buddy's own colour: painted over the rainbow, not added to it, or everything turns white
  { queue.forEach((i, j) => { const b = buds[i], p = at(b.qd), v = Math.min(1, Math.abs(b.qd - (b.qo ?? b.qd)) / (9 * k)); b.qo = b.qd; if (v > .1) tail(b.qd, 60 * k * v, COL[b.c], 0); orb(p.x, p.y, (12 + (j ? 0 : 1.6 * Math.sin(t * 9))) * k, COL[b.c]); });
    for (const f of flights) if (t >= f.t0) { const d = f.d0 + (f.d1 - f.d0) * flightK(f, t), p = at(d); tail(d, 150 * k, COL[buds[f.i].c], f.d0); orb(p.x, p.y, 15 * k, COL[buds[f.i].c]); } }
  }
  if (mode === 'tune') { for (const b of buds) if (b.seated) { const s = slots[b.i], r = react(b, t), im = sprite(b, t); g.save(); g.translate(s.x, s.y + r.dy * k); g.rotate(3 * Math.PI / 180 * Math.sin(Math.floor(t * 12) / 12 * 4.2 + b.i * 1.7)); g.scale(r.sx, r.sy); g.drawImage(im, -65 * k, -96 * k, 130 * k, 120 * k); g.restore(); }
    if (cur >= 0) { const b = buds[cur], sing = live && live.b === b, head = sing ? live.g.at : t >= b.on && t < b.off ? (b.s.back ? 1 - (t - b.on) / (b.off - b.on) : (t - b.on) / (b.off - b.on)) : null; soundOn(W / 2 + (pose.sh || 0) * 120 * k, H + YS, 120 * k * (pose.dw || b.d.w), b.env, COL[b.c], b.s.back, clamp(.75 + .3 * b.s.h, .6, 1.15), head === null ? null : b.s.back ? head : head);
      if (t12 !== lastPose) { lastPose = t12; const hi = b.s.h > 1.12 ? 1 : 0; b.up = b.up === undefined ? hi : b.up + clamp(hi - b.up, -.25, .25); const r = react(b, t), grow = clamp((t - b.land) / .16, .3, 1), wb = b.s.wob ? 5 * Math.sin(t * 34) : 0; pose = { dw: b.d.w, w: b.d.w * r.sx, h: b.d.h * r.sy * (grow < 1 ? .7 + .6 * grow : 1), dy: r.dy * 1.6 * k, wb, sh: b.shift, px: b.px, py: b.py, f: faceOf(b, t), lit: head !== null }; } buddy(g, W / 2 + pose.px + pose.sh * 120 * k, H + YS - 34 * k + pose.py + pose.dy, 150 * k, COL[b.c], { w: pose.w, h: pose.h, back: b.s.back }, pose.f, { act: touched, up: b.up, wob: pose.wb, lit: pose.lit, rot: Math.sin(t12 / 12 * 3) * .02 }); }
    g.globalCompositeOperation = 'source-over'; }
  g.restore();
  // the whip: the rainbow's own three colours stretch into upright streaks as the camera flies down it (from the colour-bar wipe in the UI notes)
  if (cam.w > 0) { g.save(); g.globalCompositeOperation = 'lighter'; if (from) { g.translate(W / 2, H / 2); g.rotate(Math.atan2(from.x, H - from.y)); g.scale(1.5, 1.35); g.translate(-W / 2, -H / 2); } const N = 9; for (let i = 0; i < N; i++) { const x = ((i * .618) % 1) * W, w = (3 + (i * 7 % 5) * 2.6) * k * (1 + cam.w * 1.6), L = H * (.5 + (i * 5 % 4) * .2), y = ((i * .37 + cam.y * (1.4 + i % 3 * .5) * (mode === 'tune' ? -1 : 1)) % 1.6 + 1.6) % 1.6 * H - L * .5; ART.LANES.forEach((c, j) => { const q = g.createLinearGradient(0, y, 0, y + L); q.addColorStop(0, rgba(c, 0)); q.addColorStop(.5, rgba(c, .5 * cam.w)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(x + (j - 1) * w, y, w, L); }); } g.restore(); }
  if (cam.w === 0 && (mode === 'tune' ? cam.y > .9 : cam.y < .1)) { for (const q of TAGS()) drawTag(q, q.id === hot || (q.tv && done && (beat(t) % 1) < .35));
    if (mode === 'tune') { const y = .115 * H; if (ctx && ctx.state !== 'running') glowText('TAP FOR SOUND!', W / 2, y, 24 * k); else if (t - noteT < 2.2 && note) glowText(note, W / 2, y, 21 * k); else if (cur >= 0 && touched) { const s = label(buds[cur].s); glowText(s, W / 2, y, Math.min(25, 420 / s.length) * k); } else if (!everPulled && t > T0 + BT * .95) glowText('PULL ME!', W / 2, y, 30 * k); else if (done && cur < 0) glowText('TAP A BUDDY', W / 2, y, 21 * k); } }
  requestAnimationFrame(frame); };
addEventListener('resize', () => { if (W) build(); }); document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); hush && hush.pause(); } else { ctx.resume().catch(() => {}); hush && hush.play().catch(() => {}); } });
if (!/rec/.test(location.search)) { build(); document.fonts.load('900 20px SP').then(() => requestAnimationFrame(frame), () => requestAnimationFrame(frame)); } else document.fonts.load('900 20px SP').catch(() => {});   // coming from Record: load quietly and draw nothing until tuneFrom
Host.ready();
// only in the play-test sample (window.TUNE_TEST): a switch for the open pick
if (APP && APP.TUNE_TEST) { const b = document.createElement('button'), say = () => b.textContent = keepBoth() ? 'TEST: makes a NEW buddy' : 'TEST: CHANGES the buddy'; b.style.cssText = 'position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:9;min-height:44px;padding:0 12px;border:1.5px dashed #9a938a;border-radius:8px;background:#151417cc;color:#d8d0c4;font:600 13px system-ui,sans-serif'; b.onclick = () => { try { localStorage.setItem('ep_tune_keep', keepBoth() ? '0' : '1'); } catch (e) {} say(); }; say(); document.body.append(b); }
window.__t = { get s() { return { mode, cur, queue: [...queue], done, seated: buds.filter(b => b.seated).length, shape: cur >= 0 ? buds[cur].s : null, pull: !!live }; }, get W() { return { W, H, k, YS, slots }; }, words: () => words, buds: () => buds, get out() { return bus; }, get ctx() { return ctx; } };
}
