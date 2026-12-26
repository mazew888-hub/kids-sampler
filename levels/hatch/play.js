// Echo Pop, a sample: making a buddy on purpose. A found loop waits as a ball of colour.
// Pull it down among the others and it opens where you put it, or hold it still until it hatches.
// The buddies stand side by side along the bottom and squeeze up to make room.
// Left alone, it melts away. Pick a buddy up to move it along the row, throw it sideways to be rid of it.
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
const BAR = 2, WAIT = 5 * BAR, HOLD_FROM = .22, HOLD = 1.15, ROOM = 6;
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d'), lo = document.createElement('canvas'), lg = lo.getContext('2d'), bg = document.createElement('canvas');
// black glass, in layers: the black body, the shade behind the face, then for each loop its picture at rest, its stripes of light and its bright edge, and the face on top
const pic = n => { const i = new Image(); i.src = n; return i; }, img = pic('body.png'), shade = pic('shade.png'), faces = pic('face.png'), six = n => [0, 1, 2, 3, 4, 5].map(k => pic(`${n}${k}.png`)), rest = six('r'), stripes = six('s'), edge = six('e'), TALL = [844, 694, 561], worlds = TALL.map(h => pic(`world-${h}.jpg`)), answers = TALL.map(h => pic(`answer-${h}.png`));   // the shared world, drawn for three screen shapes: how it looks at rest, and how strongly each spot answers a light
const EC = ['ff68a0', 'ff9654', '54b0ff', '46e0c4', 'ffcc60', 'be80ff'];
let W = 0, H = 0, P = 1, z = 1, zb = 1, RW = 390, row = [], gap = null, ctx = null, out = null, t0 = 0, done = 0, bufs = {}, ball = null, buds = [], next = 0, turn = 0, rings = [], drops = [], touch = null, fake = null;
const now = () => fake !== null ? fake : ctx ? ctx.currentTime - t0 : 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = q => 1 - (1 - q) ** 3;

// ---------- sizes: a buddy is always a whole number of screen pixels per dot, or its face would break ----------
let shape = 0, world = worlds[0], answer = answers[0]; const mask = document.createElement('canvas'), lum = document.createElement('canvas'), ug = lum.getContext('2d'), shapeOf = () => { const a = bg.height / bg.width * 390; let j = 0; TALL.forEach((h, i) => { if (Math.abs(h - a) < Math.abs(TALL[j] - a)) j = i; }); return j; }, scene = document.createElement('canvas'), sg = scene.getContext('2d'), place = (k, d) => [(bg.width - 390 * k) / 2, bg.height - TALL[shape] * k, 390 * k, TALL[shape] * k].map(v => Math.round(v / d));
const size = () => {
  P = Math.min(3, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * P); H = cv.height = Math.round(r.height * P);
  z = Math.max(1, Math.floor(W * .98 / 350)); zb = Math.max(.5, Math.floor(W / 548 * 2) / 2); RW = Math.floor(W / zb); lo.width = Math.ceil(W / (2 * z)); lo.height = Math.ceil(H / (2 * z));
  bg.width = Math.ceil(W / z); bg.height = Math.ceil(H / z); shape = shapeOf(); world = worlds[shape]; answer = answers[shape]; const b = bg.getContext('2d'); b.fillStyle = '#06080f'; b.fillRect(0, 0, bg.width, bg.height); if (world.naturalWidth) { const k = Math.max(bg.width / 390, bg.height / TALL[shape]); b.imageSmoothingEnabled = k !== 1; b.drawImage(world, ...place(k, 1)); scene.width = bg.width; scene.height = bg.height; mask.width = lum.width = Math.ceil(bg.width / 2); mask.height = lum.height = Math.ceil(bg.height / 2); if (answer.naturalWidth) mask.getContext('2d').drawImage(answer, ...place(k, 2)); }
  const d = b.getImageData(0, 0, bg.width, bg.height); for (let i = 0, s = 7; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const n = (s % 9) - 4; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } b.putImageData(d, 0, 0);
};
const homeX = () => W / 2, homeY = () => H * .2, floorY = () => H - Math.max(40 * P, 14 * z), R = () => 38 * z, landY = () => floorY() - 37 * zb;

