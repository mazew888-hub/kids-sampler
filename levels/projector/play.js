// Echo Pop, a sample: the buddy projector. A white buddy outline, top left. Tap it and light comes up from the bottom with a buddy in it.
// The whole bottom edge glows. Left or right switches, up and out projects the buddy into the place, down or the outline again folds it away.
// While it is open every finger belongs to the buddies. The place carries on by itself, softer, and softest of all while a buddy is being listened to.
{
const N = [['rose', 0, 150, '#ff68a0'], ['c_teal', 190, 72, '#1acebe'], ['blue', 302, 150, '#54b0ff'], ['key1', 492, 150, '#ffb05c'], ['c_orange', 682, 72, '#fa683e'], ['violet', 794, 150, '#be80ff'], ['mint', 984, 150, '#46e0c4'], ['beat1', 1174, 150, '#ffc878'], ['c_purple', 1364, 72, '#8670f6'], ['paint1', 1476, 150, '#f06ebe'], ['gold', 1666, 150, '#ffcc60'], ['c_green', 1856, 72, '#6ec850'], ['jam2', 1968, 150, '#78beff'], ['ember', 2158, 150, '#ff9654'], ['c_pink', 2348, 72, '#f04092'], ['jam1', 2460, 150, '#d678f0'], ['beat2', 2650, 150, '#ff7860'], ['c_blue', 2840, 72, '#388efa']];
const MG = 20, CH = 128, FL = 108, BODY = 72, BAR = 2;
// two seconds round, all in C: [when, instrument, note, how loud]. A cube is one sound, a bar is a loop. Stand-ins for what a child would have made
const q8 = (i, v, ...l) => l.map((m, n) => [n * .25, i, m, v]).filter(e => e[2]);
const LOOP = { rose: [[0, 'm', 76, .5], [.5, 'n', 60, .6], [1, 'm', 79, .5]], blue: [[0, 'c', 48, .55], [1, 'c', 55, .45]], key1: q8('p', .3, 60, 0, 64, 67, 0, 69, 67), violet: q8('v', .34, 0, 72, 0, 76, 0, 79, 0, 76), mint: q8('v', .32, 84, 0, 79, 76, 0, 72), beat1: q8('n', .55, 52, 0, 0, 64, 55, 0, 64, 67), paint1: q8('h', .34, 72, 76, 79, 84, 79, 76), gold: q8('h', .36, 72, 0, 79, 0, 84, 0, 79), jam2: [[0, 'c', 43, .55], [.75, 'c', 48, .5], [1.5, 'c', 52, .45]], ember: q8('n', .55, 60, 60, 0, 64, 0, 67, 64), jam1: [[0, 'p', 60, .28], [0, 'p', 64, .28], [0, 'p', 67, .28], [1, 'p', 60, .28], [1, 'p', 65, .28], [1, 'p', 69, .28]], beat2: q8('m', .45, 72, 0, 76, 76, 0, 79, 0, 84),
  c_teal: [[0, 'v', 76, .42]], c_orange: [[0, 'n', 55, .7]], c_purple: [[0, 'c', 48, .6]], c_green: [[0, 'm', 79, .55]], c_pink: [[0, 'h', 79, .45]], c_blue: [[0, 'p', 64, .45]] };
const RAIN = ['#e4502c', '#f08a2c', '#f8c84a', '#fff0c8', '#5cc4ea', '#2e7fc8'];                // the ribbon from Record: warm, gold, cream, blue. Light that hasn't become anyone yet
const TALL = [844, 694, 561], pic = s => { const i = new Image(); i.src = s; return i; }, art = pic('buddies.png'), bandArt = pic('bands.png'), icon = pic('icon.png'), worlds = TALL.map(h => pic(`world-${h}.jpg`));
const cv = document.getElementById('c'), g = cv.getContext('2d'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n, ease = q => 1 - (1 - clamp(q, 0, 1)) ** 3, lerp = (a, b, q) => a + (b - a) * q;
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, q) => { a = rgb(a); b = rgb(b); return a.map((v, i) => Math.round(lerp(v, b[i], q))); }, css = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let W = 585, H = 1266, K = 1, TOP = 0, bg = document.createElement('canvas'), ctx = null, out = null, bufs = {}, done = 0, fake = null, paused = false, world = null, tone = null, duck = 1, beats = [], wdone = 0;
let open = 0, want = 0, p = 0, vp = 0, deck = N.map((_, i) => i), placed = [], flashes = [], rings = [], idle = 0, near = 0, lastTick = 0, sing = null, pull = null, settled = true;
const pts = new Map(), now = () => fake !== null ? fake : ctx ? ctx.currentTime : performance.now() / 1000;
const size = () => { const d = Math.min(3, devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = r.width * d; K = Math.max(1, Math.round(w / 585 * 2) / 2); W = Math.round(w / K); H = Math.round(r.height * d / K); cv.width = W; cv.height = H; cv.style.imageRendering = K % 1 ? 'auto' : 'pixelated'; TOP = document.getElementById('sa').offsetHeight * d / K;
  const a = H / W * 390; let j = 0; TALL.forEach((h, i) => { if (Math.abs(h - a) < Math.abs(TALL[j] - a)) j = i; }); bg.width = W; bg.height = H; const b = bg.getContext('2d'), k = Math.max(W / 390, H / TALL[j]); b.fillStyle = '#04060d'; b.fillRect(0, 0, W, H); if (worlds[j].naturalWidth) b.drawImage(worlds[j], (W - 390 * k) / 2, H - TALL[j] * k, 390 * k, TALL[j] * k); };
// ---------- where things are ----------
const EX = () => W / 2, EY = () => H + 2, HX = () => W / 2, HY = () => H - Math.max(96, H * .112), Z0 = 2, roof = () => HY() - BODY * Z0 - 34, IC = () => ({ x: 52, y: 54 + TOP }), PA = () => ({ x: W - 50, y: 54 + TOP });
const who = d => deck.length ? deck[mod(d, deck.length)] : -1, cur = () => who(Math.round(p));
// ---------- sound ----------
const NOTES = { m: [75, 78], n: [52, 55, 60, 64, 67], c: [48], v: [72, 78], p: [60, 63, 66], h: [72, 79] };
const load = () => Promise.all(Object.entries(NOTES).flatMap(([k, l]) => l.map(async m => { const r = await fetch(`../sounds/${k}${m}.mp3`); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 10); if (h[0] === 73 && h[1] === 68 && h[2] === 51) b = b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9])); (bufs[k] ||= {})[m] = await ctx.decodeAudioData(b); })));
const note = ([, k, m, v], at, to) => { if (!ctx || !bufs[k]) return; let r = null; for (const n in bufs[k]) if (r === null || Math.abs(n - m) < Math.abs(r - m)) r = +n; if (r === null) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = bufs[k][r]; s.playbackRate.value = 2 ** ((m - r) / 12); a.gain.value = v; s.connect(a); a.connect(to || out); s.start(Math.max(at, ctx.currentTime)); };
// once through, on the next half beat, so two tapped close together fall in step
const play = i => { const t = Math.ceil((now() + .02) * 4) / 4, u = ctx ? ctx.createGain() : null, l = LOOP[N[i][0]]; if (u) { u.gain.value = 2.1; u.connect(out); } for (const e of l) note(e, t + e[0], u); return { i, t, l, u, end: t + (l.length > 1 ? BAR : .8) }; };
const PLACE = [[0, 'c', 48, .42], [0, 'p', 64, .2], [.5, 'n', 60, .34], [1, 'm', 76, .26], [1.5, 'n', 67, .3], [2, 'c', 43, .42], [2, 'p', 65, .2], [2.5, 'n', 60, .34], [3, 'm', 79, .26], [3.25, 'm', 76, .2], [3.5, 'n', 69, .3]], LONG = 4;
const pump = t => { if (!ctx || ctx.state !== 'running') return; const a = wdone || t, b = t + .15; if (b <= a) return; wdone = b; for (let n = Math.floor(a / LONG); n <= Math.floor(b / LONG); n++) PLACE.forEach((e, i) => { const q = n * LONG + e[0]; if (q >= a && q < b) { note(e, q, world); beats.push({ t: q, i, k: e[1] }); } }); };
const listening = () => busy(sing) || placed.some(b => busy(b.s)), soften = () => { const v = listening() ? .2 : want ? .5 : 1; if (v === duck) return; duck = v; if (!ctx) return; world.gain.setTargetAtTime(v, ctx.currentTime, v < .5 ? .07 : .35); tone.frequency.setTargetAtTime(v < .2 ? 620 : v < 1 ? 2000 : 15000, ctx.currentTime, .12); };
const hush = s => { if (s && s.u && now() < s.end) s.u.gain.setTargetAtTime(0, ctx.currentTime, .05); };
const glow = s => { if (!s) return 0; const t = now(); let q = 0; for (const e of s.l) { const d = t - s.t - e[0]; if (d >= 0) q = Math.max(q, Math.exp(-d / .34)); } return q; }, busy = s => s && now() < s.end;
// ---------- fingers ----------
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
const hit = (o, x, y) => Math.hypot(x - o.x, y - o.y) < 58;
const land = b => { b.tx = clamp(b.tx, b.w / 2 + 12, W - b.w / 2 - 12); b.ty = clamp(b.ty, 176 + TOP, (want ? roof() : H - 40) - 22); };
const take = i => { const c = deck[i]; deck.splice(i, 1); return c; };
const project = (b, vx, vy) => { b.held = false; b.tx = b.x + vx * .2; b.ty = b.y + vy * .24; land(b); b.sent = now(); b.from = [b.x, b.y]; flashes.push({ t: now(), b }); hush(sing); hush(b.s); b.s = play(b.i); };
const begin = (q, x, y) => { const i = mod(Math.round(p), deck.length), k = take(i); p = i; vp = 0; settled = false; near = now(); const b = { i: k, w: N[k][2], x: HX(), y: HY(), z: Z0, held: true, born: now(), sent: -9, s: busy(sing) ? sing : null }; sing = null; b.gx = HX() - q.x0; b.gy = HY() - q.y0; b.fresh = true; placed.push(b); q.what = 'carry'; q.b = b; };
const home = b => { hush(b.s); placed.splice(placed.indexOf(b), 1); const i = deck.length ? mod(Math.round(p), deck.length) : 0; deck.splice(i, 0, b.i); p = i; vp = 0; settled = false; near = now(); };
cv.addEventListener('pointerdown', e => { const [x, y] = at(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} idle = now(); const q = { x, y, x0: x, y0: y, t: now(), vx: 0, vy: 0, pt: e.timeStamp, what: 'place' }; pts.set(e.pointerId, q);
  if (hit(PA(), x, y)) { q.what = 'pause'; return; } if (paused) { q.what = 'none'; return; }
  if (hit(IC(), x, y)) { q.what = 'icon'; return; }
  if (want) { if ([...pts.values()].some(o => o !== q && (o.what === 'light' || o.what === 'carry'))) { q.what = 'none'; return; } q.what = 'light'; q.p0 = p; vp = 0; return; }
  const b = [...placed].reverse().find(b => !b.held && Math.abs(x - b.x) < b.w / 2 + 12 && y > b.y - BODY - 14 && y < b.y + 14);
  if (b) { q.what = 'bud'; q.b = b; return; }
  touch(q); });
