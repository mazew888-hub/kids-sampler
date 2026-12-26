// Echo Pop, a sample: tuning in a buddy. A found loop is a weak signal: light waves out of step in the haze.
// A thumb resting on it slowly brings them together. Sliding it to line them up gets there sooner. It can't be failed, and no move undoes what is done.
// Then it locks, bursts softly into a buddy and drops into the row. Left alone, it drifts apart and fades.
{
const FRAMES = ['open0', 'open1', 'w1', 'w2', 'w3', 'w4', 'calm', 'shut', 'cheer', 'c1', 'c2', 'c3', 'q1', 'q2', 'q3', 'wow', 'fall', 'wow1'];
const FH = 112, FLOOR = 96, BODY = 74, MG = 16;             // one frame of a picture strip, where its feet are, how tall a buddy is and the air round it, all in dots
const STRIP = { 150: 0, 134: 182, 106: 348, 88: 486, 142: 606, 120: 780, 97: 932 }, FULL = [150, 134, 106, 88], ANY = [150, 142, 134, 120, 106, 97, 88];   // where each body width sits in the strips. The three in between are only for being shoved
const SLOT = [150, 150, 150, 150, 134, 106, 88], GAP = 4, LIFT = 96;   // how wide each one stands when there are so many of them. The face never changes size
// six loops, two seconds round: [when, instrument, note, how loud]. All in C, so any of them sit together
const LOOPS = [
  [[0, 'm', 76, .5], [.5, 'n', 60, .6], [1, 'm', 79, .5]],
  [[0, 'n', 52, .7], [.75, 'n', 64, .45], [1, 'n', 55, .6], [1.5, 'n', 64, .45], [1.75, 'n', 67, .4]],
  [[0, 'c', 48, .55], [1, 'c', 55, .45]],
  [[.25, 'v', 72, .34], [.75, 'v', 76, .34], [1.25, 'v', 79, .34], [1.75, 'v', 76, .34]],
  [[.5, 'p', 60, .3], [.5, 'p', 64, .3], [.5, 'p', 67, .3], [1.5, 'p', 60, .3], [1.5, 'p', 64, .3], [1.5, 'p', 69, .3]],
  [[0, 'h', 72, .36], [.25, 'h', 76, .36], [.5, 'h', 79, .36], [.75, 'h', 84, .36]]];
// each ball wears the colours its buddy will have, light on top
const BALL = [['f87046', 'ee5c78', 'ce4ea0', '9650c8', '7060d6', '628ece'], ['ffb060', 'f8902c', 'f26a28', 'e23a2a', '2ea6a6', '1c6e9c'], ['96ceff', '54a0ff', '3274f6', '2854dc', '223eba', '1e3096'],
  ['c0e8c8', '82d0ac', '26a09c', '297fb9', '2552b8', '1b3285'], ['fae078', 'fac854', 'ee9224', 'e8605c', 'da3488', 'a02070'], ['dcbcfa', 'be82f6', '9a5ce0', '7e3ace', 'ac37ab', 'bb2c74']];
const BAR = 2, WAIT = 5 * BAR, ROOM = 6;
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d'), lo = document.createElement('canvas'), lg = lo.getContext('2d'), bg = document.createElement('canvas');
// black glass, in layers: the black body, the shade behind the face, then for each loop its picture at rest, its stripes of light and its bright edge, and the face on top
const pic = n => { const i = new Image(); i.src = n; return i; }, img = pic('body.png'), shade = pic('shade.png'), faces = pic('face.png'), six = n => [0, 1, 2, 3, 4, 5].map(k => pic(`${n}${k}.png`)), rest = six('r'), stripes = six('s'), edge = six('e'), TALL = [844, 694, 561], worlds = TALL.map(h => pic(`world-${h}.jpg`)), answers = TALL.map(h => pic(`answer-${h}.png`));   // the shared world, drawn for three screen shapes: how it looks at rest, and how strongly each spot answers a light
const EC = ['ff68a0', 'ff9654', '54b0ff', '46e0c4', 'ffcc60', 'be80ff'];
let W = 0, H = 0, P = 1, z = 1, zb = 1, RW = 390, row = [], gap = null, ctx = null, out = null, t0 = 0, done = 0, bufs = {}, ball = null, buds = [], next = 0, turn = 0, rings = [], drops = [], touch = null, fake = null;
// the two switches: 1 is as it was, 2 is the try-out
const opt = { poof: 1, slide: 2, look: 0 }, FIRST = { yet: true }, snap = () => opt.poof === 2, pull = () => opt.slide === 2;
const now = () => fake !== null ? fake : ctx ? ctx.currentTime - t0 : 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = q => 1 - (1 - q) ** 3;

// ---------- sizes: a buddy is always a whole number of screen pixels per dot, or its face would break ----------
let shape = 0, world = worlds[0], answer = answers[0]; const calm = document.createElement('canvas'), mask = document.createElement('canvas'), lum = document.createElement('canvas'), ug = lum.getContext('2d'), shapeOf = () => { const a = bg.height / bg.width * 390; let j = 0; TALL.forEach((h, i) => { if (Math.abs(h - a) < Math.abs(TALL[j] - a)) j = i; }); return j; }, scene = document.createElement('canvas'), sg = scene.getContext('2d'), place = (k, d) => [(bg.width - 390 * k) / 2, bg.height - TALL[shape] * k, 390 * k, TALL[shape] * k].map(v => Math.round(v / d));
const size = () => {
  P = Math.min(3, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * P); H = cv.height = Math.round(r.height * P);
  z = Math.max(1, Math.floor(W * .98 / 350)); zb = Math.max(.5, Math.floor(W / 548 * 2) / 2); RW = Math.floor(W / zb); lo.width = Math.ceil(W / (2 * z)); lo.height = Math.ceil(H / (2 * z));
  bg.width = Math.ceil(W / z); bg.height = Math.ceil(H / z); shape = shapeOf(); world = worlds[shape]; answer = answers[shape]; const b = bg.getContext('2d'); b.fillStyle = '#06080f'; b.fillRect(0, 0, bg.width, bg.height); if (world.naturalWidth) { const k = Math.max(bg.width / 390, bg.height / TALL[shape]); b.imageSmoothingEnabled = k !== 1; b.drawImage(world, ...place(k, 1)); scene.width = bg.width; scene.height = bg.height; mask.width = lum.width = Math.ceil(bg.width / 2); mask.height = lum.height = Math.ceil(bg.height / 2); if (answer.naturalWidth) { mask.getContext('2d').drawImage(answer, ...place(k, 2)); const top = Math.round(mask.height * .5), n = document.createElement('canvas'), q = n.getContext('2d'); n.width = Math.ceil(mask.width / 16); n.height = Math.ceil(top / 16); q.imageSmoothingQuality = 'high'; q.drawImage(mask, 0, 0, mask.width, top, 0, 0, n.width, n.height); calm.width = mask.width; calm.height = mask.height; const m = calm.getContext('2d'); m.drawImage(mask, 0, 0); m.clearRect(0, 0, calm.width, top); m.imageSmoothingQuality = 'high'; m.drawImage(n, 0, 0, calm.width, top); } }
  const d = b.getImageData(0, 0, bg.width, bg.height); for (let i = 0, s = 7; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const n = (s % 9) - 4; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } b.putImageData(d, 0, 0);
};
const homeX = () => W / 2, homeY = () => H * .27, floorY = () => H - Math.max(40 * P, 14 * z), R = () => 38 * z, landY = () => floorY() - 37 * zb;

// ---------- sound ----------
const NOTES = { m: [75, 78], n: [52, 55, 60, 64, 67], c: [48], v: [72, 78], p: [60, 63, 66], h: [72, 79] };
const load = () => Promise.all(Object.entries(NOTES).flatMap(([k, l]) => l.map(async m => {
  const r = await fetch(`../sounds/${k}${m}.mp3`); if (!r.ok) throw 0; let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 10);
  if (h[0] === 73 && h[1] === 68 && h[2] === 51) b = b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9]));                       // Safari trips over the tag at the front of an mp3
  (bufs[k] ||= {})[m] = await ctx.decodeAudioData(b); })));
