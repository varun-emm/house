// ───────────── House Blostron: simulation (no rendering in here) ─────────────
const N = 48, T = 2, H2 = N * T / 2, DAY = 6;
const SEAS = ['Sowing', 'Harvest', 'Dry', 'Rains'];
const RED = .85, AMB = 1.45;                 // flood lines: every year / bad years
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function RNG(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hsh = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function vn(x, y) { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hsh(a, b), hsh(a + 1, b), u), lerp(hsh(a, b + 1), hsh(a + 1, b + 1), u), v); }
const R = Math.random, pick = a => a[R() * a.length | 0];

// ── land ──
const rivX = z => -9 + 7 * Math.sin(z * .055 + .6) + 2.5 * Math.sin(z * .13);
const rivW = z => 3.1 + 7 * Math.exp(-(((z - 38) / 11) ** 2));
function hAt(x, z) {
  const rx = rivX(z), e = Math.abs(x - rx) - rivW(z), side = x > rx ? 1 : -1;
  if (e < 0) return lerp(.1, -1.35, sst(0, 1, -e / 2.4));
  const gorge = sst(-30, -46, z);
  const n1 = vn(x * .09 + 11, z * .09 + 5), n2 = vn(x * .22, z * .22), n3 = vn(x * .05 + 40, z * .05);
  let h = .1 + .5 * sst(0, 7, e) + (n1 - .45) * .95 * sst(2, 6, e) * (1 - gorge) + (n2 - .5) * .18 * sst(1, 4, e);
  const E = lerp(side > 0 ? 8 + 5 * n3 : 15 + 8 * n3, 1, gorge);
  h += 1.55 * sst(E, E + 6, e);
  h += (1.3 + n3 * 1.2) * sst(E + 16, E + 32, e);
  h += gorge * 6 * sst(0, 7, e);
  const m = Math.max(Math.abs(x), Math.abs(z)) / H2;
  h += sst(.9, 1.55, m) * (5 + 12 * vn(x * .06 + 3, z * .06 + 9)) * sst(2, 13, e);
  h += 2.4 * Math.exp(-(((x - 33) / 8) ** 2 + ((z + 22) / 8) ** 2));
  return e > .7 ? Math.max(h, .14) : h;
}
const NN = N * N, th = new Float32Array(NN), tsl = new Float32Array(NN), water = new Uint8Array(NN), rock = new Uint8Array(NN);
const tx = i => (i % N + .5) * T - H2, tz = i => ((i / N | 0) + .5) * T - H2;
const ti = (x, z) => { const a = Math.floor((x + H2) / T), b = Math.floor((z + H2) / T); return a < 0 || b < 0 || a >= N || b >= N ? -1 : b * N + a; };
const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const nb4 = i => { const x = i % N, z = i / N | 0, o = []; for (const [a, b] of D4) if (x + a >= 0 && x + a < N && z + b >= 0 && z + b < N) o.push((z + b) * N + x + a); return o; };
const tdist = (a, b) => Math.hypot(a % N - b % N, (a / N | 0) - (b / N | 0));
let TREES = [];
const treeAt = new Int16Array(NN).fill(-1);
(function land() {
  for (let i = 0; i < NN; i++) {
    const x = tx(i), z = tz(i), c = [hAt(x, z), hAt(x - 1, z - 1), hAt(x + 1, z - 1), hAt(x - 1, z + 1), hAt(x + 1, z + 1)];
    th[i] = c.reduce((a, b) => a + b) / 5; tsl[i] = Math.max(...c) - Math.min(...c); water[i] = c[0] < .02 ? 1 : 0;
  }
  for (let i = 0; i < NN; i++) {
    const x = tx(i), z = tz(i), cl = Math.exp(-(((x - 31) / 5) ** 2 + ((z + 9) / 5) ** 2)) + Math.exp(-(((x - 33) / 6) ** 2 + ((z + 24) / 6) ** 2)) + Math.exp(-(((x + 36) / 5) ** 2 + ((z + 4) / 6) ** 2)) + Math.exp(-(((x - 34) / 4) ** 2 + ((z - 30) / 5) ** 2));
    if (!water[i] && th[i] > 1.5 && cl * .8 > hsh(i, 77)) rock[i] = 1;
  }
  for (let i = 0; i < NN; i++) {
    if (water[i] || rock[i] || th[i] < .16 || tsl[i] > 2.6) continue;
    const x = tx(i), z = tz(i), f = vn(x * .075 + 20, z * .075 + 33), west = x < rivX(z);
    const home = Math.hypot(x - 17, z - 5);
    let p = f > .56 ? .72 : f > .48 ? .25 : .05; if (west) p += .1; if (home < 11) p *= .06; else if (home < 17) p *= .5;
    if (th[i] < .8 && !west) p *= .45;
    if (hsh(i, 5) < p) { treeAt[i] = TREES.length; TREES.push({ i, up: 1, k: th[i] < .75 ? 1 : 0, r: hsh(i, 9) }); }
  }
})();

// ── building book ──
const DEF = {
  manor: { n: 'Blostron Hall', s: 2, cap: 6, d: 'Your seat. Set taxes and train guards here.' },
  hut: { n: 'Hut', s: 1, c: { timber: 20 }, w: 16, cap: 5, tab: 0, d: 'Houses 5 people.' },
  road: { n: 'Road', lay: 1, c: { timber: 1 }, tab: 0, d: 'People walk faster. Over water it becomes a bridge.' },
  market: { n: 'Market', s: 2, c: { timber: 40, stone: 20 }, w: 34, jobs: 2, rad: 10, tab: 0, d: 'Earns coin from people nearby, and sells you goods.' },
  shrine: { n: 'Shrine', s: 1, c: { timber: 20, stone: 25 }, w: 26, rad: 9, tab: 0, d: 'Lifts the mood of homes nearby.' },
  farm: { n: 'Farm', s: 2, c: { timber: 15 }, w: 16, jobs: 4, out: 'food', rate: .45, tab: 1, d: 'Best in Harvest, asleep in the Rains. Low ground grows double.' },
  fish: { n: 'Fishery', s: 1, c: { timber: 20 }, w: 16, jobs: 2, out: 'food', rate: .6, tab: 1, d: 'On stilts. Feeds you all year, even in the Rains.' },
  wood: { n: 'Woodcutter', s: 1, c: { timber: 10 }, w: 12, jobs: 3, out: 'timber', rate: .85, tab: 1, d: 'Needs trees close by.' },
  quarry: { n: 'Quarry', s: 2, c: { timber: 30 }, w: 24, jobs: 4, out: 'stone', rate: .5, tab: 1, d: 'Must stand near grey rocks.' },
  gran: { n: 'Granary', s: 1, c: { timber: 30, stone: 10 }, w: 24, tab: 1, d: 'Stores 250 more food. Keep it dry.' },
  stable: { n: 'Elephant stable', s: 2, c: { timber: 60, stone: 30, coin: 50 }, w: 40, tab: 1, d: 'Brings one more elephant. Four at most.' },
  tower: { n: 'Watchtower', s: 1, c: { timber: 20, stone: 20 }, w: 26, jobs: 2, rad: 6, tab: 2, d: 'Archers shoot raiders. Room for 4 more guards.' },
  wall: { n: 'Wall', lay: 2, c: { timber: 3 }, tab: 2, d: 'Slows raiders. Across a road it becomes a gate.' },
  levee: { n: 'Levee', lay: 3, c: { stone: 3 }, tab: 2, d: 'Holds the flood back. It must have no gaps.' },
};
for (const k in DEF) DEF[k].k = k;
const RES = ['food', 'timber', 'stone', 'coin'];

