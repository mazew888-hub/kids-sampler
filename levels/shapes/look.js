// What you see. One rule: a note is a shape, and whatever changes the sound changes the shape in the same way.
{
const $ = i => document.getElementById(i), CREAM = '#f3ddb4';
const HUE = { 0: [255, 84, 96], 2: [255, 148, 66], 4: [250, 206, 74], 5: [120, 214, 92], 7: [62, 206, 200], 9: [138, 122, 246], 11: [246, 122, 190] };
const hue = m => HUE[m % 12] || HUE[(m + 11) % 12];
let ctx = null, lab = null, want = { shape: .5, stuff: 0, bounce: false, bloom: false, crowd: false }, frozenOn = false;
const recent = [];                                  // what was just played, for Freeze

// ---------- little pictures ----------
const ART = {
  box: ['..1......1..', '.111..11..1.', '..1...11.11.', '..1..1...1..', '............', '111111111111', '111111111111', '.1111111111.', '.111....111.', '.1111111111.', '.1111111111.', '............'],
  stuff: ['....1111....', '...111111...', '...1....1...', '....1111....', '.....11.....', '....111.....', '.....11.....', '.....111....', '.....11.....', '....111.....', '.....11.....', '.....1......'],
  rubber: ['............', '............', '..11111111..', '.1111111111.', '.1111111111.', '.11......11.', '.1111111111.', '.1111111111.', '.1111111111.', '..11111111..', '............', '............'],
  paper: ['..111111....', '..1111111...', '..11111111..', '..1....111..', '..11111111..', '..1.....11..', '..11111111..', '..1.....11..', '..11111111..', '..1...1111..', '..11111111..', '............'],
  bounce: ['............', '.111........', '11111.......', '11111.......', '11111..11...', '.111..1111..', '......1111..', '.......11...', '..........11', '..........11', '............', '111111111111'],
  bloom: ['....1111....', '....1111....', '.11.1111.11.', '1111.11.1111', '1111....1111', '.111....111.', '....1..1....', '..111..111..', '.1111..1111.', '.111....111.', '.....11.....', '.....11.....'],
  crowd: ['.....11.....', '....1111....', '....1111....', '.11..11..11.', '1111....1111', '1111.11.1111', '.11.1111.11.', '....1111....', '.11..11..11.', '1111....1111', '1111....1111', '.11......11.'],
  freeze: ['.....11.....', '..1..11..1..', '...1.11.1...', '....1111....', '.1...11...1.', '111111111111', '111111111111', '.1...11...1.', '....1111....', '...1.11.1...', '..1..11..1..', '.....11.....'],
  shape: ['.....11.....', '.....11.....', '....1111....', '111111111111', '.1111111111.', '..11111111..', '..11111111..', '..11111111..', '.1111111111.', '.111....111.', '.1........1.', '............'],
};
const pic = (c, art, col) => { c.width = c.height = 12; const g = c.getContext('2d'); g.fillStyle = col; art.forEach((r, y) => [...r].forEach((v, x) => v === '1' && g.fillRect(x, y, 1, 1))); };
const STUFFS = ['STUFF', 'SCREW', 'RUBBER', 'PAPER'], STUFFART = ['box', 'stuff', 'rubber', 'paper'];

// ---------- a shape: how far its edge is from the middle, all the way round ----------
const EDGE = new Float32Array(256);
const edge = (s, spin, wob) => { for (let i = 0; i < 256; i++) { const a = i / 256 * 2 * Math.PI, k = Math.max(0, s * 2 - 1), r = 1 - Math.min(1, s * 2);
  const tri = 1 - Math.abs(((a + spin) / (2 * Math.PI) * 7 % 1 + 1) % 1 * 2 - 1);
  const soft = 1 + r * (.17 * Math.sin(2 * a + wob) + .1 * Math.sin(3 * a - wob * 1.3));
  EDGE[i] = soft * (1 - k) + k * (.42 + .95 * tri ** 1.6); } };

const sky = $('sky'), sx = sky.getContext('2d'); let W = 0, H = 0, img, px, back;
const floor = () => H - 1;   // notes land on the edge of the tray
const size = () => {
  const r = $('stage').getBoundingClientRect(), p = innerWidth < 600 ? 1.7 : Math.max(2, innerWidth / 440);
  W = Math.max(120, Math.round(r.width / p)); H = Math.max(60, Math.round(r.height / p)); sky.width = W; sky.height = H; img = sx.createImageData(W, H); px = img.data;
  back = new Uint8ClampedArray(W * H * 4);
  const B = [[7, 7, 24], [10, 10, 34], [14, 13, 44], [18, 15, 52]], dith = [0, .5, .75, .25];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = Math.min(2.99, (y / H) ** 1.5 * 3 + dith[(x & 1) + (y & 1) * 2] * .5), c = B[Math.floor(q)], i = (y * W + x) * 4; back[i] = c[0]; back[i + 1] = c[1]; back[i + 2] = c[2]; back[i + 3] = 255; }
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < W * H / 420; k++) { const i = (Math.floor(rnd() * H * .8) * W + Math.floor(rnd() * W)) * 4, v = 70 + rnd() * 120; back[i] = back[i + 1] = v; back[i + 2] = v + 30; }
  buildKeys();
};
// add one glowing shape; sqx/sqy squash it
const blobAt = (cx, cy, R, c, amp, holes, sqx = 1, sqy = 1) => {
  const G = R * 1.75 + 3, x0 = Math.max(0, Math.floor(cx - G * sqx)), x1 = Math.min(W - 1, Math.ceil(cx + G * sqx)), y0 = Math.max(0, Math.floor(cy - G * sqy)), y1 = Math.min(H - 1, Math.ceil(cy + G * sqy));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / sqx, dy = (y - cy) / sqy, d = Math.hypot(dx, dy), e = R * EDGE[Math.floor((Math.atan2(dy, dx) / (2 * Math.PI) + 1) * 256) & 255], i = (y * W + x) * 4;
    if (d <= e) { if (holes && (x * 7 + y * 13 + holes) % 5 < 2) continue; const q = d / e, hi = (dx + dy < -R * .55 && q < .8) ? 70 : 0, k = amp * (q < .45 ? 1.12 : q < .78 ? .95 : .74);
      for (let j = 0; j < 3; j++) px[i + j] = px[i + j] * (1 - amp) + Math.min(255, c[j] * k + hi * amp) ; }
    else { const f = 1 - (d - e) / (G - e); if (f > 0) { const k = f * f * .34 * amp; px[i] += c[0] * k; px[i + 1] += c[1] * k; px[i + 2] += c[2] * k; } }
  } };