const note = ([, k, m, v], at, to, cents = 0) => { let r = null; for (const n in bufs[k]) if (r === null || Math.abs(n - m) < Math.abs(r - m)) r = +n; if (r === null) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = bufs[k][r]; s.playbackRate.value = 2 ** ((m - r) / 12 + cents / 1200); a.gain.value = v; s.connect(a); a.connect(to); s.start(Math.max(at, ctx.currentTime)); };
const voice = v => { const n = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = .3; n.gain.value = v; n.connect(f); f.connect(out); n.lp = f; return n; }, clear = (n, q) => n.lp.frequency.setTargetAtTime(420 * 2 ** (4.9 * q), ctx.currentTime, .06), glide = (n, v, s) => { n.gain.cancelScheduledValues(ctx.currentTime); n.gain.setTargetAtTime(v, ctx.currentTime, s); };
const singers = () => [...(ball && ball.mode !== 'melt' ? [ball] : []), ...buds.filter(b => b.state !== 'fly')];
const hits = (k, a, b, f) => { for (let n = Math.floor(a / BAR); n <= Math.floor(b / BAR); n++) for (const e of LOOPS[k]) { const t = n * BAR + e[0]; if (t >= a && t < b) f(e, t); } };
const pump = () => { if (!ctx || ctx.state !== 'running') return; const a = done, b = now() + .14; if (b <= a) return; done = b; for (const s of singers()) hits(s.k, Math.max(a, s.from), b, (e, t) => { if (s === ball && s.off > .04) { const o = s.off, w = [e[0], e[1], e[2], e[3] * .5]; for (const [d, c] of [[0, -14], [.055, 10], [.12, -5]]) note(w, t + t0 + d * o, s.out, c * o); } else note(e, t + t0, s.out); if (s === ball && t < s.from + BAR) drops.push({ k: s.k, t, i: s.n++, x: ((s.n * 37) % 100 / 100 - .5) * W * .5 }); }); };

// ---------- the ball: comes together, waits, melts ----------
const arrive = () => { const used = new Set(buds.map(b => b.k)); while (used.has(turn % 6)) turn++; const k = turn++ % 6, from = Math.ceil((now() + .2) / BAR) * BAR; ball = { fx: 0, fy: 0, px: 0, hold: 0, k, from, n: 0, mode: 'gather', x: homeX(), y: homeY(), since: from + BAR, c: 0, off: 1, vx: 1, vy: 0, seen: 0, out: voice(.5) }; };
// it locks: one soft swell of light, and the buddy is there
// everyone's sound steps back together, and comes in again together
let back = 0; const hush = (v, but) => { for (const b of [...buds, ...(ball ? [ball] : [])]) if (b !== but && b.state !== 'fly') glide(b.out, v, v < .5 ? .06 : .16); };
const birth = () => { const b = { k: ball.k, from: ball.from, out: ball.out, state: 'hatch', born: now(), air: 1, ax: homeX(), to: touch && touch.what === 'ball' ? touch.x : homeX(), y: homeY(), x: 0, v: 0, cw: 0, up: 0, hop: -9, land: -9, bump: -9 };
  const big = FIRST.yet ? 3 : 2; FIRST.yet = false; clear(b.out, 1); buds.push(b); burst = { t: now(), k: b.k, n: big };
  // its own notes, all at once and low, are the sound of the burst
  { const T = ctx.currentTime + .01, seen = new Set(); for (const [, i, m] of LOOPS[b.k]) if (!seen.has(m) && seen.size < 3) { seen.add(m); note([0, i, m, .30], T, b.out); } note([0, 'c', 48, .34], T, b.out); }
  glide(b.out, 1, .02); b.solo = big === 3 ? now() + BAR : 0; back = b.solo || now() + .35; wake(b); ball = null; next = now() + BAR; if (touch && touch.what === 'ball') touch = null; };
let burst = null;
// the others see it: a small hop as the ring gets to each of them
const wake = n => { for (const o of buds) if (o !== n && o.state === 'sit') { const far = Math.hypot(o.x * zb - homeX(), floorY() - homeY()) / (2 * z); o.bump = now() + .14 + reach(far) * .45; o.look = { at: now() + .10 + reach(far) * .3, b: n }; } }, reach = far => 1.7 * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, Math.max(0, far - 22) / 250))));
// ---------- the row: everyone keeps their own ground, and shoves up when somebody new squeezes in ----------
const spot = x => { let i = 0; while (i < row.length && row[i].x < x / zb) i++; return i; }, squeezeIn = (b, x) => { b.cw = 0; b.v = 0; const i = spot(x), l = row[i - 1], r = row[i]; b.x = l ? l.x + l.cw / 2 + GAP / 2 : r ? r.x - r.cw / 2 - GAP / 2 : RW / 2; row.splice(i, 0, b); };
const wave = (b, late) => { const i = row.indexOf(b); row.forEach((o, j) => { if (o !== b && !o.ghost && o.state === 'sit') o.bump = now() + late + .055 * (Math.abs(i - j) - 1); }); };
const shove = dt => {
  const n = row.length; if (!n) return; const w = SLOT[n]; let free = RW - 6 - (n - 1) * GAP;
  for (const o of row) { if (o.cw > w) { o.cw += (w - o.cw) * (1 - Math.exp(-dt * 26)); if (o.cw - w < .5) o.cw = w; } free -= o.cw; }
  for (const o of row) if (o.cw < w && free > 0) { const a = Math.min(free, w - o.cw, (w - o.cw) * (1 - Math.exp(-dt * 16)) + 20 * dt); o.cw += a; free -= a; }
  let x = (RW - row.reduce((a, o) => a + o.cw, 0) - (n - 1) * GAP) / 2;
  for (const o of row) { o.v += ((x + o.cw / 2 - o.x) * 430 - o.v * 23) * dt; o.x += o.v * dt; x += o.cw + GAP; }
  const need = (a, b) => (a.cw + b.cw) / 2 + GAP, push = (o, d) => { o.x += d; o.v += clamp(d * 14, -260, 260); };
  for (let r = 0; r < 8; r++) for (let i = 1; i < n; i++) { const d = need(row[i - 1], row[i]) - (row[i].x - row[i - 1].x); if (d > 0) { push(row[i - 1], -d / 2); push(row[i], d / 2); } }
  row[0].x = Math.max(row[0].x, 3 + row[0].cw / 2); for (let i = 1; i < n; i++) row[i].x = Math.max(row[i].x, row[i - 1].x + need(row[i - 1], row[i]));
  row[n - 1].x = Math.min(row[n - 1].x, RW - 3 - row[n - 1].cw / 2); for (let i = n - 2; i >= 0; i--) row[i].x = Math.min(row[i].x, row[i + 1].x - need(row[i], row[i + 1]));
};
const melt = () => { ball.mode = 'melt'; ball.at = now(); glide(ball.out, 0, .3); };