let G = null;
const occ = new Int16Array(NN), fl = new Uint8Array(NN);
let bmap = new Map();
const B = id => bmap.get(id);
const dirty = { b: 1, lay: 1, tree: 1, flood: 1 };
const FX = [];                                   // one-shot effects for the view
let hook = { toast() { }, letter() { }, sound() { }, rank() { }, quest() { }, season() { }, raid() { } };
const pop = () => G.folk.length;
const count = (t, f) => { let n = 0; for (const b of G.blds) if (b.t === t && b.p >= 1 && (!f || f(b))) n++; return n; };
const cap = () => { let n = 0; for (const b of G.blds) if (b.p >= 1) n += capOf(b); return n; };
const capOf = b => b.t === 'hut' ? (b.l > 1 ? 9 : 5) : DEF[b.t].cap || 0;
const foodCap = () => 250 + 250 * count('gran');
const guardCap = () => 8 + 4 * count('tower');
const bx = b => (b.x + DEF[b.t].s / 2) * T - H2, bz = b => (b.z + DEF[b.t].s / 2) * T - H2;
const foot = (t, x, z) => { const s = DEF[t].s, o = []; for (let a = 0; a < s; a++) for (let c = 0; c < s; c++) o.push((z + c) * N + x + a); return o; };
const btile = (b, k = 0) => { const s = DEF[b.t].s; return (b.z + (s > 1 ? (k >> 1) & 1 : 0)) * N + b.x + (s > 1 ? k & 1 : 0); };
const by = b => { const f = foot(b.t, b.x, b.z); return f.reduce((a, i) => a + th[i], 0) / f.length; };
const fert = h => h < RED ? 2 : h < AMB ? 1.4 : 1;
const can = c => Object.entries(c || {}).every(([k, v]) => G[k] >= v);
const pay = c => { for (const k in c) G[k] -= c[k]; };
const give = c => { for (const k in c) G[k] = Math.max(0, G[k] + c[k]); };
const flag = k => G.f[k] || 0;
const mod = (v, days, why) => G.mods.push({ v, d: days, why });

function checkPlace(t, x, z) {
  const d = DEF[t], s = d.s; if (x < 1 || z < 1 || x + s > N - 1 || z + s > N - 1) return { ok: 0, why: 'Too close to the edge' };
  const f = foot(t, x, z); let lo = 9, hi = -9, wet = 0;
  for (const i of f) {
    if (occ[i]) return { ok: 0, why: 'Something stands here' };
    if (G.lay[i]) return { ok: 0, why: G.lay[i] === 1 ? 'A road runs here' : 'A wall stands here' };
    if (water[i]) return { ok: 0, why: 'This is the river' };
    if (rock[i]) return { ok: 0, why: 'Solid rock' };
    if (fl[i]) return { ok: 0, why: 'Under water for now' };
    lo = Math.min(lo, th[i]); hi = Math.max(hi, th[i]); if (tsl[i] > 1.25) return { ok: 0, why: 'Too steep' };
  }
  if (hi - lo > 1) return { ok: 0, why: 'Too steep' };
  const h = f.reduce((a, i) => a + th[i], 0) / f.length;
  let note = h < RED ? 'Floods every year' : h < AMB ? 'Floods in bad years' : 'Safe, high ground', risk = h < RED ? 2 : h < AMB ? 1 : 0;
  if (t === 'fish' && !f.some(i => nb4(i).some(j => water[j]))) return { ok: 0, why: 'Must touch the river' };
  if (t === 'quarry' && !near(f[0], 3.2, i => rock[i])) return { ok: 0, why: 'Must be near grey rocks' };
  if (t === 'wood') { const n = near(f[0], 4.5, i => treeAt[i] >= 0 && TREES[treeAt[i]].up); if (!n) return { ok: 0, why: 'No trees near here' }; note = (n >= 6 ? 'Plenty of trees' : 'Few trees') + '. ' + note; }
  if (t === 'farm') { const m = fert(h); note = (m === 2 ? 'Rich soil, double food' : m > 1 ? 'Fair soil' : 'Poor soil') + '. ' + (risk === 2 ? 'Floods, but farms survive it' : note); if (risk === 2) risk = 0; }
  if (t === 'fish') { note = 'On stilts, safe from floods'; risk = 0; }
  if (!can(d.c)) return { ok: 0, why: lack(d.c) };
  return { ok: 1, note, risk };
}
const lack = c => 'Need ' + Object.entries(c).filter(([k, v]) => G[k] < v).map(([k, v]) => Math.ceil(v - G[k]) + ' more ' + k).join(', ');
function near(i, r, fn) { const x = i % N, z = i / N | 0, q = Math.ceil(r); let n = 0; for (let b = Math.max(0, z - q); b <= Math.min(N - 1, z + q); b++) for (let a = Math.max(0, x - q); a <= Math.min(N - 1, x + q); a++) if (Math.hypot(a - x, b - z) <= r && fn(b * N + a)) n++; return n; }
function fell(i) { const k = treeAt[i]; if (k >= 0 && TREES[k].up) { TREES[k].up = 0; dirty.tree = 1; return 1; } return 0; }
function put(t, x, z, done) {
  const d = DEF[t], b = { id: ++G.nid, t, x, z, p: done ? 1 : 0, wk: 0, hp: 100, want: d.jobs || 0, l: 1, silt: 0, r: 0, acc: 0 };
  b.r = face(t, x, z);
  for (const i of foot(t, x, z)) { occ[i] = b.id; if (fell(i) && !done) G.timber += 2; }
  G.blds.push(b); bmap.set(b.id, b); dirty.b = 1; return b;
}
function face(t, x, z) {     // turn the door to a road, else to the river
  const s = DEF[t].s; let best = -1;
  D4.forEach(([a, c], k) => { const px = a > 0 ? x + s : a < 0 ? x - 1 : x, pz = c > 0 ? z + s : c < 0 ? z - 1 : z; const j = pz * N + px; if (best < 0 && G.lay[j] === 1) best = k; });
  if (best >= 0) return [1, 0, 3, 2][best];
  const w = (x + .5) * T - H2; return w > rivX((z + .5) * T - H2) ? 3 : 1;
}
function build(t, x, z) {
  const c = checkPlace(t, x, z); if (!c.ok) return c;
  pay(DEF[t].c); const b = put(t, x, z); wakeIdle(); hook.sound('place'); return { ok: 1, b };
}
function raze(b, why) {
  for (const i of foot(b.t, b.x, b.z)) occ[i] = 0;
  G.blds.splice(G.blds.indexOf(b), 1); bmap.delete(b.id); dirty.b = 1;
  const c = DEF[b.t].c || {}; for (const k in c) G[k] += Math.floor(c[k] / 2);
  for (const a of G.folk) { if (a.home === b.id) a.home = 0; if (a.job === b.id) { a.job = 0; if (a.st === 'work') a.st = 'in', a.tm = 2; } if (a.site === b.id) a.site = 0; }
  if (b.t === 'stable' && G.eles.length > 1) G.eles.pop();
  FX.push({ k: 'dust', x: bx(b), z: bz(b), n: why ? 10 : 5 });
}
function canLay(kind, i) {
  if (i < 0) return 0; const x = i % N, z = i / N | 0; if (x < 1 || z < 1 || x > N - 2 || z > N - 2) return 0;
  const L = G.lay[i];
  if (occ[i] || rock[i]) return 0;
  if (kind === 1) return (L === 0 || L === 2) && tsl[i] < 2.2 ? 1 : 0;
  if (water[i]) return 0;
  if (kind === 2) return (L === 0 || L === 1) && tsl[i] < 2.4 ? 1 : 0;
  return L === 0 && tsl[i] < 2 ? 1 : 0;
}
const layCost = (kind, i) => kind === 1 ? { timber: water[i] ? 6 : 1 } : kind === 2 ? { timber: 3 } : { stone: 3 };
function lay(kind, i, free) {
  if (!canLay(kind, i)) return 0; const c = layCost(kind, i); if (!free) { if (!can(c)) return -1; pay(c); }
  fell(i); const L = G.lay[i]; G.lay[i] = kind === 1 ? (L === 2 ? 4 : 1) : kind === 2 ? (L === 1 ? 4 : 2) : 3; if (kind === 2) G.whp[i] = 60; dirty.lay = 1; dirty.flood = 1; return 1;
}
function unlay(i) { const L = G.lay[i]; if (!L) return; G.lay[i] = 0; delete G.whp[i]; dirty.lay = 1; dirty.flood = 1; }