// ---------- sound ----------
const NOTES = { m: [75, 78], n: [52, 55, 60, 64, 67], c: [48], v: [72, 78], p: [60, 63, 66], h: [72, 79] };
const load = () => Promise.all(Object.entries(NOTES).flatMap(([k, l]) => l.map(async m => {
  const r = await fetch(`../sounds/${k}${m}.mp3`); if (!r.ok) throw 0; let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 10);
  if (h[0] === 73 && h[1] === 68 && h[2] === 51) b = b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9]));                       // Safari trips over the tag at the front of an mp3
  (bufs[k] ||= {})[m] = await ctx.decodeAudioData(b); })));
const note = ([, k, m, v], at, to) => { let r = null; for (const n in bufs[k]) if (r === null || Math.abs(n - m) < Math.abs(r - m)) r = +n; if (r === null) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = bufs[k][r]; s.playbackRate.value = 2 ** ((m - r) / 12); a.gain.value = v; s.connect(a); a.connect(to); s.start(Math.max(at, ctx.currentTime)); };
const voice = v => { const n = ctx.createGain(); n.gain.value = v; n.connect(out); return n; }, glide = (n, v, s) => { n.gain.cancelScheduledValues(ctx.currentTime); n.gain.setTargetAtTime(v, ctx.currentTime, s); };
const singers = () => [...(ball && ball.mode !== 'melt' ? [ball] : []), ...buds.filter(b => b.state !== 'fly')];
const hits = (k, a, b, f) => { for (let n = Math.floor(a / BAR); n <= Math.floor(b / BAR); n++) for (const e of LOOPS[k]) { const t = n * BAR + e[0]; if (t >= a && t < b) f(e, t); } };
const pump = () => { if (!ctx || ctx.state !== 'running') return; const a = done, b = now() + .14; if (b <= a) return; done = b; for (const s of singers()) hits(s.k, Math.max(a, s.from), b, (e, t) => { note(e, t + t0, s.out); if (s === ball && t < s.from + BAR) drops.push({ k: s.k, t, i: s.n++, x: ((s.n * 37) % 100 / 100 - .5) * W * .5 }); }); };