// ---------- the finger ----------
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * P, (e.clientY - r.top) * P]; };
cv.addEventListener('pointerdown', e => {
  if (!out || touch) return; const [x, y] = at(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (ball && ball.mode !== 'melt' && Math.abs(x - ball.x) < 150 * z && Math.abs(y - ball.y) < 95 * z) {
    // the clear spot is a short slide from wherever the finger lands, always towards the middle, so there is always something to find and room to find it
    const ux = ball.x - x, uy = ball.y - y, d = Math.hypot(ux, uy), far = 62 * P, a = d > 24 * P ? Math.atan2(uy, ux) + ((ball.k * 37) % 10 / 10 - .5) : ball.k * 2.4; touch = { id: e.pointerId, what: 'ball', x, y, x0: x, y0: y, t: now(), sx: x + Math.cos(a) * far, sy: y + Math.sin(a) * far * .7 }; ball.mode = 'tune'; return; }
  const b = row.find(b => !b.ghost && b.state === 'sit' && y > floorY() - (BODY + 12) * zb && y < floorY() + 14 * zb && Math.abs(x / zb - b.x) < b.cw / 2 + 2);          // a finger is fatter than a buddy, so there is a little give above and below
  touch = b ? { id: e.pointerId, what: 'bud', b, x0: x, y0: y, x, y, t: now(), px: x, py: y, pt: e.timeStamp, vx: 0, vy: 0, gx: b.x * zb - x } : { id: e.pointerId, what: 'none' }; if (b) { b.state = 'held'; b.ax = b.x * zb; }
});
cv.addEventListener('pointermove', e => {
  if (!touch || touch.id !== e.pointerId) return; const [x, y] = at(e); touch.x = x; touch.y = y;
  if (touch.what === 'bud') { const dt = Math.max(1, e.timeStamp - touch.pt), b = touch.b; touch.vx = touch.vx * .5 + (x - touch.px) / dt / P * .5; touch.vy = touch.vy * .5 + (y - touch.py) / dt / P * .5; touch.px = x; touch.py = y; touch.pt = e.timeStamp; if (b.state === 'held' && Math.hypot(x - touch.x0, y - touch.y0) > 10 * P) { b.state = 'carry'; b.rise = 0; } }
});
const up = e => {
  if (!touch || touch.id !== e.pointerId) return; const q = touch; touch = null;
  if (q.what === 'ball' && ball && ball.mode === 'tune') { ball.mode = 'wait'; ball.since = now(); }
  if (q.what === 'bud') { const b = q.b, side = e.type === 'pointerup' && b.state === 'carry' && ((e.timeStamp - q.pt < 140 && Math.abs(q.vx) > .45 && Math.abs(q.vx) > Math.abs(q.vy)) || q.x < 14 * P || q.x > W - 14 * P);          // only sideways sends one off: a fast throw, or carried to the edge of the screen. Up is the marble run's wipe, so up just puts it back in its seat
    if (side) { b.state = 'fly'; b.at = now(); b.vx = Math.sign(Math.abs(q.vx) > .1 ? q.vx : q.x - W / 2) * Math.max(1.4 * W, Math.abs(q.vx) * 1000 * P); b.vy = Math.min(-.35 * H, q.vy * 1000 * P); glide(b.out, 0, .18); row.splice(row.indexOf(b), 1); next = Math.max(next, now() + BAR); }
    else if (b.state === 'carry') { b.state = 'drop'; b.fv = 0; } else { b.state = 'sit'; b.hop = now(); wave(b, .1); } }
};
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, up);