const ring = (cx, cy, r, c, k, soft = 0) => { for (let q = -soft; q <= soft; q++) { const R = r + q, f = k * (1 - Math.abs(q) / (soft + 1)), n = Math.ceil(R * 6.3); if (R < 1) continue;
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R); if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = (y * W + x) * 4, g = f * (1 + px[j + 1] / 90); px[j] += c[0] * g; px[j + 1] += c[1] * g; px[j + 2] += c[2] * g; } } };   // lights up whatever it passes over
const bits = [], popped = new WeakSet();
const pop = (x, y, R, c, now) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI + Math.random(), v = 14 + Math.random() * 26; bits.push({ x: x + Math.cos(a) * R * .8, y: y + Math.sin(a) * R * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, c, t: now }); } while (bits.length > 160) bits.shift(); };

const ripples = [], seen = new WeakMap();
const xOf = m => { const k = keys.find(k => k.m === m); return k ? (k.x + k.w / 2) / KW * W : W / 2; };
const draw = now => {
  px.set(back); const T = now / 1000;
  if (lab) { const t = ctx.currentTime, R0 = Math.min(26, W * .075, H * .13), s = want.shape;
    for (const z of lab.frozen) { const c = hue(z.m).map((v, i) => v * .45 + [150, 215, 255][i] * .6), up = Math.min(1, (t - z.t0) / .7), i = lab.frozen.indexOf(z);
      edge(Math.max(s, .5), T * .25 + i, T); blobAt(xOf(z.m), H * .42 + Math.sin(T * .9 + i * 2) * 3, R0 * .95 * up, c, .85); 
      if ((now / 260 + i * 3 | 0) % 5 === 0) ring(xOf(z.m), H * .42, R0 * 1.5, [160, 220, 255], .4, 1); }
    for (const n of lab.notes) { const e = t - n.t0; if (e < 0) continue; const c = hue(n.m), x = xOf(n.m);
      let li = 0; while (li + 1 < n.hits.length && e >= n.hits[li + 1][0]) li++;
      if (seen.get(n) !== li) { seen.set(n, li); ripples.push({ x, y: floor(), t: now, c, v: n.hits[li][1] }); if (ripples.length > 24) ripples.shift(); }
      const since = e - n.hits[li][0], vel = n.hits[li][1], rub = n.stuff === 2, left = Math.max(0, Math.min(1, (n.end - t) / .2)), dim = q => .35 + .65 * q, fade = left * (rub ? Math.exp(-since * 5) : dim(Math.exp(-since * .6)));
      let R = R0 * (.6 + .4 * vel) * (n.bloom ? Math.min(1, .08 + since) * 1.35 : 1 + .3 * Math.exp(-since * 14)), y, sqx = 1, sqy = 1;
      if (n.bounce) { const nx = n.hits[li + 1], d = nx ? nx[0] - n.hits[li][0] : 0, u = nx ? since / d : 0; R = R0 * .72; y = floor() - R - (H * .74 * (d / .46) ** 2) * 4 * u * (1 - u); const q = Math.exp(-since * 26) * .45 * vel; sqx = 1 + q; sqy = 1 - q; y += R * q; }
      else y = floor() - R - Math.min(H * .5, (1 - Math.exp(-since * .75)) * H * .62);
      if (rub) { sqx *= 1.25; sqy *= .72; }
      if (n.stuff === 3) { y += Math.sin(now / 9) * 1.4; }
      edge(s, n.t0 * 3 + (s > .5 ? T * .5 : 0), T * 3 + n.m);
      if (n.crowd) for (let i = 0; i < 7; i++) { const a = i * 2.4 + n.m, o = i ? R * 1.05 : 0; blobAt(x + Math.cos(a + T * .5) * o * 1.25, y + Math.sin(a + T * .5) * o * .85, R * (i ? .5 : .62), c, fade * .92, n.stuff === 3 ? 1 + (now / 60 | 0) % 9 : 0, sqx, sqy); }
      else blobAt(x, y, R, c, fade, n.stuff === 3 ? 1 + (now / 60 | 0) % 9 : 0, sqx, sqy);
      if (t > n.end - .2 && !popped.has(n)) { popped.add(n); pop(x, y, R, c, now); }
      if (n.stuff === 1) for (let i = 0; i < 3; i++) ring(x, y, R * (1.25 + i * .45 + since % .3), [225, 235, 255], fade * .5);
    }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i], a = (now - r.t) / 1000; if (a > 1.6) { ripples.splice(i, 1); continue; } ring(r.x, r.y, 4 + a * W * .55, r.c, .3 * r.v * (1 - a / 1.6) ** 2, 4); }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], a = (now - b.t) / 1000; if (a > .7) { bits.splice(i, 1); continue; } const x = Math.round(b.x + b.vx * a), y = Math.round(b.y + b.vy * a + 60 * a * a); if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = (y * W + x) * 4, k = 1 - a / .7; for (let q = 0; q < 3; q++) px[j + q] += (b.c[q] + 60) * k; } }
  sx.putImageData(img, 0, 0);
};