// ---------- the ball: comes together, waits, melts ----------
const arrive = () => { const used = new Set(buds.map(b => b.k)); while (used.has(turn % 6)) turn++; const k = turn++ % 6, from = Math.ceil((now() + .2) / BAR) * BAR; ball = { k, from, n: 0, all: LOOPS[k].length, mode: 'gather', x: homeX(), y: homeY(), v: 0, since: from + BAR, swell: 0, nudge: -9, out: voice(.45) }; };
const birth = (x, y, air) => { const b = { k: ball.k, from: ball.from, out: ball.out, state: 'hatch', born: now(), air, ax: x, y, x: 0, v: 0, cw: 0, up: 0, hop: -9, land: -9, bump: -9 };
  if (!air) { b.x = gap.x; b.cw = gap.cw; b.v = gap.v; row[row.indexOf(gap)] = b; gap = null; wave(b, 0); }
  glide(b.out, 1, .05); buds.push(b); rings.push({ k: ball.k, x, y, t: now(), big: 1 }); ball = null; next = now() + BAR; touch = touch && touch.what === 'ball' ? null : touch; };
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
  if (ball && ['wait', 'home', 'gather'].includes(ball.mode) && ball.n && Math.hypot(x - ball.x, y - ball.y) < Math.max(R() * 1.5, 44 * P)) { touch = { id: e.pointerId, what: 'ball', x0: x, y0: y, bx: ball.x, by: ball.y, x, y, t: now() }; ball.mode = 'hold'; return; }
  const b = row.find(b => !b.ghost && b.state === 'sit' && y > floorY() - (BODY + 12) * zb && y < floorY() + 14 * zb && Math.abs(x / zb - b.x) < b.cw / 2 + 2);          // a finger is fatter than a buddy, so there is a little give above and below
  touch = b ? { id: e.pointerId, what: 'bud', b, x0: x, y0: y, x, y, t: now(), px: x, py: y, pt: e.timeStamp, vx: 0, vy: 0, gx: b.x * zb - x } : { id: e.pointerId, what: 'none' }; if (b) { b.state = 'held'; b.ax = b.x * zb; }
});
cv.addEventListener('pointermove', e => {
  if (!touch || touch.id !== e.pointerId) return; const [x, y] = at(e); touch.x = x; touch.y = y;
  if (touch.what === 'ball' && ball) { const dx = x - touch.x0, dy = y - touch.y0; if (ball.mode === 'hold' && (dy > 8 * P || Math.hypot(dx, dy) > 16 * P)) ball.mode = 'pull'; }          // once it moves it is a pull, and a pull never hatches in the air
  if (touch.what === 'bud') { const dt = Math.max(1, e.timeStamp - touch.pt), b = touch.b; touch.vx = touch.vx * .5 + (x - touch.px) / dt / P * .5; touch.vy = touch.vy * .5 + (y - touch.py) / dt / P * .5; touch.px = x; touch.py = y; touch.pt = e.timeStamp; if (b.state === 'held' && Math.hypot(x - touch.x0, y - touch.y0) > 10 * P) { b.state = 'carry'; b.rise = 0; } }
});
const up = e => {
  if (!touch || touch.id !== e.pointerId) return; const q = touch; touch = null;
  if (q.what === 'ball' && ball) { if (ball.mode === 'pull' && (ball.y - homeY()) / (landY() - homeY()) > .3 && e.type === 'pointerup') { ball.mode = 'fall'; ball.v = 0; } else { if (ball.mode === 'hold' && now() - q.t < .3) ball.nudge = now(); ball.mode = 'home'; ball.since = now(); } }
  if (q.what === 'bud') { const b = q.b, side = e.type === 'pointerup' && b.state === 'carry' && ((e.timeStamp - q.pt < 140 && Math.abs(q.vx) > .45 && Math.abs(q.vx) > Math.abs(q.vy)) || q.x < 14 * P || q.x > W - 14 * P);          // only sideways sends one off: a fast throw, or carried to the edge of the screen. Up is the marble run's wipe, so up just puts it back in its seat
    if (side) { b.state = 'fly'; b.at = now(); b.vx = Math.sign(Math.abs(q.vx) > .1 ? q.vx : q.x - W / 2) * Math.max(1.4 * W, Math.abs(q.vx) * 1000 * P); b.vy = Math.min(-.35 * H, q.vy * 1000 * P); glide(b.out, 0, .18); row.splice(row.indexOf(b), 1); next = Math.max(next, now() + BAR); }
    else if (b.state === 'carry') { b.state = 'drop'; b.fv = 0; } else { b.state = 'sit'; b.hop = now(); wave(b, .1); } }
};
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, up);