// ---------- every frame ----------
// carried past a neighbour: the neighbour steps across into the room left behind
const reseat = (b, x) => { const i = row.indexOf(b), l = row[i - 1], r = row[i + 1], X = x / zb; if (r && X > r.x) { row[i] = r; row[i + 1] = b; b.cw = 0; b.v = 0; b.x = r.x + r.cw / 2 + GAP; } else if (l && X < l.x) { row[i] = l; row[i - 1] = b; b.cw = 0; b.v = 0; b.x = l.x - l.cw / 2 - GAP; } };
const ready = () => gap && gap.cw >= 76;
const PULL = .25;
const step = (t, dt) => {
  if (back && t > back) { back = 0; for (const b of buds) if (b.state !== 'fly') glide(b.out, 1, .16); }
  if (!ball && t > next && buds.length < ROOM && !buds.some(b => b.state !== 'sit')) arrive();
  if (ball) { const b = ball, k = 1 - Math.exp(-dt * (pull() ? 4.5 : 9)), on = b.mode === 'tune' && touch, reach = 95 * P;
    let tx = Math.cos(t * .55 + b.k), ty = Math.sin(t * .55 + b.k); if (on) { tx = clamp((touch.x - touch.sx) / reach, -1, 1); ty = clamp((touch.y - touch.sy) / reach, -1, 1); }
    b.vx += (tx - b.vx) * k; b.vy += (ty - b.vy) * k; const far = Math.min(1, Math.hypot(b.vx, b.vy)), near = 1 - far;
    { const q = 1 - Math.exp(-dt * 7); b.hold += ((on && pull() ? 1 : 0) - b.hold) * (1 - Math.exp(-dt * (on ? 7 : 4))); if (on) { b.fx += ((touch.x - touch.x0) / z - b.fx) * q; b.fy += ((touch.y - touch.y0) / z - b.fy) * q; b.px += ((touch.x - b.x) / z - b.px) * q; } }          // how far the finger has pulled, a beat behind the finger
    if (b.mode === 'gather' && t > b.since) { b.mode = 'wait'; b.since = t; }
    if (on) { const held = t - touch.t; b.c = Math.min(1, b.c + dt * (.17 + .03 * held + (pull() ? PULL : .95) * Math.max(0, near - .3) ** 1.5)); if (b.c >= 1) { b.mode = 'breath'; b.at = t; b.go = Math.ceil((t + .46) * 4) / 4; hush(.10); } }           // resting anywhere: about four seconds. Lined up: about one and a half. Longer tries get kinder
    else if (b.mode === 'breath') { b.off *= Math.exp(-dt * 14); if (t >= b.go) { b.off = 0; birth(); return; } }
    else if (b.mode === 'wait' && t - b.since > 1) { b.c = Math.max(0, b.c - dt * .14); if (t - b.since > WAIT && b.c === 0) melt(); }
    if (ball && b.mode !== 'breath') { const want = (1 - b.c) * (.42 + .58 * far); b.off += (want - b.off) * k; b.seen = Math.min(1, b.seen + dt * .5 * (t > b.from ? 1 : 0)); clear(b.out, 1 - b.off); }
    if (ball && b.mode === 'melt' && t - b.at > 1.3) { ball = null; next = t + .4; } }
  shove(dt);
  for (const b of buds) { const f = floorY();
    if (b.state === 'hatch') { if (!b.air) { b.y = f; b.ax = b.x * zb; } if ((t - b.born) * 12 > 11 && t > (b.solo || 0) - .12) { b.state = 'drop'; b.fv = 0; b.y += 37 * z; b.h0 = b.y; squeezeIn(b, b.to); } }
    else if (b.state === 'drop') { b.fv += 9 * H * dt; b.ax += (b.x * zb - b.ax) * (1 - Math.exp(-dt * 20)); const low = f - (b.cw >= SLOT[row.length] - 1 && Math.abs(b.ax - b.x * zb) < 2 * zb ? 0 : LIFT * zb); b.y = Math.min(Math.max(low, b.y), b.y + b.fv * dt); if (b.y >= f) { b.y = f; b.ax = b.x * zb; b.state = 'sit'; b.land = t; b.h0 = 0; wave(b, .02); } }
    else if (b.state === 'carry' && touch) { b.rise = Math.min(1, b.rise + dt / .09); b.y = Math.min(f - LIFT * zb * b.rise, f + touch.y - touch.y0); if (f - b.y >= (LIFT - 6) * zb) { b.ax += (touch.x + touch.gx - b.ax) * (1 - Math.exp(-dt * 30)); reseat(b, b.ax); } }          // up first, then along, so nobody is pushed through anybody
    else if (b.state === 'fly') { if (f - b.y >= (LIFT - 6) * zb) b.ax += b.vx * dt; b.y += Math.min(b.vy, f - b.y < LIFT * zb ? -1.2 * H : 0) * dt; if (t - b.at > .5) { b.gone = 1; } }
    else { b.y = f; b.ax = b.x * zb; } }
  buds = buds.filter(b => !b.gone); rings = rings.filter(r => t - r.t < .9); drops = drops.filter(d => t - d.t < .5);
};
const mixC = document.createElement('canvas'), mg = mixC.getContext('2d'), midC = document.createElement('canvas'), qg = midC.getContext('2d'); mixC.height = FH;      // a buddy is mixed small, dot for dot, then put on the screen once
const glance = (b, t) => { const l = b.look; if (!opt.look || !l || b.state !== 'sit') return [0, 0]; const n = l.b, c = Math.floor(t * 12 + 1e-6) / 12, s = c - l.at; if (s < 0) return [0, 0]; if (n.gone || n.state === 'fly') { b.look = null; return [0, 0]; } if (n.state === 'sit' && !l.end) l.end = c + .55; if (l.end && c > l.end + .25) { b.look = null; return [0, 0]; } const q = Math.min(1, s * 4) * (l.end ? clamp(1 - (c - l.end) * 4, 0, 1) : 1), dx = (n.state === 'sit' ? n.x * zb : n.ax) - b.x * zb, up = clamp((floorY() - n.y) / (60 * zb), 0, 1), far = clamp((b.cw - 66) / 12, 2, 3); return [Math.round(clamp(dx / (70 * zb), -1, 1) * far * q), Math.round(-6 * up * q)]; };
const spr = (b, name, w0, x, y, s, a, Z = zb) => {                       // s: how freshly this buddy sang, 1 on the note and falling away. Resting ones keep their own colours, turned down; the singer burns
  const i = STRIP[w0] === undefined ? 0 : FULL.includes(w0) ? FRAMES.indexOf(name) * FH : 0, sx = STRIP[w0], w = w0 + 2 * MG, lay = (m, a, light) => { if (a <= .01) return; mg.globalAlpha = Math.min(1, a); mg.globalCompositeOperation = light ? 'lighter' : 'source-over'; mg.drawImage(m, sx, i, w, FH, 0, 0, w, FH); };
  mixC.width = w; lay(img, .40); lay(shade, .50); lay(rest[b.k], 1 - s * .6); lay(stripes[b.k], .96 * s); lay(stripes[b.k], .20 * s, 1); lay(edge[b.k], s); lay(edge[b.k], .22 * s, 1); { const [lx, ly] = glance(b, now()); if (lx || ly) { mg.globalAlpha = 1; mg.globalCompositeOperation = 'source-over'; mg.drawImage(faces, sx, FULL.includes(w0) && !(b.look && b.look.end) ? 0 : i, w, FH, lx, ly, w, FH); } else lay(faces, 1); }
  g.globalAlpha = a; if (Z !== zb) { g.imageSmoothingEnabled = Z % 1 > 0; g.drawImage(mixC, Math.round(x - w * Z / 2), Math.round(y - FLOOR * Z), w * Z, FH * Z); g.imageSmoothingEnabled = false; g.globalAlpha = 1; return; } let from = mixC; if (zb % 1) { midC.width = w * 2 * zb; midC.height = FH * 2 * zb; qg.imageSmoothingEnabled = false; qg.drawImage(mixC, 0, 0, midC.width, midC.height); from = midC; g.imageSmoothingEnabled = true; } g.drawImage(from, Math.round(x - w * zb / 2), Math.round(y - FLOOR * zb), w * zb, FH * zb); g.imageSmoothingEnabled = false; g.globalAlpha = 1; };