const touch = q => { rings.push({ x: q.x, y: q.y, t: now() }); q.last = [q.x, q.y]; note([0, 'v', [72, 74, 76, 79, 81, 84][clamp(Math.floor(q.x / W * 6), 0, 5)] - (q.y > H * .5 ? 12 : 0), .16], 0); };
cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const [x, y] = at(e), dt = Math.max(1, e.timeStamp - q.pt) / 1000; if (dt > .004) { q.vx = lerp(q.vx, (x - q.x) / dt, .5); q.vy = lerp(q.vy, (y - q.y) / dt, .5); q.pt = e.timeStamp; } q.x = x; q.y = y; idle = now(); const dx = x - q.x0, dy = y - q.y0;
  if (q.what === 'place' && Math.hypot(x - q.last[0], y - q.last[1]) > 62) touch(q);
  if (q.what === 'light' && deck.length) { if (!q.go && Math.hypot(dx, dy) > 12) q.go = dy < 0 && -dy > Math.abs(dx) * .7 ? 'up' : dy > Math.abs(dx) * 1.3 ? 'down' : 'side';
    if (q.go === 'side' && dy < -110 && q.vy < -Math.abs(q.vx)) q.go = 'up'; if (q.go === 'up') { begin(q, x, y); return; }
    if (q.go === 'side') { p = q.p0 - dx / 132; settled = false; } }
  if (q.what === 'bud' && Math.hypot(dx, dy) > 12) { q.what = 'carry'; q.b.held = true; q.b.gx = q.b.x - q.x0; q.b.gy = q.b.y - q.y0; placed.splice(placed.indexOf(q.b), 1); placed.push(q.b); } });