// ---------- every frame ----------
// carried past a neighbour: the neighbour steps across into the room left behind
const reseat = (b, x) => { const i = row.indexOf(b), l = row[i - 1], r = row[i + 1], X = x / zb; if (r && X > r.x) { row[i] = r; row[i + 1] = b; b.cw = 0; b.v = 0; b.x = r.x + r.cw / 2 + GAP; } else if (l && X < l.x) { row[i] = l; row[i - 1] = b; b.cw = 0; b.v = 0; b.x = l.x - l.cw / 2 - GAP; } };
const ready = () => gap && gap.cw >= 76;
const step = (t, dt) => {
  // a ball coming down opens a gap where it is about to land, before it gets there
  const near = ball && (ball.mode === 'fall' || (ball.mode === 'pull' && ball.y > floorY() - 190 * zb)); if (near && !gap) { gap = { ghost: 1 }; squeezeIn(gap, ball.x); } else if (near && ball.mode === 'pull') reseat(gap, ball.x); else if (!near && gap) { row.splice(row.indexOf(gap), 1); gap = null; }
  if (!ball && t > next && buds.length < ROOM && !buds.some(b => b.state !== 'sit')) arrive();
  if (ball) { const b = ball, k = 1 - Math.exp(-dt * 14);
    if (b.mode === 'gather' && t > b.since) b.mode = 'wait';
    if (b.mode === 'hold' && t - touch.t > HOLD_FROM + HOLD) { b.swell = 1; birth(b.x, b.y, true); return; }
    b.swell += ((b.mode === 'hold' ? clamp((t - touch.t - HOLD_FROM) / HOLD, 0, 1) : 0) - b.swell) * k;
    if (b.mode === 'pull') { const tx = clamp(touch.bx + touch.x - touch.x0, 30 * z, W - 30 * z), ty = clamp(touch.by + touch.y - touch.y0, homeY() - 26 * P, landY()), y0 = b.y; b.x += (tx - b.x) * (1 - Math.exp(-dt * 24)); b.y += (ty - b.y) * (1 - Math.exp(-dt * 24)); b.v = (b.y - y0) / Math.max(dt, .001); if (b.y > landY() - 5 * z && ready()) { birth(gap.x * zb, landY(), false); return; } }
    if (b.mode === 'fall') { b.v += 9 * H * dt; b.y = Math.min(landY(), b.y + b.v * dt); if (gap) b.x += (gap.x * zb - b.x) * k; if (b.y >= landY() && ready()) { birth(gap.x * zb, landY(), false); return; } }
    if (b.mode === 'home') { b.x += (homeX() - b.x) * k; b.y += (homeY() - b.y) * k; b.v = 0; if (Math.abs(b.y - homeY()) < P) b.mode = 'wait'; }
    if (b.mode === 'wait') { if (t - b.since > WAIT) melt(); else if ((t - b.since) % (2 * BAR) > 2 * BAR - dt * 1.01 || (t - b.since > BAR && b.nudge < b.since)) b.nudge = t; }
    if (b.mode === 'melt' && t - b.at > 1.3) { ball = null; next = t + .4; } }
  shove(dt);
  for (const b of buds) { const f = floorY();
    if (b.state === 'hatch') { if (!b.air) { b.y = f; b.ax = b.x * zb; } if ((t - b.born) * 12 > 15) { if (b.air) { b.state = 'drop'; b.fv = 0; b.y += 37 * zb; squeezeIn(b, b.ax); } else b.state = 'sit'; } }
    else if (b.state === 'drop') { b.fv += 9 * H * dt; b.ax += (b.x * zb - b.ax) * (1 - Math.exp(-dt * 20)); const low = f - (b.cw >= SLOT[row.length] - 1 && Math.abs(b.ax - b.x * zb) < 2 * zb ? 0 : LIFT * zb); b.y = Math.min(Math.max(low, b.y), b.y + b.fv * dt); if (b.y >= f) { b.y = f; b.ax = b.x * zb; b.state = 'sit'; b.land = t; wave(b, .02); } }
    else if (b.state === 'carry' && touch) { b.rise = Math.min(1, b.rise + dt / .09); b.y = Math.min(f - LIFT * zb * b.rise, f + touch.y - touch.y0); if (f - b.y >= (LIFT - 6) * zb) { b.ax += (touch.x + touch.gx - b.ax) * (1 - Math.exp(-dt * 30)); reseat(b, b.ax); } }          // up first, then along, so nobody is pushed through anybody
    else if (b.state === 'fly') { if (f - b.y >= (LIFT - 6) * zb) b.ax += b.vx * dt; b.y += Math.min(b.vy, f - b.y < LIFT * zb ? -1.2 * H : 0) * dt; if (t - b.at > .5) { b.gone = 1; } }
    else { b.y = f; b.ax = b.x * zb; } }
  buds = buds.filter(b => !b.gone); rings = rings.filter(r => t - r.t < .9); drops = drops.filter(d => t - d.t < .5);
};
const mixC = document.createElement('canvas'), mg = mixC.getContext('2d'), midC = document.createElement('canvas'), qg = midC.getContext('2d'); mixC.height = FH;      // a buddy is mixed small, dot for dot, then put on the screen once
const spr = (b, name, w0, x, y, s, a) => {                       // s: how freshly this buddy sang, 1 on the note and falling away. Resting ones keep their own colours, turned down; the singer burns
  const i = STRIP[w0] === undefined ? 0 : FULL.includes(w0) ? FRAMES.indexOf(name) * FH : 0, sx = STRIP[w0], w = w0 + 2 * MG, lay = (m, a, light) => { if (a <= .01) return; mg.globalAlpha = Math.min(1, a); mg.globalCompositeOperation = light ? 'lighter' : 'source-over'; mg.drawImage(m, sx, i, w, FH, 0, 0, w, FH); };
  mixC.width = w; lay(img, .40); lay(shade, .50); lay(rest[b.k], 1 - s * .6); lay(stripes[b.k], .96 * s); lay(stripes[b.k], .20 * s, 1); lay(edge[b.k], s); lay(edge[b.k], .22 * s, 1); lay(faces, 1);
  g.globalAlpha = a; let from = mixC; if (zb % 1) { midC.width = w * 2 * zb; midC.height = FH * 2 * zb; qg.imageSmoothingEnabled = false; qg.drawImage(mixC, 0, 0, midC.width, midC.height); from = midC; g.imageSmoothingEnabled = true; } g.drawImage(from, Math.round(x - w * zb / 2), Math.round(y - FLOOR * zb), w * zb, FH * zb); g.imageSmoothingEnabled = false; g.globalAlpha = 1; };