// ---------- keys ----------
const kc = $('keys'), kx = kc.getContext('2d'); let keys = [], KW = 0, KH = 0; const down = new Map();
const buildKeys = () => {
  const r = kc.getBoundingClientRect(), n = r.width < 600 ? 10 : 15, d = Math.min(3, devicePixelRatio || 1); KW = r.width; KH = r.height; kc.width = Math.round(KW * d); kc.height = Math.round(KH * d); kx.setTransform(d, 0, 0, d, 0, 0);
  const lo = 60, w = (KW - 8) / n, wh = [0, 2, 4, 5, 7, 9, 11]; keys = [];
  for (let i = 0; i < n; i++) keys.push({ m: lo + wh[i % 7] + 12 * Math.floor(i / 7), x: 4 + i * w, w, h: KH - 6, b: false });
  for (let i = 0; i < n - 1; i++) if (![2, 6].includes(i % 7)) keys.push({ m: keys[i].m + 1, x: 4 + (i + 1) * w - w * .3, w: w * .6, h: KH * .58, b: true });
  drawKeys();
};
const drawKeys = () => {
  kx.clearRect(0, 0, KW, KH); const on = new Set(); for (const v of down.values()) on.add(v.k.m);
  for (const k of keys) { const c = hue(k.m), lit = on.has(k.m), y = lit ? 3 : 0, mul = k.b ? (lit ? .75 : .13) : (lit ? 1.05 : .56), g = kx.createLinearGradient(0, 0, 0, k.h);
    const rgb = q => `rgb(${c.map(v => Math.round(Math.min(255, v * q + (lit ? 40 : 8)))).join()})`; g.addColorStop(0, rgb(mul * (k.b ? .7 : 1.1))); g.addColorStop(1, rgb(mul)); kx.fillStyle = g;
    kx.beginPath(); kx.roundRect(k.x + 1.5, y, k.w - 3, k.h, [0, 0, 7, 7]); kx.fill();
    if (!k.b) { kx.fillStyle = lit ? '#171124' : '#fff6e0'; kx.font = '11px EPPixel,monospace'; kx.textAlign = 'center'; kx.fillText('C D EF G A B'[k.m % 12], k.x + k.w / 2, k.h - 12 + y); } }
};
const keyAt = (x, y) => { for (let i = keys.length - 1; i >= 0; i--) { const k = keys[i]; if (x >= k.x && x < k.x + k.w && (!k.b || y < k.h)) return k; } return null; };
const press = (id, k) => { release(id); if (!k) return; const n = lab && lab.noteOn(k.m); if (n) { n.stuff = want.stuff; n.crowd = want.crowd; recent.push({ m: k.m, t: performance.now(), n }); if (recent.length > 12) recent.shift(); } down.set(id, { k, n }); drawKeys(); };
const release = id => { const v = down.get(id); if (!v) return; down.delete(id); lab && lab.noteOff(v.n); drawKeys(); };
const spot = e => { const r = kc.getBoundingClientRect(); return keyAt(e.clientX - r.left, e.clientY - r.top); };
kc.addEventListener('pointerdown', e => { e.preventDefault(); try { kc.setPointerCapture(e.pointerId) } catch (x) {} stopDemo(); press(e.pointerId, spot(e)); });
kc.addEventListener('pointermove', e => { const v = down.get(e.pointerId); if (!v) return; const k = spot(e); if (k && k !== v.k) press(e.pointerId, k); });
for (const t of ['pointerup', 'pointercancel']) kc.addEventListener(t, e => release(e.pointerId));
const LET = 'awsedftgyhujkolp';
addEventListener('keydown', e => { const i = LET.indexOf(e.key.toLowerCase()); if (i < 0 || e.repeat || e.ctrlKey || e.metaKey || !lab || $('more').classList.contains('open')) return; stopDemo(); press('k' + i, keys.find(k => k.m === 60 + i)); });
addEventListener('keyup', e => release('k' + LET.indexOf(e.key.toLowerCase())));
addEventListener('blur', () => { for (const id of [...down.keys()]) release(id); });