// ── pathfinding (A*) ──
const _g = new Float32Array(NN), _st = new Uint32Array(NN), _fr = new Int16Array(NN); let _stamp = 0;
const hp = [], hk = [];
function hpush(n, k) { let i = hp.length; hp.push(n); hk.push(k); while (i) { const p = i - 1 >> 1; if (hk[p] <= k) break; hp[i] = hp[p]; hk[i] = hk[p]; i = p; } hp[i] = n; hk[i] = k; }
function hpop() { const r = hp[0], n = hp.pop(), k = hk.pop(), L = hp.length; if (L) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hp[i] = hp[c]; hk[i] = hk[c]; i = c; } hp[i] = n; hk[i] = k; } return r; }
function cost(i, who, oa, ob) {
  const L = G.lay[i]; if (water[i]) return L === 1 ? .7 : 0;
  const o = occ[i]; if (o && o !== oa && o !== ob) { const b = B(o); if (!b || b.t !== 'farm') return 0; return 1.4; }
  if (rock[i] || tsl[i] > 3) return 0;
  let c = 1 + tsl[i] * .35; if (L === 1) c = .55; else if (L === 4) c = who ? 9 : .6; else if (L === 2) c = who ? 12 : 5; else if (L === 3) c = 1.8;
  if (treeAt[i] >= 0 && TREES[treeAt[i]].up) c += .4; if (fl[i]) c += 2; return c;
}
function path(s, t, who) {
  if (s < 0 || t < 0) return null; if (s === t) return [t];
  const st = ++_stamp, oa = occ[s], ob = occ[t], gx = t % N, gz = t / N | 0; hp.length = hk.length = 0;
  _g[s] = 0; _st[s] = st; _fr[s] = -1; hpush(s, 0); let guard = 0;
  while (hp.length && guard++ < 9000) {
    const c = hpop(); if (c === t) { const o = []; let k = t; while (k !== s && k >= 0) { o.push(k); k = _fr[k]; } return o.reverse(); }
    const x = c % N, z = c / N | 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      if (!a && !b) continue; const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= N || Z >= N) continue;
      const j = Z * N + X, w = cost(j, who, oa, ob); if (!w) continue;
      if (a && b && (!cost(z * N + X, who, oa, ob) || !cost(Z * N + x, who, oa, ob))) continue;
      const g = _g[c] + w * (a && b ? 1.414 : 1); if (_st[j] === st && g >= _g[j]) continue;
      _st[j] = st; _g[j] = g; _fr[j] = c; hpush(j, g + Math.hypot(X - gx, Z - gz) * .55);
    }
  }
  return null;
}