const sang = (b, t) => { let l = -9; if (t > b.from) hits(b.k, Math.max(b.from, t - 1.5), t, (e, q) => { l = Math.max(l, q); }); return Math.exp(-(t - l) / .32); };
const pick = (b, t) => {                                       // which face, and how high off its feet, in dots. Twelve pictures a second, like the other buddies
  const c = Math.floor(t * 12 + 1e-6) / 12, n = Math.round((c - Math.floor(b.born * 12) / 12) * 12);
  if (b.state === 'hatch') { const N = Math.min(n, 15); return [['open0', 'open0', 'open1', 'open1', 'open1', 'open1', 'w1', 'w2', 'w2', 'w3', 'w4', 'w4', 'q3', 'q3', 'cheer', 'cheer'][N], [0, 8, 14, 9, 3, 0, 5, 12, 6, 7, 15, 9, 3, 0, 0, 0][N], 0]; }
  if (b.state === 'drop') return ['fall', 0, 0]; if (b.state === 'held' || b.state === 'carry' || b.state === 'fly') return [b.state === 'carry' && t - (touch ? touch.t : 0) > .5 ? 'cheer' : 'wow', 0, 0]; const m = Math.floor((c - b.bump) * 12 + 1e-6); if (m >= 0 && m < 5) return [['q1', 'q3', 'q3', 'q1', 'cheer'][m], [0, 6, 8, 2, 0][m], 0];
  const l = Math.round((c - b.land) * 12); if (l >= 0 && l < 6) return [['q1', 'q1', 'q2', 'q3', 'q3', 'cheer'][l], [0, 0, 9, 5, 1, 0][l], 0]; const h = Math.round((c - b.hop) * 12); if (h >= 0 && h < 6) return [['q1', 'q2', 'q2', 'q3', 'cheer', 'cheer'][h], [0, 9, 13, 7, 1, 0][h], 0];
  let last = null, j = 0; hits(b.k, Math.max(t - 1.4, b.from), t, (e, s) => { last = s; j = LOOPS[b.k].findIndex(q => q === e); }); if (last === null) return ['calm', 0, 0];
  const a = Math.floor((c - Math.floor(last * 12 + 1e-6) / 12) * 12 + .5), big = j === LOOPS[b.k].length - 1 && j > 0, up_ = [0, 4, big ? 9 : 5, 2, 0][Math.min(a, 4)], flash = .18 * Math.exp(-(t - last) / .13);
  if (a < 4) return [(big ? ['q1', 'q3', 'q2', 'q3'] : ['c1', 'c3', 'c2', 'c3'])[a], up_, flash];
  if (ball && (ball.mode === 'pull' || ball.mode === 'fall')) return ['wow', 0, 0]; if (a < 9) return ['cheer', 0, 0]; return [Math.floor(t * 12 + b.k * 17) % 41 < 2 ? 'shut' : 'calm', 0, 0];
};
const disc = {}, sun = () => { const V = TALL[shape] / 844, Q = Math.min(1, V * 1.12), [x, y, w] = place(Math.max(bg.width / 390, bg.height / TALL[shape]), 1), k = w / 390; return [(x + (262 - 112 * Q) * k) * z, (y + (250 * V - 54 * Q) * k) * z]; };
const orb = (k, r, x = homeX(), y = homeY()) => { const [sx, sy] = sun(), a = Math.round(Math.atan2(sy - y, sx - x) * 8 / Math.PI) & 15, id = k + '/' + r + '/' + a; if (disc[id]) return disc[id]; const c = document.createElement('canvas'), R2 = 2 * r, n = c.width = c.height = 2 * R2 + 4, q = c.getContext('2d'), ux = Math.cos(a * Math.PI / 8), uy = Math.sin(a * Math.PI / 8);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + .5 - n / 2, dy = y + .5 - n / 2, d = Math.hypot(dx, dy); if (d >= R2) continue; let s = 0; for (let i = 1; i < 6; i++) if (Math.hypot(dx + ux * (i * R2 * .34 - R2 * .1), dy + uy * (i * R2 * .34 - R2 * .1)) < R2 * 1.02) s = i; if (d > R2 - 1.6 && (dx * ux + dy * uy) / d > .1) { q.fillStyle = '#fff2da'; } else q.fillStyle = '#' + BALL[k][Math.min(5, s)]; q.fillRect(x, y, 1, 1); } return disc[id] = c; };
const halo = {}, glow = (x, y, r, col, a) => { let c = halo[col]; if (!c) { c = halo[col] = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), G = q.createRadialGradient(32, 32, 9.6, 32, 32, 32); G.addColorStop(0, '#' + col); G.addColorStop(1, '#' + col + '00'); q.fillStyle = G; q.fillRect(0, 0, 64, 64); } const o = g.globalAlpha; g.globalAlpha = o * clamp(a, 0, 1); g.imageSmoothingEnabled = true; g.drawImage(c, x - r, y - r, 2 * r, 2 * r); g.imageSmoothingEnabled = false; g.globalAlpha = o; };
// how wide a buddy may be drawn right now: the widest picture that fits the ground it has
const poses = t => buds.map(b => { const [f, l] = pick(b, t), free = b.state === 'carry' || b.state === 'fly' || (b.state === 'hatch' && b.air), n = Math.max(1, row.length + (b.state === 'hatch' && b.air ? 1 : 0)), room = free || b.state === 'drop' ? SLOT[Math.min(6, n)] : b.cw + .5, grow = b.state === 'hatch' || b.state === 'drop'; const w = (grow || free || f === 'wow' ? FULL : ANY).find(v => v <= room) || 88; b.up = l; return { b, f: FULL.includes(w) ? f : 'q3', w, up: l, x: free || b.state === 'drop' ? b.ax : b.x * zb, y: b.y + (b.air && b.state === 'hatch' ? 37 * zb : 0) }; });
// a note is the lamp, as in the marble run: it flares on the planet's clouds behind whoever sang softly, then goes dark again. Nothing travels or moves by itself (the owner, 25 Dec 2026: calm at a baseline, colour from hits "way too strong")
const pools = {}, pool = c => { if (pools[c]) return pools[c]; const n = document.createElement('canvas'), q = n.getContext('2d'); n.width = n.height = 128; const G = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 'ff'], [.25, 'c0'], [.6, '50'], [1, '00']]) G.addColorStop(p, '#' + c + a); q.fillStyle = G; q.fillRect(0, 0, 128, 128); return pools[c] = n; };
const light = t => { ug.globalCompositeOperation = 'source-over'; ug.globalAlpha = 1; ug.clearRect(0, 0, lum.width, lum.height); const d = 2 * z, w = lum.width, h = lum.height, L = [];
  for (const b of singers()) hits(b.k, Math.max(b.from, t - 1.8), t, (e, q) => { const s = t - q, v = .5 + Math.min(.5, e[3]); L.push({ c: EC[b.k], s, v, x: (b === ball ? b.x : b.ax) / d, y: (b === ball ? b.y : b.y - 36 * zb) / d, e: Math.exp(-s * 3.6) * v }); });
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.drawImage(bg, 0, 0); if (!L.length) return; const few = Math.min(1, 1.1 / L.reduce((a, l) => a + l.e, 0)); ug.globalCompositeOperation = 'lighter';     // many notes share the light, so four buddies never burn the sky out
  for (const l of L) { const p = pool(l.c), r = w * .56; if (l.e > .03) { ug.globalAlpha = .42 * l.e * few; ug.drawImage(p, l.x - r, l.y - r, 2 * r, 2 * r); }
  }
  ug.globalAlpha = 1; ug.globalCompositeOperation = 'destination-in'; ug.drawImage(mask, 0, 0); ug.globalCompositeOperation = 'destination-out'; ug.globalAlpha = .9; for (const b of buds) { const x = b.ax / d, y = (b.y - 36 * zb) / d, r = 24 * zb / z; ug.drawImage(pool('ffffff'), x - r * 1.4, y - r, r * 2.8, 2 * r); } ug.globalAlpha = 1;   /* the light keeps off the faces, or a lit ridge cuts through a smile */ sg.globalAlpha = .85; sg.drawImage(lum, 0, 0, w * 2, h * 2); sg.globalCompositeOperation = 'lighter'; sg.globalAlpha = .45; sg.drawImage(lum, 0, 0, w * 2, h * 2); };