// ---------- the slider. Drag it, or flick it and it rocks on its own ----------
let swing = null, drag = null; const slot = $('slot'), knob = $('knob'), kn = knob.firstChild.getContext('2d');
const showShape = () => { const v = want.shape; knob.style.left = `calc(22px + ${v} * (100% - 44px))`; slot.setAttribute('aria-valuenow', Math.round(v * 100));
  const c = [79, 183, 216].map((a, j) => { const b = [141, 122, 232][j], d = [255, 93, 108][j]; return v < .5 ? a + (b - a) * v * 2 : b + (d - b) * (v * 2 - 1); }); edge(v, -Math.PI / 2, 0); kn.clearRect(0, 0, 22, 22);
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const dx = x - 10.5, dy = y - 10.5, d = Math.hypot(dx, dy), e = 8.2 * EDGE[Math.floor((Math.atan2(dy, dx) / (2 * Math.PI) + 1) * 256) & 255]; if (d <= e + 1.2) { kn.fillStyle = d <= e ? `rgb(${c.map(Math.round).join()})` : '#fff3d6'; kn.fillRect(x, y, 1, 1); } } };
const setShape = v => { want.shape = Math.abs(v - .5) < .035 && !swing ? .5 : Math.max(0, Math.min(1, v)); lab && lab.setShape(want.shape); showShape(); };
const valAt = e => { const r = slot.getBoundingClientRect(); return (e.clientX - r.left - 22) / (r.width - 44); };
slot.addEventListener('pointerdown', e => { slot.setPointerCapture(e.pointerId); const was = !!swing; swing = null; drag = { v: 0, x: valAt(e), t: performance.now() }; setShape(drag.x); if (was) say('Stopped rocking.'); });
slot.addEventListener('pointermove', e => { if (!drag) return; const v = valAt(e), t = performance.now(), dt = Math.max(1, t - drag.t); drag.v = drag.v * .5 + (v - drag.x) / dt * 1000 * .5; drag.x = v; drag.t = t; setShape(v); });
slot.addEventListener('pointerup', () => { const d = drag; drag = null; if (!d || performance.now() - d.t > 90 || Math.abs(d.v) < .9) return;
  const sp = Math.min(9, 1.6 + Math.abs(d.v) * 1.1), at = Math.max(-.98, Math.min(.98, want.shape * 2 - 1)); swing = { w: sp, p: d.v > 0 ? Math.asin(at) : Math.PI - Math.asin(at) }; say('It rocks by itself now. Touch it to stop.'); });