const sang = (b, t) => { let l = -9; if (t > b.from) hits(b.k, Math.max(b.from, t - 1.5), t, (e, q) => { l = Math.max(l, q); }); return Math.exp(-(t - l) / .32); };
const pick = (b, t) => {                                       // which face, and how high off its feet, in dots. Twelve pictures a second, like the other buddies
  const c = Math.floor(t * 12 + 1e-6) / 12, n = Math.round((c - Math.floor(b.born * 12) / 12) * 12);
  if (b.state === 'hatch' && !(b.solo && n > 11)) { const N = Math.min(n, 11); return [['wow', 'wow', 'wow1', 'q2', 'q2', 'q3', 'q1', 'cheer', 'cheer', 'cheer', 'cheer', 'cheer'][N], [0, 0, 2, 6, 7, 4, 1, 0, 0, 0, 0, 0][N], 0]; return [['open0', 'open0', 'open1', 'open1', 'open1', 'open1', 'w1', 'w2', 'w2', 'w3', 'w4', 'w4', 'q3', 'q3', 'cheer', 'cheer'][N], [0, 8, 14, 9, 3, 0, 5, 12, 6, 7, 15, 9, 3, 0, 0, 0][N], 0]; }
  if (b.state === 'drop') return ['fall', 0, 0]; if (b.state === 'held' || b.state === 'carry' || b.state === 'fly') return [b.state === 'carry' && t - (touch ? touch.t : 0) > .5 ? 'cheer' : 'wow', 0, 0]; const m = Math.floor((c - b.bump) * 12 + 1e-6); if (m >= 0 && m < 5) return [['q1', 'q3', 'q3', 'q1', 'cheer'][m], [0, 6, 8, 2, 0][m], 0];
  const l = Math.round((c - b.land) * 12); if (l >= 0 && l < 6) return [['q1', 'q1', 'q2', 'q3', 'q3', 'cheer'][l], [0, 0, 9, 5, 1, 0][l], 0]; const h = Math.round((c - b.hop) * 12); if (h >= 0 && h < 6) return [['q1', 'q2', 'q2', 'q3', 'cheer', 'cheer'][h], [0, 9, 13, 7, 1, 0][h], 0];
  let last = null, j = 0; hits(b.k, Math.max(t - 1.4, b.from), t, (e, s) => { last = s; j = LOOPS[b.k].findIndex(q => q === e); }); if (last === null) return ['calm', 0, 0];
  const a = Math.floor((c - Math.floor(last * 12 + 1e-6) / 12) * 12 + .5), big = j === LOOPS[b.k].length - 1 && j > 0, up_ = [0, 4, big ? 9 : 5, 2, 0][Math.min(a, 4)], flash = .18 * Math.exp(-(t - last) / .13);
  if (a < 4) return [(big ? ['q1', 'q3', 'q2', 'q3'] : ['c1', 'c3', 'c2', 'c3'])[a], up_, flash];
  if (a < 9) return ['cheer', 0, 0]; return [Math.floor(t * 12 + b.k * 17) % 41 < 2 ? 'shut' : 'calm', 0, 0];
};
const disc = {}, sun = () => { const V = TALL[shape] / 844, Q = Math.min(1, V * 1.12), [x, y, w] = place(Math.max(bg.width / 390, bg.height / TALL[shape]), 1), k = w / 390; return [(x + (262 - 112 * Q) * k) * z, (y + (250 * V - 54 * Q) * k) * z]; };
const orb = (k, r, x = homeX(), y = homeY()) => { const [sx, sy] = sun(), a = Math.round(Math.atan2(sy - y, sx - x) * 8 / Math.PI) & 15, id = k + '/' + r + '/' + a; if (disc[id]) return disc[id]; const c = document.createElement('canvas'), R2 = 2 * r, n = c.width = c.height = 2 * R2 + 4, q = c.getContext('2d'), ux = Math.cos(a * Math.PI / 8), uy = Math.sin(a * Math.PI / 8);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + .5 - n / 2, dy = y + .5 - n / 2, d = Math.hypot(dx, dy); if (d >= R2) continue; let s = 0; for (let i = 1; i < 6; i++) if (Math.hypot(dx + ux * (i * R2 * .34 - R2 * .1), dy + uy * (i * R2 * .34 - R2 * .1)) < R2 * 1.02) s = i; if (d > R2 - 1.6 && (dx * ux + dy * uy) / d > .1) { q.fillStyle = '#fff2da'; } else q.fillStyle = '#' + BALL[k][Math.min(5, s)]; q.fillRect(x, y, 1, 1); } return disc[id] = c; };
const halo = {}, glow = (x, y, r, col, a) => { let c = halo[col]; if (!c) { c = halo[col] = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), G = q.createRadialGradient(32, 32, 9.6, 32, 32, 32); G.addColorStop(0, '#' + col); G.addColorStop(1, '#' + col + '00'); q.fillStyle = G; q.fillRect(0, 0, 64, 64); } const o = g.globalAlpha; g.globalAlpha = o * clamp(a, 0, 1); g.imageSmoothingEnabled = true; g.drawImage(c, x - r, y - r, 2 * r, 2 * r); g.imageSmoothingEnabled = false; g.globalAlpha = o; };
// how wide a buddy may be drawn right now: the widest picture that fits the ground it has
const poses = t => buds.map(b => { const [f, l] = pick(b, t), free = b.state === 'carry' || b.state === 'fly' || (b.state === 'hatch' && b.air), n = Math.max(1, row.length + (b.state === 'hatch' && b.air ? 1 : 0)), room = free || b.state === 'drop' ? SLOT[Math.min(6, n)] : b.cw + .5, grow = b.state === 'hatch' || b.state === 'drop'; const w = (grow || free || f === 'wow' ? FULL : ANY).find(v => v <= room) || 88; b.up = l; return { b, f: FULL.includes(w) ? f : 'q3', w, up: l, x: free || b.state === 'drop' ? b.ax : b.x * zb, Z: b.state === 'hatch' ? z : b.state === 'drop' && b.h0 ? z + (zb - z) * clamp((b.y - b.h0) / (floorY() - LIFT * zb - b.h0), 0, 1) : zb, y: b.y + (b.state === 'hatch' ? 37 * z : 0) }; });
// a note is the lamp, as in the marble run: it flares on the planet's clouds behind whoever sang softly, then goes dark again. Nothing travels or moves by itself (the owner, 25 Dec 2026: calm at a baseline, colour from hits "way too strong")
const pools = {}, pool = c => { if (pools[c]) return pools[c]; const n = document.createElement('canvas'), q = n.getContext('2d'); n.width = n.height = 128; const G = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 'ff'], [.25, 'c0'], [.6, '50'], [1, '00']]) G.addColorStop(p, '#' + c + a); q.fillStyle = G; q.fillRect(0, 0, 128, 128); return pools[c] = n; };
const light = t => { ug.globalCompositeOperation = 'source-over'; ug.globalAlpha = 1; ug.clearRect(0, 0, lum.width, lum.height); const d = 2 * z, w = lum.width, h = lum.height, L = [];
  for (const b of singers()) hits(b.k, Math.max(b.from, t - 1.8), t, (e, q) => { const s = t - q, v = .5 + Math.min(.5, e[3]); L.push({ c: EC[b.k], s, v, x: (b === ball ? b.x : b.ax) / d, y: (b === ball ? b.y : b.y - 36 * zb) / d, e: Math.exp(-s * 3.6) * v }); });
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.drawImage(bg, 0, 0); if (!L.length && !burst) return; const few = Math.min(1, 1.1 / L.reduce((a, l) => a + l.e, 0)); if (burst && t - burst.t < 1.4) L.push({ c: EC[burst.k], s: 0, v: 1, x: homeX() / d, y: homeY() / d, e: Math.sin(Math.min(1, (t - burst.t) / .16) * Math.PI / 2) * Math.exp(-(t - burst.t) * (snap() ? 5 : 2.4)) * .8 }); ug.globalCompositeOperation = 'lighter';     // many notes share the light, so four buddies never burn the sky out
  for (const l of L) { const p = pool(l.c), r = w * .56; if (l.e > .03) { ug.globalAlpha = .42 * l.e * few; ug.drawImage(p, l.x - r, l.y - r, 2 * r, 2 * r); }
  }
  if (burst) { const q = (t - burst.t - .14) / 1.7; if (!snap() && q > 0 && q < 1) { const r = (22 + 250 * (1 - (1 - q) ** 2)), x = homeX() / d, y = homeY() / d; ug.strokeStyle = '#' + EC[burst.k]; for (const [lw, a] of [[60, .34], [34, .5], [14, .7]]) { ug.lineWidth = lw; ug.globalAlpha = Math.min(1, a * (burst.n > 1 ? 1.35 : 1)) * (1 - q) ** 1.1; ug.beginPath(); ug.arc(x, y, r, 0, 7); ug.stroke(); } } }          // one ring of the buddy's own light, running out over the planet's rim and the ridges
  ug.globalAlpha = 1; ug.globalCompositeOperation = 'destination-in'; ug.drawImage(burst ? calm : mask, 0, 0); ug.globalCompositeOperation = 'destination-out'; ug.globalAlpha = .9; for (const b of buds) { const x = b.ax / d, y = (b.y - 36 * zb) / d, r = 24 * zb / z; ug.drawImage(pool('ffffff'), x - r * 1.4, y - r, r * 2.8, 2 * r); } ug.globalAlpha = 1;   /* the light keeps off the faces, or a lit ridge cuts through a smile */ sg.globalAlpha = .85; sg.drawImage(lum, 0, 0, w * 2, h * 2); sg.globalCompositeOperation = 'lighter'; sg.globalAlpha = .45; sg.drawImage(lum, 0, 0, w * 2, h * 2); };