const toggle = () => { want = want ? 0 : 1; if (want) { rise = now(); note([0, 'h', 72, .22], now()); note([0, 'h', 79, .22], now() + .09); note([0, 'h', 84, .22], now() + .18); settled = false; near = now(); for (const b of placed) { b.tx = b.x; b.ty = b.y; land(b); } } else { hush(sing); sing = null; note([0, 'h', 79, .18], now()); note([0, 'h', 72, .18], now() + .09); } };
const up = e => { const q = pts.get(e.pointerId); if (!q) return; pts.delete(e.pointerId); const dx = q.x - q.x0, still = Math.hypot(dx, q.y - q.y0) < 14, late = e.timeStamp - q.pt > 90; if (late) q.vx = q.vy = 0; idle = now();
  if (q.what === 'pause' && hit(PA(), q.x, q.y)) { paused = !paused; if (ctx) paused ? ctx.suspend() : ctx.resume(); }
  if (q.what === 'icon' && hit(IC(), q.x, q.y)) toggle();
  if (q.what === 'light' && q.go === 'down' && q.y - q.y0 > 34) { toggle(); return; }
  if (q.what === 'light' && deck.length) { if (still) { hush(sing); if (Math.abs(q.x - HX()) > 200 && q.y > roof() - 40) { vp = 0; p = Math.round(p) + Math.sign(q.x - HX()) * .5001; settled = false; } else sing = play(cur()); } else if (q.go === 'side') { vp = clamp(-q.vx / 132, -26, 26); if (Math.abs(vp) < 9) { const n = Math.round(q.p0) - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 200)); vp = 0; p = clamp(p, n - .49, n + .49); } } }
  if (q.what === 'bud') { hush(q.b.s); q.b.s = play(q.b.i); }
  if (q.what === 'carry') { const b = q.b; if (b.fresh && HY() - b.y < 34 && q.vy > -300 || !want && b.y + q.vy * .1 > H - 60) { if (want) home(b); else { const i = b.i; home(b); note([0, 'h', 84, .2], now()); drink = { t: now(), i, x: b.x }; } } else project(b, q.vx, q.vy); b.fresh = false; } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