// ── people ──
const FN = 'Tam Orla Wenn Bryn Isolde Harro Mirel Pell Saska Dov Lenna Corin Ysolt Rafe Nessa Odo Tilda Bram Kestrel Joss Vessa Aldo Runa Finch Maro Elsbet Garrick Suli Anwen Teo'.split(' ');
const LN = 'Reed Marsh Tusker Oar Fallow Silt Hobb Weir Lantern Mudd Barrow Thatch Heronsbane Pike Sedge Rafter Loam Crane Fenwick Tiller'.split(' ');
function person() { const n = ++G.nid, p = { id: n, ad: 1, home: 0, job: 0, site: 0, st: 'in', x: 0, z: 0, tm: R() * 6, ox: R() * .9 - .45, oz: R() * .9 - .45, c: R() * 6 | 0, k: R() * 4 | 0, dir: R() * 6, nm: pick(FN) + ' ' + pick(LN) }; let ad = 0; for (const a of G.folk) ad += a.ad; p.ad = ad < .7 * (G.folk.length + 1) ? 1 : 0; return p; }
const hall = () => G.blds.find(b => b.t === 'manor');
const homeB = a => B(a.home) || hall();
function housing() {
  const use = {}; for (const a of G.folk) { if (a.home && !B(a.home)) a.home = 0; if (a.home) use[a.home] = (use[a.home] || 0) + 1; }
  const free = G.blds.filter(b => b.p >= 1 && capOf(b) > (use[b.id] || 0));
  for (const a of G.folk) if (!a.home && free.length) { const jb = B(a.job); if (jb) free.sort((p, q) => Math.hypot(p.x - jb.x, p.z - jb.z) - Math.hypot(q.x - jb.x, q.z - jb.z)); const b = free[0]; a.home = b.id; use[b.id] = (use[b.id] || 0) + 1; if (use[b.id] >= capOf(b)) free.shift(); }
}
const resting = b => b.t !== 'fish' && (b.t === 'farm' && (G.season === 3 || anyFl(b)) || (b.t !== 'farm' && anyFl(b)));
const anyFl = b => foot(b.t, b.x, b.z).some(i => fl[i]);
function jobs() {
  const has = {}; for (const a of G.folk) { const b = B(a.job); if (a.job && (!b || b.p < 1 || resting(b))) a.job = 0; if (a.job) { has[a.job] = (has[a.job] || 0) + 1; if (has[a.job] > b.want) { a.job = 0; has[b.id]--; } } }
  const hungry = G.food < pop() * 5, pr = { farm: hungry ? 0 : 2, fish: hungry ? 1 : 2, wood: 3, tower: 1, quarry: 4, market: 3 };
  const open = G.blds.filter(b => b.p >= 1 && b.want > (has[b.id] || 0) && !resting(b)).sort((a, b) => (pr[a.t] - pr[b.t]) || (has[a.id] || 0) - (has[b.id] || 0));
  const idle = G.folk.filter(a => a.ad && !a.job);
  // keep one pair of hands free for building while sites are open
  const keep = G.blds.some(b => b.p < 1) && G.folk.length > 12 && !hungry ? 2 : 0;
  let more = true; while (more && idle.length > keep) { more = false; for (const b of open) { if (idle.length <= keep) break; if ((has[b.id] || 0) >= b.want) continue; let bi = 0, bd = 1e9; idle.forEach((a, i) => { const h = homeB(a), d = Math.hypot(h.x - b.x, h.z - b.z); if (d < bd) bd = d, bi = i; }); const a = idle.splice(bi, 1)[0]; a.job = b.id; a.site = 0; if (a.st === 'in') a.tm = Math.min(a.tm, R() * 2); has[b.id] = (has[b.id] || 0) + 1; more = true; } }
  for (const b of G.blds) b.has = has[b.id] || 0;
  G.idle = idle.length;
}
function wakeIdle() { for (const a of G.folk) if (a.ad && !a.job && !a.site && (a.st === 'in' || a.st === 'idle')) a.tm = Math.min(a.tm, .3 + R() * 1.2); }
function goHome(a) { const h = homeB(a); go(a, btile(h, a.id), 'in'); }
function go(a, t, next) { const p = path(ti(a.x, a.z), t, 0); if (!p) { const h = homeB(a); a.x = bx(h); a.z = bz(h); a.st = 'in'; a.tm = 5; a.site = 0; return 0; } a.p = p; a.pi = 0; a.st = 'walk'; a.next = next; return 1; }
function walk(a, dt, v) {
  if (!a.p || a.pi >= a.p.length) return 1; const t = a.p[a.pi], X = tx(t) + a.ox, Z = tz(t) + a.oz, here = ti(a.x, a.z), L = here >= 0 ? G.lay[here] : 0;
  let s = v * (L === 1 || L === 4 ? 1.7 : 1) * dt; if (here >= 0 && fl[here]) s *= .55;
  const dx = X - a.x, dz = Z - a.z, d = Math.hypot(dx, dz); if (d > .01) a.dir = Math.atan2(dx, dz);
  if (d <= s) { a.x = X; a.z = Z; a.pi++; } else { a.x += dx / d * s; a.z += dz / d * s; } return a.pi >= a.p.length;
}
function season(t) { const s = G.season; return t === 'farm' ? [.6, 2, .5, 0][s] : t === 'fish' ? [1, 1, .9, 1.4][s] : 1; }
function output(b) {           // per worker per day, while present
  const d = DEF[b.t]; let m = d.rate * season(b.t) * (.8 + G.mood / 250);
  if (b.t === 'farm') m *= fert(by(b)) * (b.silt ? 1.3 : 1) * (flag('dryFields') > 0 ? .6 : 1);
  if (b.t === 'wood') m *= Math.min(1, near(btile(b), 4.5, i => treeAt[i] >= 0 && TREES[treeAt[i]].up) / 5);
  return m;
}
function stepFolk(dt) {
  const raid = G.raid && G.raid.on; let site = G.blds.filter(b => b.p < 1 && (b.t === 'fish' || !anyFl(b)));
  const bn = {}; for (const a of G.folk) if (a.site) bn[a.site] = (bn[a.site] || 0) + 1;
  for (const b of G.blds) b.now = 0;
  for (const a of G.folk) {
    if (raid && a.st !== 'in' && !(a.st === 'walk' && a.next === 'in')) { a.site = 0; goHome(a); }
    if (a.st === 'in') {
      a.tm -= dt; const h = homeB(a); if (a.tm > 0) continue; a.x = bx(h); a.z = bz(h);
      if (raid) { a.tm = 2; continue; }
      const jb = B(a.job);
      if (jb && jb.t === 'tower') { if (!go(a, btile(jb), 'work')) a.tm = 6; else a.shift = 40; continue; }
      if (jb) { if (go(a, btile(jb, a.id), 'work')) a.shift = 24; continue; }
      const s = a.ad ? site.find(b => (bn[b.id] || 0) < 4) : null;
      if (s) { bn[s.id] = (bn[s.id] || 0) + 1; a.site = s.id; go(a, btile(s, a.id), 'build'); continue; }
      if (R() < .55) { a.tm = 3 + R() * 8; continue; }
      const spots = G.blds.filter(b => b.t === 'market' || b.t === 'shrine' || b.t === 'manor'), sp = pick(spots), k = btile(sp) + pick([-1, 1, N, -N, 2, -2]); go(a, k >= 0 && k < NN && !water[k] ? k : btile(sp), 'idle');
    } else if (a.st === 'walk') {
      if (walk(a, dt, raid ? 3.6 : 2.3)) { a.st = a.next; a.tm = a.st === 'in' ? (a.job ? 4 + R() * 2 : 2 + R() * 6) : a.st === 'work' ? a.shift : a.st === 'idle' ? 2 + R() * 5 : 0; if (a.st === 'work') { const b = B(a.job); if (b) { const s = DEF[b.t].s, o = b.t === 'farm' ? 1.5 : s * .95; if (b.t === 'farm') { a.x = bx(b) + (R() * 2 - 1) * o; a.z = bz(b) + (R() * 2 - 1) * o; } else { const an = R() * 6.28; a.x = bx(b) + Math.sin(an) * o; a.z = bz(b) + Math.cos(an) * o; a.dir = an + Math.PI; } } } }
    } else if (a.st === 'work') {
      const b = B(a.job); a.tm -= dt; if (!b || a.tm <= 0 || resting(b)) { goHome(a); continue; } b.now++;
      const d = DEF[b.t]; if (d.out) { const q = output(b) * dt / DAY; G[d.out] += q; G.made[d.out] += q; if (b.t === 'wood') { b.acc += q; if (b.acc > 9) { b.acc = 0; let best = -1, bd = 9; near(btile(b), 4.5, i => { if (treeAt[i] >= 0 && TREES[treeAt[i]].up) { const q = tdist(i, btile(b)); if (q < bd) bd = q, best = i; } }); if (best >= 0) fell(best); } } }
      if (b.t === 'farm' && R() < dt * .12) { a.x = clamp(a.x + R() * 1.6 - .8, bx(b) - 1.6, bx(b) + 1.6); a.z = clamp(a.z + R() * 1.6 - .8, bz(b) - 1.6, bz(b) + 1.6); a.dir = R() * 6; }
    } else if (a.st === 'build') {
      const b = B(a.site); if (!b || b.p >= 1) { a.site = 0; const s = site.find(q => q.p < 1 && (bn[q.id] || 0) < 4 && q !== b); if (s && !a.job) { bn[s.id] = (bn[s.id] || 0) + 1; a.site = s.id; go(a, btile(s, a.id), 'build'); } else goHome(a); continue; } b.now++;
    } else if (a.st === 'idle') { a.tm -= dt; if (a.tm <= 0) goHome(a); }
  }
  for (const b of site) {
    b.wk += dt * ((b.now ? b.now : .3) + (b.ele > 0 ? 1.5 : 0)); b.ele = 0; const p = Math.min(1, b.wk / DEF[b.t].w); b.p = p;
    if (p >= 1) { dirty.b = 1; FX.push({ k: 'dust', x: bx(b), z: bz(b), n: 6 }); hook.sound('done'); if (b.t === 'stable' && G.eles.length < 4) ele(); housing(); jobs(); hook.quest(); }
  }
}
// ── elephants ──
const ELN = ['Grandmother Oru', 'Big Tolly', 'Sister Plum', 'Lord Mudd'];
function ele() { const h = hall(); G.eles.push({ nm: ELN[G.eles.length % 4], x: bx(h) + 3 + G.eles.length, z: bz(h) + 2, st: 'rest', tm: 2, ox: 0, oz: 0, dir: 0, load: null, hp: 80, war: 0 }); }
function stepEles(dt) {
  const raid = G.raid && G.raid.on;
  for (const e of G.eles) {
    if (e.hp < 80 && !raid) e.hp = Math.min(80, e.hp + dt * .5);
    e.war = raid && G.elOut && e.hp > 25 ? 1 : 0; e.mv = 0;
    if (e.war) { const t = nearest(e, G.raid.list, 60); if (t) { const d = Math.hypot(t.x - e.x, t.z - e.z); if (d > 1.7) { steer(e, t, 2.9 * dt); e.mv = 1; } else { e.cd = (e.cd || 0) - dt; if (e.cd <= 0) { e.cd = 1.5; let hit = 0; for (const q of G.raid.list) if (hit < 2 && Math.hypot(q.x - e.x, q.z - e.z) < 2.4) { q.hp -= 5; hit++; } FX.push({ k: 'dust', x: t.x, z: t.z, n: 3 }); hook.sound('stomp'); } } } e.st = 'rest'; e.tm = 2; continue; }
    if (e.st === 'walk') { e.mv = 1; if (walk(e, dt, 1.75)) { e.st = e.next; e.tm = e.st === 'load' ? 4 : 2; } }
    else if (e.st === 'rest') { e.tm -= dt; if (e.tm <= 0) { const s = raid ? null : G.blds.find(b => b.p < 1); const src = G.blds.filter(b => b.p >= 1 && (b.t === 'wood' || b.t === 'quarry') && b.has); if (s && egoto(e, s, 'help')) e.to = s.id; else if (!raid && src.length) { const b = pick(src); if (egoto(e, b, 'load')) e.to = b.id; else e.tm = 6; } else e.tm = 4; } }
    else if (e.st === 'help') { const b = B(e.to); if (!b || b.p >= 1 || raid) { e.st = 'rest'; e.tm = 1; } else b.ele = 1; }
    else if (e.st === 'load') { e.tm -= dt; if (e.tm <= 0) { const b = B(e.to); e.load = b && b.t === 'quarry' ? 'stone' : 'timber'; if (!egoto(e, hall(), 'drop')) e.st = 'rest'; } }
    else if (e.st === 'drop') { e.tm -= dt; if (e.tm <= 0) { if (e.load) { const q = e.load === 'stone' ? 5 : 7; G[e.load] += q; G.made[e.load] += q; } e.load = null; e.st = 'rest'; e.tm = 2; } }
  }
}
function egoto(e, b, next) { const p = path(ti(e.x, e.z), btile(b), 0); if (!p) return 0; if (p.length > 1) p.pop(); e.p = p; e.pi = 0; e.st = 'walk'; e.next = next; return 1; }
function nearest(o, list, r) { let b = null, bd = r; for (const q of list) { if (q.hp <= 0) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < bd) bd = d, b = q; } return b; }
function steer(o, t, s) { const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz) || 1; o.dir = Math.atan2(dx, dz); const X = o.x + dx / d * s, Z = o.z + dz / d * s, i = ti(X, Z), w = i >= 0 && water[i] && G.lay[i] !== 1; if (!w) { o.x = X; o.z = Z; } else { const j = ti(o.x, Z); if (j >= 0 && !water[j]) o.z = Z; else { const k = ti(X, o.z); if (k >= 0 && !water[k]) o.x = X; } } }
// ── guards and raids ──
function addGuard() { const h = hall(); G.guards.push({ x: bx(h) + R() * 2, z: bz(h) + 3, hp: 18, dir: 0, cd: 0 }); }
const GCOST = { coin: 20, food: 10 };
function train() { if (G.guards.length + G.hurt.length >= guardCap()) return 'No room. Build a watchtower.'; if (!can(GCOST)) return lack(GCOST); pay(GCOST); addGuard(); hook.quest(); return 0; }
function stepGuards(dt) {
  const list = G.raid && G.raid.on ? G.raid.list : [], pw = flag('spears') ? 4.4 : 3.1;
  G.guards.forEach((g, k) => {
    const row = k / 4 | 0, col = k % 4, px = G.ban.x + (col - 1.5) * .8, pz = G.ban.z + row * .8 + .8;
    let t = nearest(g, list, 9); if (t && Math.hypot(t.x - G.ban.x, t.z - G.ban.z) > 15) t = null; g.mv = 0;
    if (t) { const d = Math.hypot(t.x - g.x, t.z - g.z); g.p = null; if (d > 1) { steer(g, t, 3.3 * dt); g.mv = 1; } else { g.dir = Math.atan2(t.x - g.x, t.z - g.z); t.hp -= pw * dt; g.hit = 1; } }
    else { g.hit = 0; const d = Math.hypot(px - g.x, pz - g.z); if (d > 5 && !(g.p && g.to === G.ban.n)) { g.p = path(ti(g.x, g.z), ti(px, pz), 0); g.pi = 0; g.to = G.ban.n; g.ox = g.oz = 0; } if (g.p && g.pi < g.p.length && d > 3) { walk(g, dt, 3); g.mv = 1; } else if (d > .12) { g.p = null; steer(g, { x: px, z: pz }, Math.min(d, 2.6 * dt)); g.mv = d > .2 ? 1 : 0; } }
  });
  for (let i = G.guards.length - 1; i >= 0; i--) if (G.guards[i].hp <= 0) { G.guards.splice(i, 1); G.hurt.push(24); FX.push({ k: 'dust', x: 0, z: 0, n: 0 }); }
}
function landing() { for (let z = 10; z < 22; z++) for (let x = 0; x < N; x++) { const i = z * N + x; if (!water[i] && tx(i) > rivX(tz(i)) && nb4(i).some(j => water[j]) && path(i, btile(hall()), 1)) return i; } return btile(hall()) + 8 * N; }
function startRaid() {
  const n = Math.max(5, 8 + (G.year - 1) * 5 + (G.rel.vesk < -20 ? 3 : 0) - (G.rel.vesk > 25 ? 3 : 0) - (flag('raidSoft') || 0)); const at = landing(), list = [];
  for (let k = 0; k < n; k++) list.push({ x: tx(at) + R() * 3 - 1, z: tz(at) + R() * 4 - 2, hp: 11 + G.year, dir: 0, ox: R() * .8 - .4, oz: R() * .8 - .4, cd: 0 });
  G.raid = { on: 1, list, t: 0, burn: 0, kill: 0, total: n, at }; G.f.raidSoft = 0; hook.raid('start'); hook.sound('horn');
}
function pickTarget(r) { const w = { gran: -14, market: -8, hut: 0, fish: 2, wood: 2, stable: -4, farm: 8, quarry: 6, tower: 12 }; let best = null, bd = 1e9; for (const b of G.blds) { if (b.t === 'manor' || b.t === 'shrine' || b.p < .3) continue; const d = Math.hypot(bx(b) - r.x, bz(b) - r.z) / T + (w[b.t] || 0) + R() * 3; if (d < bd) bd = d, best = b; } return best; }
function stepRaid(dt) {
  const rd = G.raid; if (!rd || !rd.on) return; rd.t += dt; const flee = rd.flee || (rd.flee = rd.t > 100 || rd.burn > G.year || (rd.kill >= rd.total * .7));
  const foes = G.guards.concat(G.eles.filter(e => e.war));
  for (const r of rd.list) {
    r.mv = 0; r.hit = 0; const f = nearest(r, foes, 1.9);
    if (f) { r.dir = Math.atan2(f.x - r.x, f.z - r.z); f.hp -= 1.8 * dt; r.hit = 1; continue; }
    if (flee) { if (!r.out) { r.out = 1; r.p = path(ti(r.x, r.z), rd.at, 1) || [rd.at]; r.pi = 0; } r.mv = 1; if (walk(r, dt, 3)) r.gone = 1; continue; }
    let b = B(r.tg); if (!b) { b = pickTarget(r); if (!b) { rd.flee = 1; continue; } r.tg = b.id; r.p = path(ti(r.x, r.z), btile(b), 1); r.pi = 0; if (!r.p) { r.tg = 0; r.bad = (r.bad || 0) + 1; if (r.bad > 4) r.gone = 1; continue; } }
    const d = Math.hypot(bx(b) - r.x, bz(b) - r.z);
    if (d < DEF[b.t].s * 1 + .75) { r.hit = 1; r.dir = Math.atan2(bx(b) - r.x, bz(b) - r.z); b.hp -= 1.5 * dt; b.fire = 1; if (b.hp <= 0) { const wasF = G.food; if (b.t === 'gran') G.food *= .55; G.food = Math.max(0, G.food - 18); raze(b, 1); rd.burn++; rd.loot = (rd.loot || 0) + Math.round(wasF - G.food); hook.sound('crash'); hook.toast(`Raiders burned a ${DEF[b.t].n.toLowerCase()}.`, 'bad'); } continue; }
    const nx = r.p[r.pi]; if (nx !== undefined && (G.lay[nx] === 2 || G.lay[nx] === 4)) { if (Math.hypot(tx(nx) - r.x, tz(nx) - r.z) < 1.9) { r.hit = 1; G.whp[nx] = (G.whp[nx] || 60) - 4 * dt; if (G.whp[nx] <= 0) { unlay(nx); FX.push({ k: 'dust', x: tx(nx), z: tz(nx), n: 5 }); } continue; } }
    r.mv = 1; if (walk(r, dt, 2.1)) { r.tg = 0; }
  }
  for (const b of G.blds) if (b.t === 'tower' && b.p >= 1) { b.cd = (b.cd || 0) - dt; if (b.cd <= 0) { const t = nearest({ x: bx(b), z: bz(b) }, rd.list, 13); if (t) { b.cd = b.has ? .9 : 2; t.hp -= 3.5; FX.push({ k: 'arrow', x: bx(b), z: bz(b), y: by(b) + 3, t }); } } }
  for (let i = rd.list.length - 1; i >= 0; i--) { const r = rd.list[i]; if (r.hp <= 0) { rd.kill++; rd.list.splice(i, 1); FX.push({ k: 'dust', x: r.x, z: r.z, n: 2 }); } else if (r.gone) rd.list.splice(i, 1); }
  if (!rd.list.length) endRaid();
}
function endRaid() {
  const rd = G.raid; rd.on = 0; for (const b of G.blds) { b.fire = 0; b.hp = Math.max(b.hp, 60); } G.f.raids = flag('raids') + 1; const c = rd.kill * 4; G.coin += c; mod(rd.burn ? -5 : 10, 25, rd.burn ? 'The raid' : 'We beat the raiders');
  G.elOut = 0; G.raid = null; hook.raid('end', { kill: rd.kill, burn: rd.burn, total: rd.total, coin: c, loot: rd.loot || 0 }); hook.sound('win'); hook.quest(); for (const e of G.eles) { e.war = 0; e.st = 'rest'; e.tm = 2; }
}
// ── flood ──
function calcFlood() {
  const L = G.water, q = []; fl.fill(0); const seen = new Uint8Array(NN); for (let i = 0; i < NN; i++) if (water[i]) { seen[i] = 1; q.push(i); }
  if (L > 0) while (q.length) { const c = q.pop(); for (const j of nb4(c)) { if (seen[j]) continue; if (th[j] >= L || (G.lay[j] === 3 && L < th[j] + 1.3)) continue; seen[j] = 1; fl[j] = 1; q.push(j); } }
  dirty.flood = 1;
}
const floodName = p => p < .9 ? 'gentle' : p < 1.2 ? 'hard' : 'great';
let _lastL = -9;
function stepFlood(dt) {
  let tgt = -.02; if (G.season === 3) { const u = G.sday / G.rainLen, env = sst(0, .34, u) * (1 - sst(.8, 1, u)); tgt = G.peak * env * (.88 + .12 * Math.sin(u * 15 + G.year)); }
  G.water += clamp(tgt - G.water, -dt * .05, dt * .05); if (Math.abs(G.water - _lastL) > .025) { _lastL = G.water; calcFlood(); }
}
// ── calendar ──
const seasonLen = () => G.season === 3 ? G.rainLen : 30;
function onDay() {
  const n = pop(); G.days++;
  // food
  const eat = n * .1 + G.guards.length * .08; G.food -= eat; G.made.eat += eat;
  if (G.food < 0) { G.food = 0; G.hung++; if (G.hung === 1) hook.toast('The stores are empty. People are going hungry.', 'bad'); if (G.hung > 4 && G.hung % 2 === 0 && n > 14) leave(1, 'hunger'); } else G.hung = Math.max(0, G.hung - 1);
  if (G.food > foodCap()) G.food -= (G.food - foodCap()) * .15;
  // coin
  let tax = n * [.018, .036, .06][G.tax] - G.guards.length * .04; if (!(flag('noTrade') > 0)) for (const m of G.blds) if (m.t === 'market' && m.p >= 1 && m.has) { let k = 0; for (const a of G.folk) { const h = B(a.home); if (h && Math.hypot(h.x - m.x, h.z - m.z) < 10) k++; } tax += k * .026; }
  G.coin = Math.max(0, G.coin + tax); G.made.coin += tax;
  // mood
  for (const m of G.mods) m.d--; G.mods = G.mods.filter(m => m.d > 0);
  G.why = moodWhy(); const tgt = clamp(50 + G.why.reduce((a, w) => a + w[1], 0), 0, 100); G.mood += clamp(tgt - G.mood, -3, 3);
  // arrivals and departures
  housing(); const free = cap() - pop();
  if (free > 0 && G.hung === 0 && G.food > n * 1.2 && G.mood > 38 && !(G.raid && G.raid.on) && G.season !== 3) { G.arr += .28 + (G.mood - 38) / 62 * .75; while (G.arr >= 1 && cap() > pop()) { G.arr--; arrive(); } }
  if (free > 0 && G.season === 3 && G.mood > 55) { G.arr += .15; if (G.arr >= 1) { G.arr--; arrive(); } }
  if (G.mood < 22 && G.days % 3 === 0 && n > 14) leave(1, 'mood');
  const lost = G.folk.filter(a => !a.home).length; if (lost > 2 && G.days % 5 === 0 && n > 14) leave(1, 'homeless');
  if (free <= 0 && G.mood > 45 && G.season !== 3 && G.days - (G.f.fullAt || -99) > 22) { G.f.fullAt = G.days; hook.toast('Every bed is taken. Build huts so more people can come.'); }
  // buildings under water
  for (const b of [...G.blds]) { if (!anyFl(b)) { if (b.hp < 100 && !(G.raid && G.raid.on)) b.hp = Math.min(100, b.hp + 4); continue; } if (b.t === 'farm') { b.drown = 1; continue; } if (b.t === 'manor' || b.t === 'shrine' || b.t === 'fish') continue; b.hp -= 8; if (b.t === 'gran') G.food *= .97; if (b.hp <= 0) { raze(b, 1); G.lostB++; hook.toast(`The flood took a ${DEF[b.t].n.toLowerCase()}. Half its materials were saved.`, 'bad'); housing(); } }
  for (const k of ['dryFields', 'noTrade']) if (G.f[k] > 0) G.f[k]--;
  if (flag('calfAt') && G.days >= G.f.calfAt) { G.f.calfAt = 0; if (G.eles.length < 4) { ele(); hook.toast('The calf is grown. She joins the herd.', 'good'); } }
  for (let i = G.hurt.length - 1; i >= 0; i--) if (--G.hurt[i] <= 0) { G.hurt.splice(i, 1); addGuard(); }
  for (const g of G.guards) g.hp = Math.min(18, g.hp + 1);
  if (G.days % 2 === 0) { const t = TREES[R() * TREES.length | 0]; if (!t.up && !occ[t.i] && !G.lay[t.i] && near(t.i, 2.5, i => treeAt[i] >= 0 && TREES[treeAt[i]].up)) { t.up = 1; dirty.tree = 1; } }
  jobs(); raidDay(); postDay(); hook.quest();
  if (!G.rank && pop() >= 100 && flag('rains') && flag('raids')) { G.rank = 1; hook.rank(); }
}
function raidDay() {
  if (G.season !== 2) return; const d = Math.floor(G.sday);
  if (d >= 6 && flag('warnY') !== G.year) { G.f.warnY = G.year; mail('warn'); }
  if (d >= 17 && flag('raidY') !== G.year && !G.mail.includes('warn')) { G.f.raidY = G.year; startRaid(); }
  if (d >= 22 && flag('humY') !== G.year) { G.f.humY = G.year; mail('hum'); }
}
function arrive() { const a = person(); const e = gateTile(); a.x = tx(e); a.z = tz(e); G.folk.push(a); housing(); goHome(a); }
let _gt = -1; function gateTile() { if (_gt >= 0) return _gt; for (let x = 30; x < N - 2; x++) { const i = (N - 3) * N + x; if (!water[i] && !rock[i] && path(i, btile(hall()), 0)) return _gt = i; } return _gt = btile(hall()); }
function leave(n, why) { for (let k = 0; k < n && G.folk.length; k++) { let i = G.folk.findIndex(a => !a.home); if (i < 0) i = G.folk.length - 1; G.folk.splice(i, 1); } hook.toast(why === 'hunger' ? 'A family left. There was nothing to eat.' : why === 'homeless' ? 'A family left. They had no roof.' : 'A family left Tuskwater. They were not happy.', 'bad'); }
function cover(t, r) { const l = G.blds.filter(b => b.t === t && b.p >= 1); if (!l.length) return 0; let k = 0, n = 0; for (const a of G.folk) { const h = B(a.home); if (!h) continue; n++; if (l.some(m => Math.hypot(h.x - m.x, h.z - m.z) <= r)) k++; } return n ? k / n : 0; }
function moodWhy() {
  const o = [], s = cover('shrine', 9), m = cover('market', 10), home = G.folk.filter(a => !a.home).length / Math.max(1, pop());
  o.push(['Shrine nearby', Math.round(s * 12)]); if (m) o.push(['Market nearby', Math.round(m * 10)]);
  if (count('fish') && count('farm')) o.push(['Good, mixed food', 5]); if (G.tax !== 1) o.push(G.tax ? ['Heavy taxes', -15] : ['Light taxes', 9]);
  if (home > .02) o.push(['People without homes', -Math.round(5 + home * 30)]); if (G.hung) o.push(['Hunger', -Math.min(35, 12 + G.hung * 4)]);
  for (const x of G.mods) o.push([x.why, x.v]); return o.filter(x => x[1]);
}
function nextSeason() {
  G.sday = 0; G.season++; if (G.season > 3) {
    G.season = 0; G.year++; G.f.rains = flag('rains') + 1; for (const b of G.blds) { b.silt = b.drown ? 1 : 0; b.drown = 0; }
    G.peak = clamp(.8 + R() * .75 + (G.rel.vesk < -30 ? .2 : 0) - (flag('dam') ? .2 : 0), .7, 1.6); G.rainLen = 20 + R() * 20 | 0;
  }
  if (G.season === 0 || G.season === 3) for (const a of G.folk) if (B(a.job) && B(a.job).t === 'farm') { if (a.st === 'work') goHome(a); }
  jobs(); wakeIdle(); hook.season();
}
function step(dt) {
  G.sday += dt / DAY; const d = Math.floor(G.sday); if (d !== G.ld) { G.ld = d; onDay(); } if (G.sday >= seasonLen()) { G.ld = 0; nextSeason(); }
  stepFlood(dt); stepFolk(dt); stepEles(dt); stepGuards(dt); stepRaid(dt);
}
// ── steward's goals ──
const QUEST = [
  ['Build a farm on the rich low ground', () => [count('farm'), 1], { timber: 15 }, 'farm'],
  ['Build a woodcutter near trees', () => [count('wood'), 1], { timber: 20 }, 'wood'],
  ['Build two more huts', () => [count('hut') - 6, 2], { coin: 10 }, 'hut'],
  ['Build a fishery on the river', () => [count('fish'), 1], { timber: 20 }, 'fish'],
  ['Draw a road to your farm', () => [G.lay.reduce((a, v) => a + (v === 1), 0) - G.road0, 5], { coin: 10 }, 'road'],
  ['Build a quarry near grey rocks', () => [count('quarry'), 1], { stone: 20 }, 'quarry'],
  ['Grow to 45 people', () => [pop(), 45], { timber: 40 }, 'hut'],
  ['Train 4 guards at Blostron Hall', () => [G.guards.length + G.hurt.length, 4], { coin: 25 }, 'guard'],
  ['Build a granary on high ground', () => [count('gran', b => by(b) >= AMB), 1], { food: 40 }, 'gran'],
  ['Build a watchtower', () => [count('tower'), 1], { stone: 15 }, 'tower'],
  ['Build a market', () => [count('market'), 1], { coin: 30 }, 'market'],
  ['Survive the Rains', () => [flag('rains'), 1], { timber: 40, stone: 20 }, ''],
  ['Grow to 75 people', () => [pop(), 75], { coin: 40 }, 'hut'],
  ['Grow to 100 people', () => [pop(), 100], { coin: 60 }, 'hut'],
  ['Survive a Vesk raid', () => [flag('raids'), 1], { coin: 20 }, ''],
  ['Become a Lord', () => [G.rank, 1], {}, ''],
];
const SHOP = [['timber', 20], ['stone', 12], ['food', 35]];
function buyGoods(i) { if (!can({ coin: 15 })) return 0; G.coin -= 15; G[SHOP[i][0]] += SHOP[i][1]; return 1; }
// ── save / load / new ──
function blank() {
  return { v: 1, nid: 0, days: 0, sday: 0, ld: 0, season: 0, year: 1, rainLen: 26, peak: .95, water: -.02, food: 170, timber: 110, stone: 40, coin: 60, mood: 60, tax: 1, hung: 0, arr: 0, lostB: 0, rank: 0, q: 0, road0: 0, idle: 0, folk: [], blds: [], eles: [], guards: [], hurt: [], lay: new Uint8Array(NN), whp: {}, rel: { vesk: 0, dorrick: 0, sillane: 0 }, f: {}, mods: [], why: [], mail: [], seen: [], nextMail: 11, raid: null, elOut: 0, ban: { x: 0, z: 0, n: 0 }, made: { food: 0, timber: 0, stone: 0, coin: 0, eat: 0 } };
}
function reset() { occ.fill(0); fl.fill(0); bmap = new Map(); _gt = -1; _lastL = -9; for (const k in dirty) dirty[k] = 1; FX.length = 0; }
function newGame() {
  reset(); for (const t of TREES) t.up = 1; G = blank();
  const spot = (t, X, Z) => { let best = null, bd = 1e9; const save = { ...DEF[t].c }; for (let z = 2; z < N - 3; z++) for (let x = 2; x < N - 3; x++) { const d = Math.hypot((x + DEF[t].s / 2) * T - H2 - X, (z + DEF[t].s / 2) * T - H2 - Z); if (d < bd) { const tmp = [G.timber, G.stone, G.coin]; G.timber = G.stone = G.coin = 999; const ok = checkPlace(t, x, z).ok; [G.timber, G.stone, G.coin] = tmp; if (ok) { bd = d; best = [x, z]; } } } return put(t, best[0], best[1], 1); };
  const tt = G.timber, m = spot('manor', 21, 4), list = [spot('shrine', 16, -3)];
  for (const [x, z] of [[16, 9], [20, 11], [25, 10], [26, 1], [6, 9], [5, 3]]) list.push(spot('hut', x, z));
  for (const b of list) { const p = path(btile(m), btile(b), 0); if (!p) continue; let c = btile(m); for (const i of p) { if (Math.abs(i % N - c % N) && Math.abs((i / N | 0) - (c / N | 0))) { const a = (c / N | 0) * N + i % N, q = (i / N | 0) * N + c % N, k = canLay(1, a) || G.lay[a] === 1 ? a : q; if (!occ[k]) lay(1, k, 1); } if (!occ[i]) lay(1, i, 1); c = i; } }
  for (const b of G.blds) b.r = face(b.t, b.x, b.z);
  G.timber = tt; G.road0 = G.lay.reduce((a, v) => a + (v === 1), 0);
  for (let k = 0; k < 24; k++) { const a = person(); G.folk.push(a); } housing(); for (const a of G.folk) { const h = homeB(a); a.x = bx(h); a.z = bz(h); }
  ele(); G.ban = { x: bx(m) - 3, z: bz(m) + 3, n: 1 }; G.why = moodWhy(); calcFlood(); jobs(); mail('intro');
}
function dump() {
  const s = { ...G, lay: Array.from(G.lay).join(''), trees: TREES.map(t => t.up).join(''), folk: G.folk.map(a => [a.ad, a.home, a.job, a.c, a.k, a.nm]), blds: G.blds.map(b => [b.id, b.t, b.x, b.z, +b.p.toFixed(3), Math.round(b.wk), Math.round(b.hp), b.want, b.l, b.silt, b.r, b.drown || 0]), eles: G.eles.length, guards: G.guards.length + (G.raid ? 0 : 0), raid: null, at: Date.now() };
  if (G.raid && G.raid.on) s.f = { ...s.f, raidY: G.year - 1 }; return s;
}
function load(s) {
  reset(); const b0 = blank(); G = { ...b0, ...s, lay: Uint8Array.from(s.lay, Number), folk: [], blds: [], eles: [], guards: [], raid: null, elOut: 0 }; delete G.trees; delete G.at; [...s.trees].forEach((c, i) => { if (TREES[i]) TREES[i].up = +c; });
  for (const [id, t, x, z, p, wk, hp, want, l, silt, r, drown] of s.blds) { const b = { id, t, x, z, p, wk, hp, want, l, silt, r, drown, acc: 0 }; G.blds.push(b); bmap.set(id, b); for (const i of foot(t, x, z)) occ[i] = id; }
  for (const [ad, home, job, c, k, nm] of s.folk) { const a = person(); Object.assign(a, { ad, home, job, c, k, nm }); G.folk.push(a); } housing(); for (const a of G.folk) { const h = homeB(a); a.x = bx(h); a.z = bz(h); a.tm = R() * 8; }
  for (let i = 0; i < s.eles; i++) ele(); for (let i = 0; i < s.guards; i++) addGuard(); calcFlood(); jobs(); G.why = moodWhy();
}