slot.addEventListener('pointercancel', () => drag = null);
slot.addEventListener('keydown', e => { const d = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05 }[e.key]; if (d) { swing = null; e.preventDefault(); want.shape += d; setShape(want.shape + 0); } });

// ---------- buttons ----------
let sayT = 0; const say = s => { $('say').textContent = s; clearTimeout(sayT); sayT = setTimeout(() => $('say').textContent = '', 2600); };
const paint = () => { for (const b of $('btns').children) { const id = b.dataset.id, on = id === 'freeze' ? frozenOn : !!want[id]; b.setAttribute('aria-pressed', on); if (id === 'stuff') b.lastChild.textContent = STUFFS[want.stuff];
  pic(b.firstChild, ART[id === 'stuff' ? STUFFART[want.stuff] : id], on ? '#171124' : CREAM); } };
for (const id of ['stuff', 'bounce', 'bloom', 'crowd', 'freeze']) { const b = document.createElement('button'); b.dataset.id = id; b.append(document.createElement('canvas'), document.createElement('span')); b.lastChild.textContent = id.toUpperCase(); $('btns').append(b);
  b.addEventListener('click', () => { if (!lab) return;
    if (id === 'freeze') { if (frozenOn) { lab.thaw(); frozenOn = false; } else { const now = performance.now(), ms = recent.filter(r => now - r.t < 1300 || (r.n.held && lab.notes.has(r.n))).map(r => r.m); if (ms.length) { lab.freeze(ms); frozenOn = true; say('Caught it. Play on top.'); } else say('Play something first, then tap Freeze.'); } }
    else { want[id] = id === 'stuff' ? (want.stuff + 1) % 4 : !want[id]; lab.FX[id] = want[id]; }
    paint(); }); }

// ---------- plays a little phrase round and round, so your hands are free for the tray ----------
const TUNE = [[60, 0], [64, 1], [67, 2], [72, 3], [71, 5], [67, 6], [69, 8], [65, 9], [60, 10], [64, 11], [62, 13], [67, 14]]; let demo = 0, step = 0;
const stopDemo = () => { if (!demo) return; clearInterval(demo); demo = 0; release('demo'); $('demo').setAttribute('aria-pressed', false); $('demo').textContent = 'PLAY FOR ME'; };
$('demo').addEventListener('click', () => { if (demo) return stopDemo(); if (!lab) return; step = 0; $('demo').textContent = 'STOP'; $('demo').setAttribute('aria-pressed', true);
  const go = () => { const n = TUNE.find(n => n[1] === step % 16); if (n) press('demo', keys.find(k => k.m === n[0])); step++; }; go(); demo = setInterval(go, 290); });