let rise = -9, drink = null;
// ---------- every frame ----------
const step = (t, dt) => { pump(t); soften(); beats = beats.filter(b => t - b.t < 1.4); if (drink && t - drink.t > .6) drink = null; open += (want - open) * (1 - Math.exp(-dt * (want ? 9 : 14))); if (Math.abs(want - open) < .004) open = want;
  const holding = [...pts.values()].some(q => q.what === 'light' && q.go === 'side'), was = Math.round(p);
  if (deck.length) { if (!holding) { if (Math.abs(vp) > 2.2) { p += vp * dt; vp *= Math.exp(-dt * 2.6); } else { vp = 0; const r = Math.round(p); p += (r - p) * (1 - Math.exp(-dt * 15)); if (Math.abs(r - p) < .01) p = r; } }
    if (Math.round(lastP) !== Math.round(p)) { hush(sing); sing = null; settled = false; near = t; if (t - lastTick > .05 && want) { lastTick = t; const e = LOOP[N[cur()][0]][0]; note([0, e[1], e[2], e[3] * .7], 0); } }
    if (!settled && want && open > .9 && !holding && p === Math.round(p) && t - near > .22) { settled = true; hush(sing); sing = play(cur()); } }
  lastP = p;
  for (const b of placed) { const q = [...pts.values()].find(q => q.b === b && q.what === 'carry'); if (q) { const k = 1 - Math.exp(-dt * 32); b.x += (q.x + b.gx - b.x) * k; b.y += (q.y + b.gy - b.y) * k; } else { const k = 1 - Math.exp(-dt * 13); b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; }
    const far = clamp((HY() - b.y) / 150, 0, 1); b.z += ((b.held && b.born > b.sent && want ? lerp(Z0, 1, far) : 1) - b.z) * (1 - Math.exp(-dt * 18)); }
  // nobody stands on anybody
  for (let i = 0; i < placed.length; i++) for (let j = 0; j < i; j++) { const a = placed[i], b = placed[j]; if (a.held || b.held) continue; const ox = (a.w + b.w) / 2 + 10 - Math.abs(a.tx - b.tx), oy = BODY + 14 - Math.abs(a.ty - b.ty); if (ox > 0 && oy > 0) { const s = Math.min(1, dt * 14); if (ox * .8 < oy) { const d = (a.tx >= b.tx ? 1 : -1) * ox * s * .5; a.tx += d; b.tx -= d; } else { const d = (a.ty >= b.ty ? 1 : -1) * oy * s * .5; a.ty += d; b.ty -= d; } land(a); land(b); } }
  flashes = flashes.filter(f => t - f.t < .5); rings = rings.filter(r => t - r.t < 1.1); };