let shown = [];
// ---------- the signal: four light waves in the buddy's own colours. Off is how far out of step they are, 1 to 0. Lined up they are one wave, and the buddy is standing in it ----------
const SW = 340, SH = 200, sigC = document.createElement('canvas'), q2 = sigC.getContext('2d'), gC = document.createElement('canvas'), gg = gC.getContext('2d'), tC = [0, 1].map(() => document.createElement('canvas')), tg = tC.map(c => c.getContext('2d')); sigC.width = SW; sigC.height = SH;
const haze = document.createElement('canvas'); haze.width = SW + 60; haze.height = SH + 60; { const q = haze.getContext('2d'), d = q.createImageData(haze.width, haze.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.random() ** 1.6 * 255; q.putImageData(d, 0, 0); }
const STEP = [[-1, -.9, .55], [.8, .6, -.38], [-.45, .95, .30], [1, -.35, -.62]];
const signal = (t, b) => {
  const T9 = b.mode === 'breath' ? clamp((t - b.at) / (b.go - b.at), 0, 1) : 0, tight = T9 * T9 * (3 - 2 * T9); const tug = b.hold * Math.min(1, b.off * 2.2), soft = (v, n) => n * Math.tanh(v / n), lx = soft(b.fx, 80), ly = soft(b.fy, 60), bow = x => tug * Math.exp(-(((x - b.px) / 70) ** 2));          // the waves bow towards the finger like strings, and the hazy buddy leans the same way
  const m = b.off, gone = b.mode === 'melt' ? clamp(1 - (t - b.at) / 1.2, 0, 1) : 1, seen = b.seen * gone, M = b.mode === 'melt' ? m + (1 - gone) * .5 : m, beat = sang(b, t), far = clamp(Math.hypot(b.vx, b.vy), 0, 1), X = SW / 2, Y = SH / 2;
  q2.globalCompositeOperation = 'source-over'; q2.globalAlpha = 1; q2.clearRect(0, 0, SW, SH); q2.lineJoin = 'round';
  const G = clamp((1 - M) * 1.35 - .12, 0, 1) * seen;
  // the waves
  q2.globalCompositeOperation = 'lighter'; const cols = BALL[b.k], A = 25 * (.75 + .25 * beat) * (1 - .55 * (1 - M) ** 3) * (1 + .5 * Math.sin(tight * Math.PI)) * (1 - .7 * tight), lit = seen * clamp(M * 2.2 + .18, 0, 1);
  STEP.forEach(([p, h, d], j) => { const pts = [], on = clamp(seen * 5 - j, 0, 1); if (on <= 0) return; const k = .052 * (1 + M * d), ph = M * (p * 2.3 * (.35 + Math.abs(b.vx)) + p * b.vx) - t * 1.7, oy = M * h * (16 + 26 * Math.abs(b.vy)); for (let x = 10; x <= SW - 10; x += 2) { const u = (x - X) / (SW / 2 - 10), env = Math.max(0, 1 - u * u) ** 1.4; pts.push([x, Y + (oy * (1 - u * u * .6) + A * Math.sin((x - X) * k + ph)) * (.15 + .85 * env) * (1 - .35 * bow(x - X)) + ly * bow(x - X), env, x + lx * .6 * tug * Math.sqrt(env)]); }
    const c = '#' + cols[[0, 1, 3, 5][j]], hex = v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0'), grad = q2.createLinearGradient(10, 0, SW - 10, 0), dip = 1 - .97 * clamp(G * 3, 0, 1); for (const [p, v] of [[0, 0], [.16, .75], [.27, 1], [.37, dip], [.63, dip], [.73, 1], [.84, .75], [1, 0]]) grad.addColorStop(p, c + hex(v)); q2.strokeStyle = grad;
    q2.beginPath(); for (const p of pts) q2.lineTo(X + ((pull() ? p[3] : p[0]) - X) * (1 - .52 * tight), p[1]); for (const [w, a] of [[26, .03 + .05 * M], [15, .05 + .07 * M], [8, .13 + .06 * M], [2.4 + 1.8 * M, .86 - .56 * M]]) { q2.lineWidth = w; q2.globalAlpha = a * lit * on; q2.stroke(); } });
  if (M > .05) { q2.globalCompositeOperation = 'destination-out'; q2.globalAlpha = .75 * M; const n = Math.floor(t * 8); q2.drawImage(haze, -((n * 37) % 60), -((n * 23) % 60)); q2.globalAlpha = 1; }          // weak light is grainy light
  q2.globalCompositeOperation = 'source-over';
  // the ghost: the finished buddy, cut into rows that ride the same waves
  if (G > .01) { const W0 = SLOT[Math.min(6, buds.length + 1)], w = W0 + 2 * MG, sx = STRIP[W0], fr = FRAMES.indexOf(beat > .3 ? 'cheer' : 'calm') * FH; gC.width = w; gC.height = FH; for (const [l, a] of [[img, .4], [rest[b.k], 1], [stripes[b.k], .5 * (1 - M) + .3 * beat], [edge[b.k], .5 * (1 - M)]]) { gg.globalAlpha = a; gg.drawImage(l, sx, fr, w, FH, 0, 0, w, FH); } gg.globalAlpha = 1;
    tC.forEach((c, i) => { c.width = w; c.height = FH; const q = tg[i]; q.drawImage(gC, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .75; q.fillStyle = '#' + ['ff4f8e', '3fc8ff'][i]; q.fillRect(0, 0, w, FH); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; });
    const top = Math.round(Y - (FLOOR - 37)), lean = y => tug * lx * .55 * (.45 + .55 * Math.exp(-(((y + top - Y - ly) / 40) ** 2))); for (let y = 12; y < FH - 8; y++) { const wob = Math.sin(y * .11 + t * 1.5) * 26 + Math.sin(y * .31 - t * 1.1) * 9, keep = .5 + .5 * Math.sin(y * .9 + Math.sin(y * 2.7) * 3 + t * 1.3);
      const a = G * (1 - M * .85 * keep); q2.globalCompositeOperation = 'lighter'; if (M > .03) for (let i = 0; i < 2; i++) { q2.globalAlpha = a * .55 * Math.min(1, M * 5); q2.drawImage(tC[i], 0, y, w, 1, Math.round(X - w / 2 + M * (wob + (i ? 1 : -1) * (20 + 34 * b.vx * (i ? 1 : -1))) + lean(y)), Math.round(top + y + M * (i ? 1 : -1) * 16 * b.vy), w, 1); }
      q2.globalCompositeOperation = 'source-over'; q2.globalAlpha = a; q2.drawImage(gC, 0, y, w, 1, Math.round(X - w / 2 + M * wob * .8 + lean(y)), top + y, w, 1); }
    // the face rides the wave in one piece, so it can blur and double but never bend or break
    const F = clamp((1 - M - .52) / .26, 0, 1); if (F > 0) { const fw = Math.sin(37 * .11 + t * 1.5) * 26 + Math.sin(37 * .31 - t * 1.1) * 9; for (const i of [0, 1, 2]) { if (i < 2 && M < .03) continue; const f = i < 2 ? tC[i] : gC, q = i < 2 ? tg[i] : gg; q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, FH); q.drawImage(faces, sx, fr, w, FH, 0, 0, w, FH); if (i < 2) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#' + ['ff7aa8', '7fd8ff'][i]; q.fillRect(0, 0, w, FH); q.globalCompositeOperation = 'source-over'; }
      q2.globalAlpha = F * seen * (i < 2 ? .4 * Math.min(1, M * 5) : 1); q2.drawImage(f, Math.round(X - w / 2 + M * fw * .8 + tug * lx * .45 + (i < 2 ? M * (i ? 1 : -1) * 9 : 0)), Math.round(top + (i < 2 ? M * (i ? 1 : -1) * 3 : 0))); } } q2.globalAlpha = 1; }
  g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.globalAlpha = .30 * seen; const r = 150 * z; g.drawImage(pool('05071a'), b.x - r * 1.2, b.y - r * .75, r * 2.4, r * 1.5); g.globalAlpha = seen * (.10 + .10 * beat + .16 * (1 - M)); g.drawImage(pool(EC[b.k]), b.x - r, b.y - r * .7, 2 * r, 1.4 * r); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  g.drawImage(sigC, Math.round(b.x - X * z), Math.round(b.y - Y * z), SW * z, SH * z);
  if (b.mode === 'tune' && touch) { const R0 = (26 + 10 * far) * P; g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = .22 + .30 * (1 - far); g.drawImage(pool('fff0d8'), touch.x - R0 * 1.7, touch.y - R0 * 1.7, R0 * 3.4, R0 * 3.4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; } };
const answer2 = q => {
  const qr = (q - .14) / 1.7; if (qr > 0 && qr < 1.05) { const R0 = (22 + 250 * (1 - (1 - Math.min(1, qr)) ** 2)) * 2, top = Math.round(bg.height * .50), cx = homeX() / z, cy = homeY() / z, w = 3, amp = 11 * Math.sin(Math.min(1, qr * 1.3) * Math.PI) ** .7;
    for (let x = 0; x < bg.width; x += w) { const at = Math.abs(x - cx); let up = 0; for (const [y, k] of [[bg.height * .58, 1], [bg.height * .74, .6]]) up += k * Math.exp(-(((Math.hypot(at, y - cy) - R0) / 46) ** 2)); up = Math.round(amp * up); if (up > 0) g.drawImage(scene, x, top, w, bg.height - top, x * z, (top - up) * z, w * z, (bg.height - top) * z); } }
  const [sx, sy] = sun(), late = q - .14 - reach(Math.hypot(sx - homeX(), sy - homeY()) / (2 * z)), f = late > 0 ? Math.min(1, late / .10) * Math.exp(-Math.max(0, late - .10) * 1.9) : 0; if (f > .02) { g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (const [r, a] of [[46, .55], [120, .30]]) { g.globalAlpha = a * f; g.drawImage(pool('ffd9b0'), sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); } const [px, py, pr] = globe(), a0 = Math.atan2(sy - py, sx - px), sp = .35 + 1.1 * ease(Math.min(1, late / .9)); g.lineCap = 'round'; g.strokeStyle = '#ffe6c4'; g.lineCap = 'butt'; for (const [w, a] of [[7, .10], [3, .22], [1, .6]]) { g.lineWidth = w * z; for (let i = -14; i < 14; i++) { g.globalAlpha = a * f * (1 - Math.abs((i + .5) / 14)) ** 1.2; g.beginPath(); g.arc(px, py, pr, a0 + sp * i / 14, a0 + sp * (i + 1) / 14); g.stroke(); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; } };
// the planet, for the light that runs along its edge
const globe = () => { const V = TALL[shape] / 844, Q = Math.min(1, V * 1.12), [x, y, w] = place(Math.max(bg.width / 390, bg.height / TALL[shape]), 1), k = w / 390; return [(x + 262 * k) * z, (y + 250 * V * k) * z, 176 * Q * k * z]; };
const ring = q => { if (q > .36) return; const R0 = 92, n = 300, cut = clamp((q - .12) / .22, 0, 1), c = q < .12 ? 'fff6e4' : EC[burst.k], u = Math.max(1, z), X = homeX(), Y = homeY();          // drawn dot by dot on the same grid as the buddy
  g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#' + EC[burst.k]; g.globalAlpha = .16 * (1 - cut) ** 2.5; g.lineWidth = 9 * z; g.beginPath(); g.arc(X, Y, R0 * z, 0, 7); g.stroke(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
  g.fillStyle = '#' + c; g.globalAlpha = 1 - .35 * cut; const seen = new Set(); for (let i = 0; i < n * 2.2; i++) { const a = i / (n * 2.2) * Math.PI * 2, arc = Math.floor(a / (Math.PI * 2) * 34), h = (arc * 53 % 34) / 34; if (cut > 0 && (h < cut || (a / (Math.PI * 2) * 34) % 1 < cut * .6)) continue; const o = cut * 7 * h, x = Math.round(Math.cos(a) * (R0 + o)), y = Math.round(Math.sin(a) * (R0 + o)), id = x * 999 + y; if (seen.has(id)) continue; seen.add(id); g.fillRect(Math.round(X) + x * u, Math.round(Y) + y * u, (cut > .45 ? 1 : 2) * u, (cut > .45 ? 1 : 2) * u); } g.globalAlpha = 1; };
const draw = t => {
  g.imageSmoothingEnabled = false; light(t); g.drawImage(scene, 0, 0, bg.width * z, bg.height * z); if (burst && burst.n > 1) answer2(t - burst.t); lg.clearRect(0, 0, lo.width, lo.height); const u = 2 * z;
  for (const r of rings) { const q = (t - r.t) / .9; if (q >= 0) for (let i = 0; i < 4; i++) { const rad = ((r.big ? 20 : 14) + 62 * ease(q) - i * 9); if (rad > 5) { lg.strokeStyle = '#' + BALL[r.k][i + (i > 1)]; lg.globalAlpha = (1 - q) ** 2 * .34; lg.lineWidth = 2; lg.beginPath(); lg.arc(r.x / u, r.y / u, rad, 0, 7); lg.stroke(); } } }
  lg.globalAlpha = 1;
  g.drawImage(lo, 0, 0, lo.width * u, lo.height * u);
  shown = poses(t); g.imageSmoothingEnabled = true;
  for (const p of shown) { p.sy = p.y - p.up * p.Z; p.s = sang(p.b, t); p.a = p.b.state === 'fly' ? clamp(1 - (t - p.b.at) / .45, 0, 1) : 1; const h = floorY() - p.y, w = (p.w + 46) * zb, on = clamp(1 - h / (120 * zb), 0, 1);          // each stands in its own soft shadow, and the singer lights the ground at its feet
    g.globalAlpha = .55 * p.a; g.drawImage(pool('03050f'), p.x - w * .66, p.sy - 88 * zb, w * 1.32, 104 * zb); if (on > 0 && p.s > .02) { g.globalAlpha = .5 * p.s * on; g.drawImage(pool(EC[p.b.k]), p.x - w * .62, floorY() - 11 * zb, w * 1.24, 28 * zb); } }
  g.globalAlpha = 1; g.imageSmoothingEnabled = false; for (const p of shown) spr(p.b, p.f, p.w, p.x, p.sy, p.b.state === 'hatch' ? 1 : p.s, p.a, p.Z);
  // the world holds its breath: everything but the light in the middle goes dim, and a faint ring is drawn in. At the burst it lets go at once
  const hold = ball && ball.mode === 'breath' ? clamp((t - ball.at) / (ball.go - ball.at), 0, 1) : 0, after = burst ? Math.exp(-(t - burst.t) / .07) : 0, dark = .58 * Math.max(hold * hold * (3 - 2 * hold), after); if (dark > .01) { g.globalAlpha = dark; g.fillStyle = '#04061a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; if (burst) for (const p of shown) if (p.b.state === 'hatch') spr(p.b, p.f, p.w, p.x, p.sy, 1, 1, p.Z); }
  if (hold > 0) { const rad = (150 - 92 * hold ** 1.8) / 2; lg.clearRect(0, 0, lo.width, lo.height); lg.strokeStyle = '#' + EC[ball.k]; for (const [w, a] of [[7, .10], [3, .16], [1, .4]]) { lg.lineWidth = w; lg.globalAlpha = a * Math.sin(Math.min(1, hold * 1.15) * Math.PI * .5) * .9; lg.beginPath(); lg.arc(homeX() / (2 * z), homeY() / (2 * z), rad, 0, 7); lg.stroke(); } lg.globalAlpha = 1; g.drawImage(lo, 0, 0, lo.width * 2 * z, lo.height * 2 * z); }
  if (ball) signal(t, ball);
  if (burst) { if (snap()) ring(t - burst.t); const q0 = (t - burst.t - .14) / 1.1; if (!snap() && q0 > 0 && q0 < 1) { lg.clearRect(0, 0, lo.width, lo.height); const r = 30 + 150 * (1 - (1 - q0) ** 2); lg.strokeStyle = '#' + BALL[burst.k][1]; for (const [w, a] of [[16, .10], [7, .22], [2.5, .7]]) { lg.lineWidth = w; lg.globalAlpha = a * (1 - q0) ** 1.6; lg.beginPath(); lg.arc(homeX() / (2 * z), homeY() / (2 * z), r, 0, 7); lg.stroke(); } lg.globalAlpha = 1; g.drawImage(lo, 0, 0, lo.width * 2 * z, lo.height * 2 * z); }
    const q = t - burst.t, e = Math.sin(Math.min(1, q / .12) * Math.PI / 2) * Math.exp(-q * (snap() ? 6 : 2.7)); if (q > 1.9) burst = null; else if (e > .01) { g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; const r = (128 + 150 * ease(Math.min(1, q / .7))) * z; g.globalAlpha = (snap() ? .66 : .78) * e; g.drawImage(pool('fff0d8'), homeX() - r, homeY() - r * .62, 2 * r, 1.24 * r); g.globalAlpha = .74 * e; g.drawImage(pool(EC[burst.k]), homeX() - r * 1.5, homeY() - r, 3 * r, 2 * r); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; for (const p of shown) if (p.b.state === 'hatch') spr(p.b, p.f, p.w, p.x, p.sy, 1, .6, p.Z); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; } }
};
let prev = 0; const loop = () => { if (out && fake === null) { const t = now(), dt = clamp(t - prev, 0, .05); prev = t; step(t, dt); draw(t); } requestAnimationFrame(loop); };
size(); addEventListener('resize', () => { size(); if (ctx) { if (ball && !touch) { ball.x = homeX(); ball.y = homeY(); } } });
$('go').addEventListener('click', async () => {
  if (ctx) return; $('go').textContent = 'one moment'; ctx = new (window.AudioContext || webkitAudioContext)(); ctx.resume();
  try { await Promise.all([load(), ...[img, shade, faces, ...worlds, ...answers, ...rest, ...stripes, ...edge].map(i => i.decode())]); } catch (_) { ctx.close(); ctx = null; $('go').textContent = 'That did not load. Tap to try again'; return; }
  t0 = ctx.currentTime + .1; done = prev = next = 0; out = earOut(ctx); size(); $('go').remove(); setInterval(pump, 25);
});
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
for (const t of ['touchend', 'pointerup']) addEventListener(t, () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); }, true);
// a little tape grain over the picture, one small tile that hops about
{ const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 192; const d = q.createImageData(192, 192); for (let i = 0; i < d.data.length; i += 4) { const n = Math.random() + Math.random() - 1; d.data[i] = d.data[i + 1] = d.data[i + 2] = n > 0 ? 255 : 0; d.data[i + 3] = Math.abs(n) * 46; } q.putImageData(d, 0, 0); document.querySelector('#grain i').style.background = `url(${c.toDataURL()}) 0 0/128px`; }
Promise.all([...worlds, ...answers].map(i => i.decode())).then(() => { if (!ctx) { size(); g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0, bg.width * z, bg.height * z); } }).catch(() => {});
requestAnimationFrame(loop);
// a switch starts the row afresh, so each try is easy to compare
for (const b of document.querySelectorAll('#sw button')) b.addEventListener('click', () => { const [k, v] = b.dataset.p.split('.'); opt[k] = +v; for (const o of document.querySelectorAll('#sw button')) { const [n, w] = o.dataset.p.split('.'); o.setAttribute('aria-pressed', opt[n] === +w); } if (!ctx) return; for (const q of buds) glide(q.out, 0, .15); buds = []; row = []; burst = null; if (ball) glide(ball.out, 0, .15); ball = null; touch = null; next = now() + .3; });
window.__t = { get touch() { return touch && { ...touch, b: 0 }; }, film(T) { fake = T; }, frame(T, dt) { fake = T; step(T, dt); draw(T); }, opt,  LOOPS, NOTES, note, BODY, get ball() { return ball && { ...ball, out: 0 }; }, get buds() { return row.filter(b => !b.ghost).map(b => ({ k: b.k, state: b.state, x: b.x * zb / P, cw: b.cw * zb / P })); }, get all() { return buds.length; }, get z() { return z; }, get zb() { return zb; }, get P() { return P; }, get W() { return W / P; }, get H() { return H / P; }, get t() { return now(); }, get floor() { return floorY() / P; }, get land() { return landY() / P; }, get ctx() { return ctx; }, get lp() { return ball && ball.out.lp.frequency.value; }, get shown() { return shown.map(p => ({ k: p.b.k, f: p.f, w: p.w * zb / P, x: p.x / P, y: p.sy / P, s: p.b.state })); } };
}