// ---------- the "where from" sheet ----------
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };
const card = (d, art) => { const r = el('div', 'it'), c = el('canvas'), b = el('div'); pic(c, art, CREAM); b.append(el('h3', '', d.name), el('p', '', d.do)); const p = el('p', '', d.real + ' '), a = el('a', '', d.link[0]); a.href = d.link[1]; a.target = '_blank'; a.rel = 'noopener'; p.append(a); b.append(p, el('p', 'snag', 'The snag: ' + d.snag)); if (d.mode) b.append(el('p', 'big', 'If it grew into a mode: ' + d.mode)); r.append(c, b); return r; };
$('ideas').append(...IDEAS.map(d => card(d, ART[d.id]))); $('modes').append(...MODES.map((d, i) => card(d, i ? ART.stuff : ART.crowd)));
$('seven').append(...SEVEN.map(([n, u, s]) => { const l = el('li'), a = el('a', '', n); a.href = u; a.target = '_blank'; a.rel = 'noopener'; l.append(a, '. ' + s); return l; }));
$('where').addEventListener('click', () => { stopDemo(); $('more').classList.add('open'); $('shut').focus(); }); $('shut').addEventListener('click', () => { $('more').classList.remove('open'); $('where').focus(); });
addEventListener('keydown', e => { if (e.key === 'Escape') $('more').classList.remove('open'); });

// ---------- waking the sound. iPhones only allow it from a finished tap ----------
let hush = null; const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const hushStart = () => {   // a silent loop moves iPhone web sound off the ringer channel, so the silent switch can't mute it
  if (!IOS || hush) return; const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
  let q = ''; for (const c of b) q += String.fromCharCode(c); hush = new Audio('data:audio/wav;base64,' + btoa(q)); hush.loop = true; hush.play().catch(() => {}); };
$('go').addEventListener('click', async () => {
  $('go').textContent = 'TUNING UP...'; hushStart(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) {}
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); ctx.resume(); const L = Lab(ctx, earOut(ctx)); let ok = 0;
  await Promise.all([60, 63, 66, 69, 72, 75, 78, 81, 84].map(m => fetch(`sounds/p${m}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => ctx.decodeAudioData(b, y, n))).then(b => { L.addSample(m, b); ok++; }).catch(() => {})));
  if (!ok) { $('go').textContent = 'THE PIANO DID NOT LOAD. TAP TO TRY AGAIN'; ctx.close(); return; }
  for (const m in L.bufs) L.ice(m); lab = L; Object.assign(lab.FX, want); $('go').remove(); say('Play something, then try the buttons.'); });
for (const t of ['touchend', 'pointerup', 'click']) addEventListener(t, () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopDemo(); if (hush) hush.pause(); if (ctx) ctx.suspend(); } else { if (hush) hush.play().catch(() => {}); if (ctx) ctx.resume().catch(() => {}); } });

const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0, ms = [];
const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (swing) { swing.p += swing.w * dt; setShape(.5 + .49 * Math.sin(swing.p)); } if (lab) lab.tidy(); if (still && now % 100 > 34) return; const a = performance.now(); draw(now); ms.push(performance.now() - a); if (ms.length > 120) ms.shift(); };
pic($('blob'), ['............', '...11111....', '..11111111..', '.1111111111.', '.11111111111', '111111111111', '111111111111', '.11111111111', '.1111111111.', '..111111111.', '....11111...', '............'], '#4fb7d8'); pic($('star'), ART.shape, '#ff5d6c');
size(); setShape(.5); paint(); addEventListener('resize', size); document.fonts.ready.then(drawKeys); requestAnimationFrame(loop);
window.__t = { get lab() { return lab }, get ctx() { return ctx }, want, ms, get swing() { return swing } };
}