let lastP = 0;
// a beam in lengthwise bands, hard edged, from (x0,y0) to (x1,y1)
const css2 = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const beam = (x0, y0, w0, x1, y1, w1, col, a, fade = .1, set = .55) => { const dx = x1 - x0, dy = y1 - y0, nx = 1, ny = 0, n = RAIN.length; g.globalCompositeOperation = 'lighter';
  const quad = (u, v) => { g.beginPath(); g.moveTo(x0 + nx * w0 * u, y0 + ny * w0 * u); g.lineTo(x1 + nx * w1 * u, y1 + ny * w1 * u); g.lineTo(x1 + nx * w1 * v, y1 + ny * w1 * v); g.lineTo(x0 + nx * w0 * v, y0 + ny * w0 * v); g.fill(); }, grad = (c, a) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, css(c, a)); f.addColorStop(.62, css(c, a * lerp(1, fade, .55))); f.addColorStop(1, css(mix(css2(c), col, set), a * fade)); return f; };
  g.fillStyle = grad(rgb(col), a * .22); quad(-.68, .68); for (let i = 0; i < n; i++) { g.fillStyle = grad(rgb(RAIN[i]), a); quad(i / n - .5, (i + 1) / n - .5); } g.globalCompositeOperation = 'source-over'; };
const pool = (x, y, rx, ry, c, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / rx); const f = g.createRadialGradient(0, 0, 0, 0, 0, rx); f.addColorStop(0, css(c, a)); f.addColorStop(.35, css(c, a * .42)); f.addColorStop(1, css(c, 0)); g.fillStyle = f; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
// one buddy. s: how freshly it sang. cut: how much of it has been printed, feet first
const bud = (i, x, y, z, { s = 0, face = 0, a = 1, cut = 1 } = {}) => { const [, sx, w] = N[i], cw = w + 2 * MG, X = Math.round(x - cw * z / 2), Y = Math.round(y - FL * z), n = Math.round(CH * (1 - cut)); if (cut <= 0) return; g.imageSmoothingEnabled = z % 1 > .001; g.globalAlpha = a; g.drawImage(art, sx, face * CH + n, cw, CH - n, X, Y + n * z, cw * z, (CH - n) * z);
  if (s > .02 && face !== 2) { g.globalAlpha = a * s * .5; g.globalCompositeOperation = 'lighter'; g.drawImage(art, sx, face * CH + n, cw, CH - n, X, Y + n * z, cw * z, (CH - n) * z); } else if (s > .02) { g.globalAlpha = a * s * .32; g.globalCompositeOperation = 'lighter'; g.drawImage(art, sx, face * CH + n, cw, CH - n, X, Y + n * z, cw * z, (CH - n) * z); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
// the same buddy as plain light: upright bands in its own colours
const shape = (x, y, w, h) => { w = Math.max(1, w); h = Math.max(1, h); const q = Math.min(w / 2, h / 2, w > 60 && h < 100 ? 21 : 42); g.beginPath(); g.roundRect(Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h), q); };
const melt = (i, x, y, w, h, a) => { g.save(); shape(x, y, w, h); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.imageSmoothingEnabled = false; g.drawImage(bandArt, 0, i, N[i][2], 1, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h)); g.restore(); g.imageSmoothingEnabled = false; g.globalAlpha = Math.min(1, a * 1.1); g.strokeStyle = css(mix(N[i][3], '#ffffff', .45), 1); g.lineWidth = h > 100 ? 4 : 2; shape(x, y, w - 2, h - 2); g.stroke(); g.globalAlpha = 1; };
const draw = t => { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(bg, 0, 0);
  for (const b of beats) { const q = t - b.t; if (q < 0) continue; const e = Math.exp(-q / .42), x = W * [.2, .78, .5, .86, .3, .66, .24, .44, .72, .6, .12][b.i], y = H * [.60, .53, .56, .535, .56, .62, .53, .56, .535, .54, .57][b.i]; pool(x, y, 120 + 60 * q, 34 + 10 * q, b.k === 'm' ? [255, 214, 150] : [130, 190, 240], .5 * e); }
  for (const r of rings) { const q = (t - r.t) / 1.1; pool(r.x, r.y, 90 + 60 * q, 60 + 30 * q, [150, 190, 235], .34 * (1 - q) ** 2); g.strokeStyle = `rgba(214,232,255,${.6 * (1 - q) ** 1.6})`; g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, r.y, 14 + 74 * ease(q), (14 + 74 * ease(q)) * .42, 0, 0, 7); g.stroke(); }
  // those already out in the place
  const one = b => { const s = glow(b.s), c = rgb(N[b.i][3]), age = t - b.sent, face = b.held ? 1 : busy(b.s) ? 2 : 0; pool(b.x, b.y - 26 * b.z, b.w * 1.05 * b.z, 78 * b.z, c, .13 + .20 * s); const cut = age < .3 ? clamp((age - .04) / .24, 0, 1) : 1, hop = b.held ? 0 : Math.round(s * 7 + Math.sin(t * 1.5 + b.i) * 2); if (cut < 1) melt(b.i, b.x, b.y, b.w, BODY + 30 * (1 - cut), .8 * (1 - cut * .8)); bud(b.i, b.x, b.y - hop, b.z, { s, face, cut }); };
  for (const b of placed) if (!b.held) one(b);
  // the light
  const o = ease(open), ex = EX(), ey = EY(), carried = placed.find(b => b.held && want);
  if (o > .01) { const i = cur(), d = deck.length ? p - Math.round(p) : 0, col = i >= 0 ? N[i][3] : '#f8c84a', s = glow(sing), fresh = Math.exp(-(t - near) / .22) * (deck.length ? 1 : 0), set = clamp(.62 - fresh * .62 - Math.abs(d) * .8, 0, .62), hy = lerp(H + 40, HY(), o), w = i >= 0 ? lerp(72, N[i][2], .8) * Z0 : 120;
    { const f = g.createLinearGradient(0, roof() - 120, 0, H); f.addColorStop(0, 'rgba(3,5,14,0)'); f.addColorStop(.45, `rgba(3,5,14,${.62 * o})`); f.addColorStop(1, `rgba(3,5,14,${.8 * o})`); g.fillStyle = f; g.fillRect(0, roof() - 120, W, H); }
    
    if (carried) { const b = carried, c = N[b.i][3]; beam(ex, ey, 190, b.x, b.y - 30 * b.z, b.w * b.z * .98, c, .58, .3, .30); }
    for (const f of flashes) { const q = (t - f.t) / .3, b = f.b; if (want && q < 1) beam(ex, ey, 170, b.x, b.y - 34, b.w, N[b.i][3], .95 * (1 - q), .85, .1); }
    const a = o * (carried ? .0 : 1); if (a) { beam(ex, ey, w * 1.34, HX(), hy, w * (1 - .3 * Math.abs(d)), col, .62 * a * (1 + .25 * s), i >= 0 ? .42 : 0, set);
}
    if (deck.length) for (const k of [-3, -2, 2, 3, -1, 1, 0]) { const n = Math.round(p) + k; if (k && deck.length <= Math.abs(k) * 2 - (k > 0 ? 1 : 0)) continue; const e = n - p, ae = Math.abs(e), j = who(n); if (ae > 3.4) continue;
      const grow = t - rise < .7 ? clamp((t - rise - .12) / .3, 0, 1) : 1, x = HX() + Math.sign(e) * (ae < 1 ? 205 * Math.sin(ae * Math.PI / 2) ** 1.0 : 205 + (ae - 1) * 40) * (W / 585), ww = lerp(N[j][2] * Z0, ae > 1 ? 34 - (ae - 1) * 9 : 34, Math.min(1, ae) ** .75), solid = clamp(1 - (ae - .06) / .42, 0, 1) * (carried ? 0 : 1), lightA = (ae < .5 ? clamp(ae * 5, 0, 1) : 1) * (ae > .6 ? .8 - Math.max(0, ae - 1) * .27 : 1) * (carried ? .35 : 1), h = BODY * Z0 * (1 - .10 * Math.min(ae, 3)), fy = hy - (BODY * Z0 - h) / 2, born = k === 0 ? clamp((t - near) / .16, 0, 1) : 1;
      if (lightA > .02 && !(k === 0 && carried)) melt(j, x, fy, Math.max(8, ww), h, lightA * o * .85);
      if (solid > .02) { const cut = Math.min(grow, .25 + .75 * born); if (cut < 1) melt(j, x, fy, ww, h, (1 - cut) * o); const nudge = t - idle > 5 ? Math.max(0, Math.sin((t - idle - 5) * 1.6)) ** 6 * 26 : 0; g.globalAlpha = .72 * solid * cut; g.fillStyle = '#070918'; shape(x, hy, N[j][2] * Z0 - 8, BODY * Z0 * cut - 6); g.fill(); g.globalAlpha = 1; bud(j, x, hy - Math.round(s * 10 + Math.sin(t * 1.7) * 2 + nudge), Z0, { s, face: busy(sing) ? 2 : 0, a: solid, cut }); } }
  }
  // sent: for a moment the whole beam is solid, then the buddy is there
  for (const f of flashes) { const q = (t - f.t) / .5, b = f.b, c = N[b.i][3]; g.strokeStyle = css(rgb(c), .9 * (1 - q) ** 1.5); g.lineWidth = 3; const r = 40 + 130 * ease(q); g.beginPath(); g.ellipse(b.x, b.y - 34, r + b.w * .25, r * .62, 0, 0, 7); g.stroke(); }
  for (const b of placed) if (b.held) one(b);
  // the bottom edge of the screen is the lamp
  { const back = placed.some(b => b.held && !want), e = Math.max(o, back ? .75 : 0, drink ? 1 - (t - drink.t) / .6 : 0); if (e > .01) { const i = cur(), c = drink ? N[drink.i][3] : i >= 0 ? N[i][3] : '#f8c84a', s = glow(sing), n = RAIN.length; pool(ex, H, W * .62, 120 + 30 * s, mix('#f8c84a', c, .65), (.62 + .3 * s) * e); g.globalCompositeOperation = 'lighter'; const f = g.createLinearGradient(0, 0, W, 0); RAIN.forEach((q, k) => f.addColorStop((k + .5) / n, css(mix(q, '#ffffff', .1), e))); g.fillStyle = f; g.globalAlpha = .28; g.fillRect(0, H - 16, W, 10); g.globalAlpha = .6; g.fillRect(0, H - 8, W, 8); g.globalAlpha = 1; g.fillRect(0, H - 4, W, 4); g.globalCompositeOperation = 'source-over'; }
    if (drink) melt(drink.i, drink.x, H, N[drink.i][2], 150 * (1 - (t - drink.t) / .6), .9); }
  // the outline, top left, and pause, top right
  { const { x, y } = IC(), w = icon.width || 56, h = icon.height || 56, beat = .5 + .5 * Math.sin(t * 2.1); if (o > .01) { pool(x, y, 80, 80, [255, 226, 170], .42 * o); } g.globalAlpha = lerp(.84 + .16 * beat, 1, o); g.drawImage(icon, Math.round(x - w / 2), Math.round(y - h / 2)); g.globalAlpha = 1; if (o > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; RAIN.forEach((c, k) => { g.fillStyle = css(rgb(c), .75 * o); g.fillRect(Math.round(x - 21 + k * 7), Math.round(y + 21 - 42 * o), 7, Math.round(42 * o)); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const q = PA(); g.fillStyle = 'rgba(255,250,240,.86)'; if (paused) { g.beginPath(); g.moveTo(q.x - 9, q.y - 14); g.lineTo(q.x + 14, q.y); g.lineTo(q.x - 9, q.y + 14); g.fill(); } else { g.fillRect(q.x - 11, q.y - 14, 8, 28); g.fillRect(q.x + 3, q.y - 14, 8, 28); } } };
let last = 0; const frame = () => { const t = now(); if (!paused) { let dt = clamp(t - last, 0, .1); last = t; while (dt > 0) { const d = Math.min(dt, 1 / 60); step(t, d); dt -= d; } } draw(t); };
const loop = () => { if (fake === null) frame(); requestAnimationFrame(loop); };
{ const n = document.createElement('canvas'); n.width = n.height = 128; const q = n.getContext('2d'), d = q.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 34; } q.putImageData(d, 0, 0); document.querySelector('#grain i').style.background = `url(${n.toDataURL()})`; document.querySelector('#grain i').style.mixBlendMode = 'overlay'; }
addEventListener('resize', size); for (const i of worlds) i.onload = size; size(); loop();
const go = document.getElementById('go'); go.onclick = async () => { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.connect(earOut(ctx)); world = ctx.createGain(); tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 15000; tone.Q.value = .3; world.connect(tone); tone.connect(out); ctx.resume(); go.textContent = '...'; try { await load(); } catch (_) { go.textContent = 'Tap to try again'; return; } go.remove(); idle = last = now(); };
document.addEventListener('visibilitychange', () => { if (ctx && !paused) document.hidden ? ctx.suspend() : ctx.resume(); });
window.HP = { get s() { return { open, want, p, deck: deck.length, placed: placed.map(b => [N[b.i][0], Math.round(b.x), Math.round(b.y)]), W, H, K, HY: HY(), EY: EY(), roof: roof() }; }, get out() { return out; }, get world() { return tone; }, get duck() { return duck; }, frame };
}