let shown = [];
const draw = t => {
  g.imageSmoothingEnabled = false; light(t); g.drawImage(scene, 0, 0, bg.width * z, bg.height * z); lg.clearRect(0, 0, lo.width, lo.height); const u = 2 * z;
  for (const r of rings) { const q = (t - r.t) / .9; if (q >= 0) for (let i = 0; i < 4; i++) { const rad = ((r.big ? 20 : 14) + 62 * ease(q) - i * 9); if (rad > 5) { lg.strokeStyle = '#' + BALL[r.k][i + (i > 1)]; lg.globalAlpha = (1 - q) ** 2 * .34; lg.lineWidth = 2; lg.beginPath(); lg.arc(r.x / u, r.y / u, rad, 0, 7); lg.stroke(); } } }
  lg.globalAlpha = 1;
  if (ball && ball.mode === 'melt') { const q = (t - ball.at) / 1.3; for (let i = 0; i < 4; i++) { lg.strokeStyle = '#' + BALL[ball.k][i]; lg.globalAlpha = (1 - q) * .5; lg.lineWidth = 4; lg.beginPath(); lg.arc(ball.x / u, ball.y / u - 14 * q, Math.max(1, (19 - i * 4.6) * (1 + 1.5 * q)), 0, 7); lg.stroke(); } lg.globalAlpha = 1; }
  g.drawImage(lo, 0, 0, lo.width * u, lo.height * u);
  shown = poses(t); g.imageSmoothingEnabled = true;
  for (const p of shown) { p.sy = p.y - p.up * zb; p.s = sang(p.b, t); p.a = p.b.state === 'fly' ? clamp(1 - (t - p.b.at) / .45, 0, 1) : 1; const h = floorY() - p.y, w = (p.w + 46) * zb, on = clamp(1 - h / (120 * zb), 0, 1);          // each stands in its own soft shadow, and the singer lights the ground at its feet
    g.globalAlpha = .55 * p.a; g.drawImage(pool('03050f'), p.x - w * .66, p.sy - 88 * zb, w * 1.32, 104 * zb); if (on > 0 && p.s > .02) { g.globalAlpha = .5 * p.s * on; g.drawImage(pool(EC[p.b.k]), p.x - w * .62, floorY() - 11 * zb, w * 1.24, 28 * zb); } }
  g.globalAlpha = 1; g.imageSmoothingEnabled = false; for (const p of shown) spr(p.b, p.f, p.w, p.x, p.sy, p.s, p.a);
  for (const d of drops) { const q = (t - d.t + .28) / .28; if (q >= 0 && q < 1.0 && ball) { const o = orb(ball.k, 6), w = o.width * z; g.drawImage(o, Math.round(homeX() + d.x * (1 - q) - w / 2), Math.round(homeY() * q - w / 2), w, w); } }
  if (ball) { const b = ball, in_ = b.mode === 'gather' || t < b.since ? LOOPS[b.k].filter(e => b.from + e[0] <= t).length / b.all : 1, beat = (() => { let l = -9; hits(b.k, Math.max(b.from, t - 1), t, (e, s) => { l = s; }); return Math.exp(-(t - l) / .12); })();
    if (in_ > 0) { const rr = Math.max(4, Math.round((9 + 10 * Math.min(1, in_)) * (1 + .22 * b.swell) + beat * 1.4)), o = orb(b.k, rr, b.x, b.y), nq = (t - b.nudge) / .7, dip = nq > 0 && nq < 1 ? Math.sin(nq * Math.PI) ** 2 * 34 * P : 0, sy = 1 + clamp(Math.abs(b.v || 0) / H * .12, 0, .28), fade = b.mode === 'melt' ? clamp(1 - (t - b.at) / .3, 0, 1) : 1, w = o.width * z, h = w * sy, y = b.y + dip + Math.sin(t * 1.6) * 3 * P;
      g.globalAlpha = fade; glow(b.x, y, w * 1.05, BALL[b.k][1], .16 + .14 * beat); if (dip > 2) { g.globalAlpha = .25; g.drawImage(o, Math.round(b.x - w / 2), Math.round(y - dip * .6 - h / 2), w, h); } g.globalAlpha = fade; g.drawImage(o, Math.round(b.x - w / 2), Math.round(y - h / 2), w, h); g.globalAlpha = 1;
      if (b.mode === 'hold' && touch && t - touch.t > HOLD_FROM) { const q = clamp((t - touch.t - HOLD_FROM) / HOLD, 0, 1), rad = rr + 6; g.save(); g.translate(Math.round(b.x), Math.round(y)); for (let i = -rad - 2; i <= rad + 2; i++) for (let j = -rad - 2; j <= rad + 2; j++) { const d = Math.hypot(i, j); if (d < rad - 1 || d >= rad + 1) continue; g.fillStyle = (Math.atan2(i, -j) / 2 / Math.PI + 1) % 1 <= q ? '#fff6e2' : '#fff6e238'; g.fillRect(i * u - z, j * u - z, u, u); } g.restore(); } } }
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
window.__t = { LOOPS, NOTES, note, BODY, get ball() { return ball && { ...ball, out: 0 }; }, get buds() { return row.filter(b => !b.ghost).map(b => ({ k: b.k, state: b.state, x: b.x * zb / P, cw: b.cw * zb / P })); }, get all() { return buds.length; }, get z() { return z; }, get zb() { return zb; }, get P() { return P; }, get W() { return W / P; }, get H() { return H / P; }, get t() { return now(); }, get floor() { return floorY() / P; }, get land() { return landY() / P; }, get ctx() { return ctx; }, get shown() { return shown.map(p => ({ k: p.b.k, f: p.f, w: p.w * zb / P, x: p.x / P, y: p.sy / P, s: p.b.state })); } };
}
