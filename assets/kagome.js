// Planar spins on a kagome lattice, H = sum cos(ti - tj) (antiferromagnet).
// They relax by noisy gradient descent; any state with 120-degree triangles has energy -1/2 per bond.
(() => {
const light = () => document.documentElement.dataset.theme == 'light', css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const hero = document.getElementById('hero'), cv = hero.querySelector('canvas'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = Math.min(2, devicePixelRatio || 1);
let W, H, sites, bonds, waves = [], mouse = null, trace = [], vis = true, E = 0;
function build() {
  W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  sites = []; bonds = []; const id = new Map(), seen = new Set(), a = Math.max(30, Math.min(46, W / 28)), h = a * Math.sqrt(3);
  const add = (x, y) => { const k = Math.round(x * 2 / a) + ',' + Math.round(y * 2 / h); if (!id.has(k)) { id.set(k, sites.length); sites.push({ x, y, th: Math.random() * 6.283, f: 0, e: 0 }); } return id.get(k); };
  for (let j = -1; j * h < H + h; j++) for (let i = -1; i * 2 * a < W + 2 * a; i++) {
    const x = i * 2 * a + (j & 1 ? a : 0), y = j * h, p = add(x, y), q = add(x + a, y), r = add(x + a / 2, y + h / 2), u = add(x, y + h), v = add(x + a, y + h);
    for (const [m, n] of [[p, q], [p, r], [q, r], [r, u], [r, v], [u, v]]) { const k = Math.min(m, n) + '-' + Math.max(m, n); if (!seen.has(k)) { seen.add(k); bonds.push([m, n]); } }
  }
}
function step() {
  for (const s of sites) s.f = 0; E = 0;
  for (const [i, j] of bonds) { const d = sites[i].th - sites[j].th, g = Math.sin(d); sites[i].f += g; sites[j].f -= g; E += Math.cos(d); }
  E /= bonds.length;
  for (const s of sites) s.th += .07 * s.f + (Math.random() - .5) * (.06 + s.e * 1.6);
}
function draw(t) {
  waves = waves.filter(w => t - w.t < 2600); c.clearRect(0, 0, W, H);
  for (const s of sites) { let dx = 0, dy = 0, e = 0;
    for (const w of waves) { const X = s.x - w.x, Y = s.y - w.y, d = Math.hypot(X, Y) || 1, g = Math.exp(-(((d - (t - w.t) * .35) / 45) ** 2)) * (1 - (t - w.t) / 2600); dx += X / d * g * 10; dy += Y / d * g * 10; e += g; }
    if (mouse) { const X = s.x - mouse.x, Y = s.y - mouse.y, d = Math.hypot(X, Y) || 1, g = Math.exp(-((d / 80) ** 2)); dx += X / d * g * 9; dy += Y / d * g * 9; e += g * .8; }
    s.e = Math.min(1, e); s.X = s.x + dx; s.Y = s.y + dy; }
  c.lineWidth = 1; for (const [i, j] of bonds) { const p = sites[i], q = sites[j], e = (p.e + q.e) / 2; c.strokeStyle = light() ? `rgba(${120 + e * 72},${108 - e * 73},${118 - e * 58},${.22 + e * .5})` : `rgba(${130 + e * 125},${122 - e * 7},${134 - e * 19},${.25 + e * .5})`; c.beginPath(); c.moveTo(p.X, p.Y); c.lineTo(q.X, q.Y); c.stroke(); }
  for (const s of sites) { const fade = 1; arrow(c, s.X, s.Y, s.th, 8, light() ? `rgba(${192 + s.e * 40},${35 + s.e * 75},${60 - s.e * 10},${fade * .8})` : `rgba(${240 + s.e * 15},${100 + s.e * 100},${104 + s.e * 66},${fade * .75})`); }
}
function arrow(g, x, y, th, r, col) { const u = Math.cos(th), v = Math.sin(th); g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - u * r, y - v * r); g.lineTo(x + u * r * .5, y + v * r * .5); g.stroke(); g.beginPath(); g.moveTo(x + u * r, y + v * r); g.lineTo(x + u * r * .2 - v * 3.2, y + v * r * .2 + u * 3.2); g.lineTo(x + u * r * .2 + v * 3.2, y + v * r * .2 - u * 3.2); g.fill(); }
const fig = id => { const f = document.getElementById('fig-' + id); if (!f) return null; if (f.width != 180 * dpr) { f.width = 180 * dpr; f.height = 110 * dpr; } const g = f.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, 180, 110); return g; };
// A(k,w) along Gamma-K-M-Gamma: flat band at 2t, dispersive bands -t(1 +- sqrt(4 sum cos^2 - 3))
function spectrum(g) { const L = light(); const k = [[0, 0], [2 * Math.PI / 3, 0], [Math.PI / 2, Math.PI / (2 * Math.sqrt(3))], [0, 0]], len = [0, 1, 2].map(i => Math.hypot(k[i + 1][0] - k[i][0], k[i + 1][1] - k[i][1])), tot = len[0] + len[1] + len[2];
  for (let px = 0; px < 180; px++) { let d = px / 179 * tot, i = 0; while (i < 2 && d > len[i]) d -= len[i++]; const f = Math.min(1, d / len[i]), x = k[i][0] + f * (k[i + 1][0] - k[i][0]), y = k[i][1] + f * (k[i + 1][1] - k[i][1]);
    const s = Math.cos(x) ** 2 + Math.cos(x / 2 + y * Math.sqrt(3) / 2) ** 2 + Math.cos(x / 2 - y * Math.sqrt(3) / 2) ** 2, r = Math.sqrt(Math.max(0, 4 * s - 3)), es = [2, -1 + r, -1 - r];
    for (let py = 0; py < 110; py++) { const w = 2.6 - py / 109 * 7.2; let A = 0; for (const e of es) A += .0144 / ((w - e) ** 2 + .0144); A = Math.min(1, A); g.fillStyle = L ? `rgb(${253 - A * 61},${252 - A * 217},${251 - A * 191})` : `rgb(${17 + A * 238},${16 + A * 99},${20 + A * 95})`; g.fillRect(px, py, 1, 1); } } }
function star(g) { const R = 27, P = []; for (let i = 0; i < 6; i++) P.push([90 + R * Math.cos(i * Math.PI / 3), 55 + R * Math.sin(i * Math.PI / 3), i % 2]); g.strokeStyle = css('--soft');
  for (let i = 0; i < 6; i++) { const p = P[i], q = P[(i + 1) % 6], x = 90 + R * Math.sqrt(3) * Math.cos((i + .5) * Math.PI / 3), y = 55 + R * Math.sqrt(3) * Math.sin((i + .5) * Math.PI / 3); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(x, y); g.closePath(); g.stroke(); P[i].push(x, y); }
  P.forEach((p, i) => { arrow(g, p[0], p[1], p[2] * 2.0944 - Math.PI / 2, 9, css('--node')); arrow(g, p[3], p[4], 2 * 2.0944 - Math.PI / 2, 9, css('--node')); }); }
function tensors(g) { g.strokeStyle = css('--soft'); g.lineWidth = 1.5; const p = (i, j) => [26 + i * 36 + j * 14, 28 + j * 27]; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const [x, y] = p(i, j); g.beginPath(); if (i < 3) { g.moveTo(x, y); g.lineTo(...p(i + 1, j)); } if (j < 2) { g.moveTo(x, y); g.lineTo(...p(i, j + 1)); } g.moveTo(x, y); g.lineTo(x, y - 14); g.stroke(); } g.fillStyle = css('--node'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(...p(i, j), 5, 0, 7); g.fill(); } }
function landscape(g) { const f = x => 48 + 22 * Math.cos(x * .075 + .6) + 10 * Math.sin(x * .19) + x * .08; let m = 0; g.strokeStyle = css('--soft'); g.lineWidth = 2; g.beginPath(); for (let x = 4; x < 176; x++) { if (f(x) > f(m)) m = x; g.lineTo(x, f(x)); } g.stroke(); g.fillStyle = css('--node'); g.beginPath(); g.arc(m, f(m) - 6, 5, 0, 7); g.fill(); }
let gs; function energy() { if (!gs) return; gs.clearRect(0, 0, 180, 110); const y = e => 100 - (e + .55) / .6 * 90; gs.strokeStyle = css('--edge'); gs.lineWidth = 1; gs.setLineDash([4, 4]); gs.beginPath(); gs.moveTo(0, y(-.5)); gs.lineTo(180, y(-.5)); gs.stroke(); gs.setLineDash([]); gs.strokeStyle = css('--node'); gs.lineWidth = 1.8; gs.beginPath(); trace.forEach((e, i) => gs.lineTo(i, y(e))); gs.stroke(); }
build(); let g; const figs = () => { if (g = fig('spec')) spectrum(g); if (g = fig('lat')) star(g); if (g = fig('tn')) tensors(g); if (g = fig('opt')) landscape(g); gs = fig('stat'); energy(); }; figs();
addEventListener('themechange', () => { figs(); if (calm) draw(0); });
const push = () => { hero.dataset.energy = E.toFixed(4); trace.push(E); if (trace.length > 180) trace.shift(); };
if (calm) { for (let i = 0; i < 360; i++) { step(); if (i % 2 == 0) push(); } draw(0); energy(); }
else { let n = 0; const pos = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  hero.addEventListener('pointermove', e => { if (e.pointerType == 'mouse') mouse = pos(e); }); hero.addEventListener('pointerleave', () => mouse = null);
  hero.addEventListener('click', e => { if (!e.target.closest('a')) waves.push({ ...pos(e), t: performance.now() }); });
  (function loop(t) { step(); if (n++ % 3 == 0) { push(); energy(); } if (vis) draw(t || 0); requestAnimationFrame(loop); })();
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(hero); }
let w0 = W; addEventListener('resize', () => { if (hero.clientWidth != w0 || hero.clientHeight != H) { w0 = hero.clientWidth; build(); if (calm) { for (let i = 0; i < 360; i++) step(); draw(0); } } });
new ResizeObserver(() => dispatchEvent(new Event('resize'))).observe(hero);
})();
