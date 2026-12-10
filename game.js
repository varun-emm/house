(() => {
const T = THREE, $ = id => document.getElementById(id), V3 = T.Vector3, clamp = CK.clamp, rnd = CK.rnd, PI = Math.PI;
const LEAD = .15;                                   // ideal swipe lands this many seconds before contact
const store = { get(k, d) { try { const v = localStorage.getItem('fiveovers.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem('fiveovers.' + k) : localStorage.setItem('fiveovers.' + k, JSON.stringify(v)); } catch (e) { } } };
const set = Object.assign({ bat: 5, bowl: 5, ring: true, auto: false, sound: true, team: 'CSK' }, store.get('set', {}));
const saveSet = () => store.set('set', set);

// ---------- badges (original designs) ----------
const BADGE = {
  CSK: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#1f4f3a"/><circle cx="32" cy="32" r="27" fill="#ffe234"/><path d="M28 15h8l3 30H25z" fill="#fff"/><path d="M27.4 22h9.2l.6 6H26.8zM26.2 34h11.6l.6 6H25.6z" fill="#e2483a"/><path d="M27 11h10v5H27zM32 6l6 5H26z" fill="#1f4f3a"/><path d="M39 13l14-5v9zM25 13L11 8v9z" fill="#fff" opacity=".85"/><path d="M6 43q6-5 13 0t13 0 13 0 13 0q-3 16-26 16T6 43z" fill="#1f4f3a"/><path d="M10 49q6-4 11 0t11 0 11 0 11 0" fill="none" stroke="#ffe234" stroke-width="2"/></svg>',
  MI: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#fff"/><circle cx="32" cy="32" r="27" fill="#0f5fc4"/><circle cx="32" cy="38" r="13" fill="#ff7a4d"/><path d="M32 9l5 34h-3l-2-20-2 20h-3z" fill="#fff"/><path d="M32 14L9 40M32 18L15 40M32 22L21 40M32 14l23 26M32 18l17 22M32 22l11 18" stroke="#fff" stroke-width="1.3"/><path d="M5 39h54v5H5z" fill="#fff"/><path d="M6 44h52q-6 15-26 15T6 44z" fill="#073a80"/><path d="M13 50q5-4 10 0t10 0 10 0 9 0" fill="none" stroke="#fff" stroke-width="2"/></svg>'
};
// ---------- sound ----------
const snd = (() => {
  let ac, master, crowd; const noise = () => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let nb;
  const burst = (f, q, dur, vol, type = 'bandpass') => { if (!ac || !set.sound) return; const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); s.buffer = nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); s.connect(fl).connect(g).connect(master); s.start(0, Math.random()); s.stop(ac.currentTime + dur); };
  const tone = (f, f2, dur, vol, type = 'sine') => { if (!ac || !set.sound) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + dur); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); o.connect(g).connect(master); o.start(); o.stop(ac.currentTime + dur); };
  return {
    init() { if (ac) { ac.state === 'suspended' && ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination); nb = noise(); const s = ac.createBufferSource(), f = ac.createBiquadFilter(); crowd = ac.createGain(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; crowd.gain.value = 0; s.connect(f).connect(crowd).connect(master); s.start(); } catch (e) { } },
    crowd(v) { if (crowd) crowd.gain.value = set.sound ? .025 + v * .16 : 0; },
    bat(q) { burst(1500 + q * 900, 1.2, .07 + .05 * q, .9); tone(420 + 260 * q, 120, .08, .5, 'triangle'); }, edge() { burst(3200, 4, .05, .7); }, bounce() { burst(260, 1, .06, .3); },
    stumps() { for (let i = 0; i < 3; i++) setTimeout(() => { burst(2200 + i * 500, 3, .1, .7); tone(900 - i * 120, 300, .07, .25, 'square'); }, i * 45); }, pad() { burst(300, .8, .09, .8); }, glove() { burst(700, 1, .06, .4); }, tick() { tone(900, 700, .05, .12); },
    roar(big) { burst(big ? 900 : 700, .5, big ? 2.6 : 1.3, big ? .5 : .28); if (big) { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .22, .1, 'square'), i * 110)); } }, groan() { burst(330, .7, 1.2, .3); }
  };
})();

// ---------- renderer ----------
const canvas = $('c'), R = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
let dpr = Math.min(window.devicePixelRatio || 1, 2); R.setPixelRatio(dpr);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .2, 600), W = World.build(scene);
let portrait = true;
function resize() { const w = innerWidth, h = innerHeight; portrait = h > w; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const camS = { p: new V3(), l: new V3(0, 1, 0), f: 40, wp: new V3(0, 6, 30), wl: new V3(), wf: 40, kp: 4, kl: 6 };
const setCam = (p, l, f, cut, kp = 4, kl = 6) => { camS.wp.set(...p); camS.wl.set(...l); camS.wf = f; camS.kp = kp; camS.kl = kl; if (cut) { camS.p.copy(camS.wp); camS.l.copy(camS.wl); camS.f = f; } };
const F = (p, l) => portrait ? p : l;

// ---------- players on the field ----------
const pool = {}; let UMPKIT = { id: 'U', main: '#8ec5f0', accent: '#8ec5f0', trim: '#5b92c4', pants: '#1c2133', dark: '#222', ink: '#000' };
function actor(team, idx, kind) { const k = team + idx + kind; if (!pool[k]) { pool[k] = new Actors.Actor(CK.TEAMS[team].players[idx], CK.TEAMS[team], kind); scene.add(pool[k].root); } const a = pool[k]; a.root.visible = true; a.live = true; return a; }
const ump = new Actors.Actor({ n: 'Umpire', s: '', look: { skin: 1, beard: 0, grey: 1 } }, UMPKIT, 'ump'); ump.play('umpire'); scene.add(ump.root);
function clearField() { for (const k in pool) { pool[k].root.visible = false; pool[k].live = false; } }
function purge(keep) { for (const k in pool) if (!keep || !keep.includes(k.slice(0, 3).replace(/\d/g, ''))) { pool[k].dispose(); delete pool[k]; } }

// ---------- game state ----------
const G = { phase: 'menu', t: 0, m: null, nets: null, mode: 'drive', F: [], fld: 'normal', paused: false, del: 0, tgt: { x: .1, z: 4 }, balls: 0 };
const I = () => CK.inn(G.m);
const ctx = () => G.nets ? { bat: set.team, bowl: set.team === 'CSK' ? 'MI' : 'CSK', st: G.nets.st, ns: (G.nets.st + 1) % 11, bowler: G.nets.bowler } : I();
const userBats = () => G.nets || I().bat === G.m.you;
const nk = p => p.s === 'DE KOCK' ? 'de Kock' : p.s[0] + p.s.slice(1).toLowerCase();
const ballsLeft = () => G.m.overs * 6 - I().balls;
const need = () => G.m.target != null && G.m.cur === 1 ? G.m.target - I().runs : null;

function prep() {
  const i = ctx(); clearField(); W.resetStumps(); W.trailOn = false; W.tp.length = 0; W.ball.visible = true; W.mark.visible = W.line.visible = W.ring.visible = false;
  const bt = CK.TEAMS[i.bat].players[i.st], bo = CK.TEAMS[i.bowl].players[i.bowler].bowl; G.bt = bt; G.bo = bo; G.side = bt.hand === 'R' ? 1 : -1; G.spin = CK.isSpin(bo); G.ub = !!userBats();
  const s = G.side, hx = bo.hand === 'R' ? .45 : -.45, bx = bo.hand === 'R' ? .66 : -.66; G.hx = hx; G.bx = bx;
  const st = G.st = actor(i.bat, i.st, 'bat'); st.mirror(s < 0).at(-.36 * s, 8.95, s * PI / 2); st.lift = false; st.lk = 0; st.play('face', {});
  const ns = G.ns = actor(i.bat, i.ns, 'bat'); ns.mirror(false).at(-bx * 2.5, -9.3, 0); ns.play('batIdle', {});
  const bwl = G.bwl = actor(i.bowl, i.bowler, 'bowl'); bwl.lefty = bo.hand === 'L'; bwl.mirror(bo.hand === 'L').at(bx, G.spin ? -14.6 : -23, 0); bwl.spin = G.spin; bwl.play('stand', {});
  const wkIdx = CK.TEAMS[i.bowl].wk, wk = G.wk = actor(i.bowl, wkIdx, 'keep'); wk.at(.35 * s, G.spin ? 11.5 : 19.5, PI); wk.reach = null; wk.play('crouch', {});
  G.F = []; const names = CK.TEAMS[i.bowl].players.map((_, k) => k).filter(k => k !== i.bowler && k !== wkIdx);
  if (!G.nets) CK.fieldSetup(G.ub ? G.aiFld : G.fld, s, G.spin).forEach((p, k) => { const a = actor(i.bowl, names[k], 'field'); a.mirror(false).at(p.x, p.z); a.face(0, CK.CZ); a.k = 16; a.reach = null; a.play('stand', {}); G.F.push({ a, x: p.x, z: p.z, hx: p.x, hz: p.z, react: p.n === 'slip' ? .24 : .33, sp: 6.6, idx: names[k], n: p.n }); });
  G.F.push({ a: bwl, x: bx, z: -6.6, hx: bx, hz: -6.6, react: .5, sp: 5.4, idx: i.bowler, bowler: true, skip: !!G.nets }); G.F.push({ a: wk, x: .35 * s, z: wk.root.position.z, hx: 0, hz: wk.root.position.z, react: .28, sp: 5.6, idx: wkIdx, keeper: true, skip: !!G.nets });
  ump.at(0, -12.4, 0).play('umpire', {}); ump.root.visible = G.ub;
  G.ball = null; G.act = null; G.out = null; G.segs = null; G.plan = null; G.aiAct = null; G.throw = null; G.queue = null; G.qLate = false; G.caught = false; G.taken = false; G.runN = 0;
  G.phase = G.ub ? 'wait' : 'aim'; G.t = 0; batCam(true); hud(); radar(true);
  $('bat').classList.toggle('hid', !G.ub); $('bowl').classList.toggle('hid', G.ub); $('mt').classList.add('hid'); $('ban').classList.remove('go'); $('spd').textContent = '';
  const el = $('hint'); el.classList.add('hid');
  if (G.ub && !store.get(set.auto ? 'hba' : 'hb', 0)) { el.innerHTML = (set.auto ? 'Auto timing is on. Swipe where you want to hit it any time before the ball arrives.' : 'Swipe where you want to hit it, just before the ball arrives. The ring turns green at the right moment.') + '<br><b>Tap to start</b>'; el.classList.remove('hid'); G.hold = true; } else G.hold = false;
  if (!G.ub) { bowlUI(); aimMarks(); if (!store.get('hw', 0)) { el.innerHTML = 'Drag the pitch to move the target. Press Bowl, then tap when the needle is in the green.'; el.classList.remove('hid'); el.style.bottom = 'calc(200px + var(--sb))'; } } else el.style.bottom = '';
  if (!G.nets) store.set('save', G.m);
}
function batCam(cut) {
  if (G.ub) setCam([.12 * G.side, F(2.75, 2.5), F(16.9, 16.2)], [.06 * G.side, F(.5, .9), -2], F(41, 29), cut);
  else setCam([F(-.2, -.4) * Math.sign(G.bx), 5.4, -24.6], [0, F(.15, .5), F(5.4, 6)], F(27, 21), cut);
}

// ---------- user bowling ----------
function bowlUI() {
  const ds = G.ds = CK.deliveries(G.bo, G.side); if (G.del >= ds.length) G.del = 0;
  $('dels').innerHTML = ds.map((d, k) => `<button data-k="${k}" class="${k === G.del ? 'on' : ''}">${d.n}</button>`).join('');
  for (const b of $('flds').children) b.classList.toggle('on', b.dataset.f === G.fld);
}
function aimMarks() {
  const d = G.ds[G.del]; W.mark.visible = W.line.visible = true; W.mark.position.set(G.tgt.x, .03, G.tgt.z);
  const b = CK.makeBall({ x: G.hx, y: 2.2, z: -8.8 }, G.tgt, G.bo.kmh * d.sp, d, G.spin), L = Math.max(.1, 10.06 - G.tgt.z), dx = b.s.x - G.tgt.x;
  W.line.scale.y = Math.hypot(L, dx); W.line.position.set(G.tgt.x + dx / 2, .025, G.tgt.z + L / 2); W.line.rotation.set(-PI / 2, Math.atan2(-dx, -L) , 0);
  $('spd').textContent = CK.lengthName(G.tgt.z, G.spin);
}
function pressBowl() { if (G.phase !== 'aim') return; store.set('hw', 1); $('hint').classList.add('hid'); $('bowl').classList.add('hid'); startRun(); const w = zone(); $('mt').classList.remove('hid'); const z = $('mt').querySelector('.z'), p = $('mt').querySelector('.p'); z.style.left = (w.c - w.w) * 100 + '%'; z.style.width = w.w * 200 + '%'; p.style.left = (w.c - w.w * .3) * 100 + '%'; p.style.width = w.w * 60 + '%'; G.tap = null; $('mt').querySelector('p').textContent = 'Tap in the green'; }
const zone = () => ({ c: .84, w: (.05 + .055 * G.bo.acc) * (!G.spin && G.tgt.z > 8 ? .6 : 1) });
function tapRelease() { if (G.tap != null) return; const m = G.t / G.run; G.tap = m; const { c, w } = zone(), a = Math.abs(m - c), p = $('mt').querySelector('p'); snd.tick(); p.textContent = m > .96 ? 'No ball!' : a < w * .3 ? 'Perfect' : a < w ? 'Good' : m < c ? 'Too early' : 'Too late'; }

// ---------- the ball ----------
function startRun() {
  G.phase = 'runup'; G.t = 0; G.run = G.spin ? 1.5 : 2.0; G.z0 = G.spin ? -14.6 : -22; G.bwl.play('bowl', {}); G.bwl.u = -G.run;
  for (const f of G.F) if (!f.bowler && !f.keeper) f.a.play('ready', {});
  if (G.ub) { const lv = CK.levelBowl(set.bowl), c = G.nets ? { ballsLeft: 60, acc: lv.acc } : { ballsLeft: ballsLeft(), acc: lv.acc }; G.next = CK.aiDelivery(G.bo, G.side, c); }
}
function release() {
  const rel = { x: G.hx, y: 2.2, z: -8.8 }; G.nb = false;
  if (!G.ub) {
    const d = G.ds[G.del], { c, w } = zone(), m = G.tap, a = m == null ? .4 : Math.abs(m - c), e = Math.max(0, a - w), acc = G.bo.acc; let x = G.tgt.x, z = G.tgt.z;
    x += CK.gauss((1 - acc) * .11 + e * 1.5); z += CK.gauss((1 - acc) * .5 + e * 4) + (m != null && m < c ? 1 : -1) * e * rnd(4, 12);
    G.nb = m != null ? m > .96 : rnd() < .25; G.next = { del: d, target: { x: clamp(x, -1.7, 1.7), z: clamp(z, -4.5, 8.95) }, kmh: G.bo.kmh * d.sp * rnd(.98, 1.02) }; G.bonus = a < w * .3 ? .09 : a < w ? 0 : -.08; $('mt').classList.add('hid'); W.mark.visible = W.line.visible = false;
  }
  const n = G.next; G.ball = CK.makeBall(rel, n.target, n.kmh, n.del, G.spin); G.ball.bonus = G.ub ? 0 : G.bonus; G.ts = (G.ub ? CK.levelBowl(set.bowl).time : .55) * (G.spin ? 1.32 : 1); G.tB = 0; G.phase = 'flight'; G.t = 0; W.trailOn = true; W.trailScale = 1; G.st.lift = true; G.bounced = false;
  $('spd').innerHTML = Math.round(n.kmh) + ' km/h' + (G.nb ? '<br>No ball' : ''); G.autoErr = CK.gauss(CK.levelBowl(set.bowl).auto);
  if (!G.ub) { const i = I(), lv = CK.levelBat(set.bat); const a = CK.aiBat(G.ball, { batter: G.bt, side: G.side, ballsLeft: ballsLeft(), wktsLeft: 10 - i.wk, need: need(), hist: i.hist, skill: lv.skill, fielders: G.F.map(f => ({ x: f.hx, z: f.hz })) }); if (i.freehit && a.mode !== 'shot') a.mode = 'shot'; if (!a.leave) G.aiAct = a; }
}
const MISSZ = 9.25;
function swing(theta, mode, err) {
  const b = G.ball, side = G.side, st = G.st; const now = G.tB, rem = (b.tc - now) / G.ts;
  const win = CK.windows(G.bt, mode, G.ub ? CK.levelBowl(set.bowl).win : 1);
  G.act = { theta, mode, err, win, hitAt: Math.max(b.tc, now + .06 * G.ts) };
  const p = b.pos(G.act.hitAt), rel = Math.atan2(Math.sin(theta), Math.cos(theta)) * side * 180 / PI; let type;
  if (mode === 'defend') type = 'block'; else if (Math.abs(rel) < 55) type = mode === 'shot' ? 'loft' : p.y > .85 ? 'punch' : 'drive'; else if (rel >= 55) type = rel > 140 ? 'glance' : p.y > .3 ? 'cut' : 'drive'; else type = rel < -138 ? 'glance' : p.y > .5 ? 'pull' : G.spin ? 'sweep' : mode === 'shot' ? 'pull' : 'glance';
  // auto footwork: move across so the ball is in reach
  const wantZ = { pull: .34, sweep: .34, cut: .78, glance: .22 }[type] || .34; let zm = (p.x - st.root.position.x) * side; const shift = clamp(zm - wantZ, -.4, .55); G.shift = { x0: st.root.position.x, x1: st.root.position.x + shift * side, t: 0 };
  zm -= shift; const c = [clamp(st.root.position.z - p.z, -.1, .62), clamp(p.y, .12, 1.35), clamp(zm, .05, 1.1)], h = [Math.cos(theta), Math.sin(theta) * side];
  const Tc = clamp(rem > 0 ? rem : .06, .06, Math.abs(err) > win.B ? .13 : .3); st.sw = { P: Actors.shotPose(type, c, h), T: Tc, from: st.cur || Actors.PO.stance }; st.play('swing', {});
}
function shotName(th) {
  const r = th * G.side * 180 / PI, a = Math.abs(r), loft = G.mode === 'shot'; if (G.mode === 'defend') return 'Defend';
  if (a < 18) return loft ? 'Straight hit' : 'Straight drive'; if (a > 152) return loft ? 'Scoop' : 'Fine glance';
  if (r > 0) return r < 62 ? (loft ? 'Over cover' : 'Cover drive') : r < 112 ? (loft ? 'Over point' : 'Square cut') : 'Late cut';
  return r > -58 ? (loft ? 'Over mid-on' : 'On drive') : r > -112 ? (loft ? 'Slog pull' : 'Pull') : 'Leg glance';
}
function userSwipe(dx, dy) {
  if (!G.ub || G.act) return; const th = Math.atan2(dx, -dy);
  if (set.auto) { if (!['wait', 'runup', 'flight'].includes(G.phase)) return; G.queue = th; store.set('hba', 1); snd.tick(); toast(shotName(th)); return; }
  if (G.phase !== 'flight') return; const err = (G.tB - G.ball.tc) / G.ts + LEAD; store.set('hb', 1); swing(th, G.mode, err);
}
function contactCheck() {
  const a = G.act, b = G.ball; if (!a || a.done || G.tB < a.hitAt) return false; a.done = true; const p = b.pos(G.tB);
  if (p.z > 9.75) { a.res = { kind: 'miss', label: 'Too late' }; return false; }
  a.res = CK.resolveHit({ theta: a.theta, mode: a.mode, err: a.err, win: a.win, batter: G.bt, c: p, side: G.side });
  if (Math.abs(p.x - G.st.root.position.x) > 1.75) a.res = { kind: 'miss', label: 'Out of reach' };
  if (G.ub) feedback(a.res.label);
  if (G.nets) { G.nets.n++; if (a.res.label === 'Perfect') G.nets.perf++; }
  if (a.res.kind === 'miss') return false;
  if (a.res.kind === 'chop') { snd.edge(); a.chop = true; return false; }
  a.res.kind === 'edge' ? snd.edge() : snd.bat(a.res.q); if (a.res.q > .9) buzz(); planHit(p, a.res.v); return true;
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate(18); } catch (e) { } };
function planHit(p0, v) {
  const i = ctx(), free = !G.nets && I().freehit; G.phase = 'after'; G.t = 0; W.trailOn = true; W.trailScale = 1.5; W.ring.visible = W.mark.visible = false;
  const segs = G.segs = [{ t0: 0, sim: CK.simulate(p0, v) }], evs = G.evs = []; let fin = null; const FF = G.F.map(f => ({ ...f })); FF.forEach((f, k) => { f.k = k; f.x = f.a.root.position.x; f.z = f.a.root.position.z; if (f.bowler) f.z = Math.max(f.z, -8); });
  for (let n = 0; n < 4; n++) {
    const s = segs[segs.length - 1], pl = CK.planFielding(s.sim, FF); if (!pl) { if (s.sim.out) fin = { k: 'bdy', six: s.sim.out.six, t: s.t0 + s.sim.s[s.sim.out.i].t }; else fin = { k: 'stop', t: s.t0 + s.sim.s[s.sim.s.length - 1].t }; break; }
    const q = s.sim.s[pl.k], t = s.t0 + pl.t; const ok = rnd() < pl.p; evs.push({ t, t0: s.t0, f: pl.idx, x: q.x, z: q.z, y: q.y, dive: pl.dive, ok, c: pl.catch });
    if (ok) { fin = { k: pl.catch ? 'catch' : 'field', t, f: pl.idx, x: q.x, z: q.z, y: q.y }; break; }
    const q2 = s.sim.s[Math.min(pl.k + 1, s.sim.s.length - 1)], vx = (q2.x - q.x) * 60, vz = (q2.z - q.z) * 60, k = pl.catch ? .18 : .62; segs.push({ t0: t, sim: CK.simulate({ x: q.x, y: Math.max(.05, q.y * .9), z: q.z }, { x: vx * k + CK.gauss(1.4), y: pl.catch ? rnd(.5, 2.4) : 1, z: vz * k + CK.gauss(1.4) }) });
    FF.forEach(f => { const d = Math.hypot(q.x - f.x, q.z - f.z), mv = Math.min(d, Math.max(0, pl.t - f.react) * f.sp); if (d > .1) { f.x += (q.x - f.x) / d * mv; f.z += (q.z - f.z) / d * mv; } f.react = f.k === pl.idx ? .75 : .12; });
  }
  G.fin = fin || (fin = { k: 'stop', t: 4 }); const carry = segs[0].sim.carry, st = i.st;
  const out = (how, text) => ({ how, text, idx: st }), sn = idx => nk(CK.TEAMS[i.bowl].players[idx]), bn = nk(CK.TEAMS[i.bowl].players[i.bowler]);
  let o;
  if (G.nets) { const s6 = fin.k === 'bdy'; o = { res: null, text: s6 ? (fin.six ? 'SIX!' : 'FOUR!') : Math.round(carry) + ' m', sub: s6 && fin.six ? Math.round(carry) + ' m' : '', cls: s6 ? (fin.six ? 'six' : 'four') : 'sm', at: Math.min(fin.t, 2.6), end: Math.min(fin.t, 2.6) + 1.1 }; if (fin.k === 'bdy' && fin.six) G.nets.best = Math.max(G.nets.best, Math.round(carry)); }
  else if (fin.k === 'bdy') { G.runN = .55; o = { res: { runs: fin.six ? 6 : 4, bat: true, four: !fin.six, six: fin.six }, text: fin.six ? 'SIX!' : 'FOUR!', sub: fin.six ? Math.round(carry) + ' metres' : '', cls: fin.six ? 'six' : 'four', at: fin.t, end: fin.t + 2 }; }
  else if (fin.k === 'catch') { if (G.nb || free) { G.runN = 0; o = { res: { runs: 0, bat: true }, text: G.nb ? 'No ball' : 'Free hit', sub: 'Caught, not out', cls: 'sm', at: fin.t + .2, end: fin.t + 1.5 }; } else { G.runN = .6; const f = G.F[fin.f], c = f.bowler; o = { res: { runs: 0, out: out('caught', c ? `c & b ${bn}` : `c ${sn(f.idx)} b ${bn}`) }, text: 'OUT!', sub: c ? `${G.bt.n} c & b ${bn}` : `${G.bt.n} c ${sn(f.idx)} b ${bn}`, cls: 'out', at: fin.t + .1, end: fin.t + 2.5 }; G.caught = true; } }
  else { const end = fin.z > 0 ? 1 : -1, td = Math.hypot(fin.x || 0, (fin.z || 0) - 10 * end); let r = G.act.mode === 'defend' && rnd() < .82 ? { n: 0, tb: fin.t + .8 } : CK.runsFor(fin.t, td, need() != null && need() > ballsLeft() * 1.8 ? .6 : .28); const close = G.F[fin.f] && G.F[fin.f].keeper && fin.t < 1; if (close) r = { n: 0, tb: fin.t + .5 };
    let runs = r.n, ro = false; if (r.risk) { if (rnd() < r.risk.p) ro = true; else runs++; } G.runN = runs + (ro ? .84 : 0); const arr = fin.t + .6 + td / 25; G.throw = runs > 0 || ro || fin.t > 1.4 ? { t0: fin.t + .55, t1: arr, end, ro } : null; const done = Math.max(runs * CK.RUN_T + .35, G.throw ? arr + .15 : fin.t + .35);
    const ns = i.ns, who = ro ? (rnd() < .5 ? st : ns) : 0; o = { res: { runs, bat: true, out: ro ? { how: 'run out', text: `run out (${fin.f != null ? sn(G.F[fin.f].idx) : ''})`, idx: who } : null }, text: ro ? 'OUT!' : runs ? runs + (runs > 1 ? ' runs' : ' run') : 'No run', sub: ro ? CK.TEAMS[i.bat].players[who].n + ' run out' : evs.some(e => !e.ok && e.c) ? 'Dropped!' : '', cls: ro ? 'out' : 'sm', at: ro ? arr : done - .1, end: done + (ro ? 2.2 : .65) }; }
  if (o.res && G.nb) { o.res.noball = true; o.sub = (o.sub ? o.sub + ', ' : '') + 'no ball, free hit next'; } G.out = o;
  // camera
  const fwd = v.z <= 2; const base = fwd ? [0, 6, 20] : [0, 6.5, -19]; G.cam = { base, cut: G.ub !== fwd, v0: Math.hypot(v.x, v.z) };
}
function finishNoHit(kind) {
  const i = ctx(), b = G.ball, bn = nk(CK.TEAMS[i.bowl].players[i.bowler]), chop = G.act && G.act.chop, free = !G.nets && (I().freehit || G.nb); G.phase = 'after'; G.t = 0; G.segs = null; G.kind = kind; W.ring.visible = W.mark.visible = false; const st = i.st; let o; G.runN = 0;
  if (G.nets) { o = { res: null, text: kind === 'wide' ? 'Wide' : kind === 'bowled' || kind === 'lbw' ? 'Bowled!' : 'Missed', sub: '', cls: kind === 'bowled' || kind === 'lbw' ? 'out' : 'sm', at: .1, end: 1.3 }; }
  else if ((kind === 'bowled' || kind === 'lbw') && !free) o = { res: { runs: 0, out: { how: kind, text: kind === 'lbw' ? `lbw b ${bn}` : `b ${bn}`, idx: st } }, text: 'OUT!', sub: `${G.bt.n} ${kind === 'lbw' ? 'lbw' : chop ? 'chopped on,' : ''} b ${bn}`, cls: 'out', at: kind === 'lbw' ? 1.0 : .12, end: kind === 'lbw' ? 3 : 2.5 };
  else if (kind === 'wide') o = { res: { runs: 0, wide: true }, text: 'Wide', sub: '', cls: 'sm', at: .55, end: 1.6 };
  else o = { res: { runs: 0, bat: false }, text: free && kind === 'bowled' ? 'Not out' : 'No run', sub: free && kind === 'bowled' ? 'Free hit' : '', cls: 'sm', at: .5, end: 1.25 };
  if (o.res && G.nb && !o.res.wide) { o.res.noball = true; o.text = 'No ball'; o.sub = 'Free hit next'; } G.out = o;
  if (kind === 'bowled') { W.breakStumps(1, 1, 1); snd.stumps(); G.wk.play('celebrate', {}); } if (kind === 'lbw') { snd.pad(); G.bwl.play('celebrate', {}); G.wk.play('celebrate', {}); }
}
function announce() {
  const o = G.out; o.done = true; const i = ctx(), yours = G.ub, big = o.cls === 'six' || o.cls === 'four' || o.cls === 'out';
  if (o.res) { if (!G.nets) { const inn = I(); inn.hist.push({ id: G.ball.del.id, z: G.ball.target.z, x: G.ball.target.x }); if (inn.hist.length > 8) inn.hist.shift(); if (inn.over.length && inn.ovEnd) { inn.over = []; } inn.ovEnd = false; o.ev = CK.applyBall(G.m, o.res); if (o.ev.over) inn.ovEnd = true; hud(); } }
  const el = $('ban'); el.className = big ? '' : 'sm'; const tm = CK.TEAMS[i.bat]; el.style.setProperty('--bg', o.cls === 'out' ? '#ff5a3c' : big ? (i.bat === 'CSK' ? '#ffd91f' : '#1463cf') : '#0c1330e8'); el.style.setProperty('--fg', big && o.cls !== 'out' && i.bat === 'CSK' ? '#1a1500' : '#fff'); el.querySelector('b').textContent = o.text; el.querySelector('span').textContent = o.sub || ''; void el.offsetWidth; el.classList.add('go');
  if (o.cls === 'six' || o.cls === 'four') { W.cheer = o.cls === 'six' ? 1.15 : .9; snd.roar(o.cls === 'six'); W.board(o.cls === 'six' ? 'SIX   SIX   SIX' : 'FOUR   FOUR', i.bat === 'CSK' ? '#ffd91f' : '#1463cf', i.bat === 'CSK' ? '#1a1500' : '#fff'); ump.play(o.cls === 'six' ? 'sigSix' : 'sigFour', {}); if (o.cls === 'six') { const b = W.ball.position; W.burst(b.x * .9, b.y + 2, b.z * .9, 1); } G.st.play('batCheer', {}); }
  else if (o.cls === 'out') { W.cheer = yours ? .35 : 1; yours && !G.nets ? snd.groan() : snd.roar(true); W.board('OUT!   OUT!', '#ff5a3c', '#fff'); ump.play('sigOut', {}); for (const f of G.F) if (!f.keeper || G.kind !== 'lbw') f.a.reach = null, f.a.play('celebrate', {}); G.st.play('batIdle', {}); if (o.res && o.res.out && o.res.out.how === 'run out') { W.breakStumps(G.throw.end > 0 ? 1 : 0, 0, 1); snd.stumps(); } }
  else if (o.res && o.res.wide) ump.play('sigWide', {});
  if (!G.nets) store.set('save', G.m);
}
function nextBall() {
  W.board(G.nets ? 'NETS' : 'FIVE OVERS   CSK v MI'); const ev = G.out && G.out.ev || {};
  if (G.nets) { G.nets.k++; G.nets.bowler = pickNetBowler(); return prep(); }
  if (ev.match) return showResult(); if (ev.innings) return showBreak();
  if (ev.over) return newOver(); prep();
}
function newOver() {
  const i = I(), op = CK.bowlerOptions(G.m); $('hud').classList.add('hid');
  if (i.bowl === G.m.you) return pickBowler(op);
  // AI captain: save the best bowlers for the end, attack early wickets
  const left = G.m.overs - Math.floor(i.balls / 6), P = CK.TEAMS[i.bowl].players; op.sort((a, b) => P[b].bowl.acc - P[a].bowl.acc); const idx = left <= op.length && left <= 2 ? op[0] : CK.pick(op.slice(left > 3 ? 0 : 1).length ? op.slice(left > 3 ? 0 : 1) : op);
  CK.setBowler(G.m, idx); G.aiFld = i.runs > 11 * (i.balls / 6 + .01) ? 'defend' : i.balls === 0 || i.wk >= 4 ? 'attack' : 'normal'; $('hud').classList.remove('hid'); prep();
  if (i.balls) toast(CK.TEAMS[i.bowl].players[idx].n + ' to bowl');
}
function toast(t) { const e = $('tim'); e.textContent = t; e.style.color = '#fff'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function feedback(l) { const e = $('tim'); e.textContent = l; e.style.color = l === 'Perfect' ? '#58e08a' : l === 'Good' ? '#ffd91f' : '#ff8d76'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
const pickNetBowler = () => { const t = set.team === 'CSK' ? 'MI' : 'CSK', l = CK.bowlersOf(t).filter(x => CK.isSpin(CK.TEAMS[t].players[x].bowl) === (G.nets.kind === 'spin')); return CK.pick(l); };

// ---------- per-frame game logic ----------
const tmp = new V3();
function ballTo(x, y, z) { W.ball.position.set(x, y, z); }
function tick(dt) {
  G.t += dt; const ph = G.phase;
  if (ph === 'wait') { W.ball.position.copy(G.bwl.handPos(tmp)); if (!G.hold && G.t > 1.05) startRun(); }
  else if (ph === 'aim') { W.ball.position.copy(G.bwl.handPos(tmp)); }
  else if (ph === 'runup') {
    const u = G.t - G.run; G.bwl.u = u; G.bwl.at(G.bx, G.z0 + (-9.0 - G.z0) * clamp(G.t / G.run, 0, 1)); W.ball.position.copy(G.bwl.handPos(tmp));
    if (G.ub && u > -.75) { W.mark.visible = true; W.mark.position.set(G.next.target.x, .03, G.next.target.z); }
    if (!G.ub) { $('mt').querySelector('.nd').style.left = clamp(G.t / G.run, 0, 1) * 100 + '%'; }
    if (u > -.35) G.st.lift = true; if (u >= 0) release();
  }
  if (G.phase === 'flight') {
    G.tB += dt * G.ts; const b = G.ball; G.bwl.u = G.t; if (G.t < .5) G.bwl.root.position.z = -9 + G.t * 4; else if (G.bwl.name === 'bowl') G.bwl.play('ready', {});
    const p = b.pos(G.tB, tmp); W.ball.position.set(p.x, p.y, p.z); if (!G.bounced && G.tB > b.T) { G.bounced = true; snd.bounce(); W.mark.visible = false; }
    // ring
    if (G.ub) { const rem = (b.tc - G.tB) / G.ts - LEAD, w = CK.windows(G.bt, G.mode, CK.levelBowl(set.bowl).win); if (set.ring && !set.auto && !G.act && rem < .55 && rem > -w.B) { W.ring.visible = true; W.ring.position.set(b.c.x, b.c.y, CK.CZ); const s = .3 + Math.max(0, rem) * 2.6; W.ring.scale.set(s, s, 1); W.ring.material.color.set(Math.abs(rem) < w.P ? 0x58e08a : Math.abs(rem) < w.G ? 0xffd91f : 0xffffff); } else W.ring.visible = false; }
    if (G.ub && set.auto && !G.act) { const now = (G.tB - b.tc) / G.ts + LEAD; if (G.queue == null) { if (now > G.autoErr) G.qLate = true; if (now > LEAD && b.hitsStumps) swing(0, 'defend', 0); } else if (now >= G.autoErr) { swing(G.queue, G.mode, G.qLate ? Math.max(0, now) : G.autoErr); } }
    if (G.aiAct && !G.act) { const now = (G.tB - b.tc) / G.ts + LEAD; if (now >= G.aiAct.err) swing(G.aiAct.theta, G.aiAct.mode, G.aiAct.err); }
    if (!contactCheck()) {
      const missed = !G.act || (G.act.done && G.act.res.kind === 'miss') || G.act.chop;
      if (p.z > MISSZ && (missed || p.z > 9.9)) { const h = b.hitsStumps || (G.act && G.act.chop); if (h && !G.fate) G.fate = !(G.act && G.act.chop) && Math.abs(b.target.x * G.side) < .45 && rnd() < .28 ? 'lbw' : 'bowled'; if (!h) { G.fate = null; finishNoHit(CK.isWide(b, G.side) && !(G.act && Math.abs(p.x - G.st.root.position.x) < 1.2) ? 'wide' : 'keeper'); if (G.ub && G.act && !G.act.done) feedback('Too late'); } else if (G.fate === 'lbw') { const f = G.fate; G.fate = null; finishNoHit(f); } else if (p.z > 9.95) { G.fate = null; finishNoHit('bowled'); } }
    }
  } else if (G.phase === 'after') after(dt);
  else if (G.phase === 'menu') menuScene(dt);
  if (G.shift && G.st) { const s = G.shift; s.t += dt; const k = clamp(s.t / .16, 0, 1); if (G.st.name === 'swing') G.st.root.position.x = s.x0 + (s.x1 - s.x0) * k; if (k >= 1) G.shift = null; }
  for (const f of G.F) if (G.phase !== 'after' && !f.bowler && !f.keeper && f.a.name === 'ready' && W.ball.visible) f.a.face(W.ball.position.x, W.ball.position.z, .1);
  if (G.phase === 'flight' && !G.ub || G.phase === 'flight') { const a = G.wk; if (G.tB > G.ball.T) { if (a.name === 'crouch') a.play('keep', {}); a.k = 18; } }
}
function segAt(t) { let s = G.segs[0]; for (const q of G.segs) if (t >= q.t0) s = q; return s; }
function after(dt) {
  const t = G.t, o = G.out;
  if (!o.done && t >= o.at) announce();
  if (!G.segs) {                                     // no bat on it
    const b = G.ball; G.tB += dt * G.ts; const p = b.pos(G.tB, tmp); const wz = G.wk.root.position.z;
    if (G.kind === 'lbw') { const k = Math.min(1, t / .5); ballTo(W.ball.position.x, Math.max(.06, W.ball.position.y - dt * 1.5), 8.7 - k * .4); }
    else if (G.kind === 'bowled') { ballTo(p.x * .9, Math.max(.06, .3 - t * .5), Math.min(p.z, 10 + t * 3)); }
    else if (!G.taken) { W.ball.position.set(p.x, Math.max(p.y, .06), p.z); if (p.z < wz) { G.wk.root.position.x += clamp(p.x - G.wk.root.position.x, -4 * dt, 4 * dt); G.wk.reach = localTo(G.wk, p.x, Math.max(.25, p.y), p.z > wz - 1 ? wz - .4 : wz - .5); } if (p.z > wz - .42) { G.taken = true; snd.glove(); W.trailOn = false; } }
    else W.ball.position.copy(G.wk.handPos(tmp));
    if (G.ub) { /* hold the batting view */ }
  } else {
    const fin = G.fin; const live = t < fin.t || fin.k === 'bdy' || fin.k === 'stop';
    if (live) { const s = segAt(t), fk = (t - s.t0) * 60, k = Math.min(Math.floor(fk), s.sim.s.length - 1), q = s.sim.s[k], q2 = s.sim.s[Math.min(k + 1, s.sim.s.length - 1)], m = clamp(fk - k, 0, 1); ballTo(q.x + (q2.x - q.x) * m, Math.max(.06, q.y + (q2.y - q.y) * m), q.z + (q2.z - q.z) * m); }
    else { const f = G.F[fin.f]; W.trailOn = false;
      if (G.throw && t > G.throw.t0) { const h = G.throw; if (!h.from) { h.from = f.a.handPos(new V3()).clone(); snd.tick(); } const k = clamp((t - h.t0) / Math.max(.1, h.t1 - h.t0), 0, 1), d = h.from.distanceTo(tmp.set(0, .8, 10 * h.end)); ballTo(h.from.x * (1 - k), h.from.y + (.8 - h.from.y) * k + Math.sin(k * PI) * d * .07, h.from.z + (10 * h.end - h.from.z) * k); }
      else W.ball.position.copy(f.a.handPos(tmp)); }
    moveFielders(dt, t); moveRunners(dt, t); followCam(dt, t);
  }
  if (t >= o.end || (G.skip && o.done && t > o.at + .35)) { G.skip = false; nextBall(); }
}
function localTo(a, x, y, z) { a.root.updateMatrixWorld(true); return a.root.worldToLocal(new V3(x, y, z)); }
function moveFielders(dt, t) {
  const ev = G.evs.find(e => t <= e.t + .1) || G.evs[G.evs.length - 1], fin = G.fin, b = W.ball.position, celebrating = G.out.done && G.out.cls === 'out';
  // helper: the next nearest fielder backs up
  let sup = -1; if (ev) { let bd = 99; G.F.forEach((f, k) => { if (k === ev.f || f.bowler || f.keeper) return; const d = Math.hypot(f.hx - ev.x, f.hz - ev.z); if (d < bd) { bd = d; sup = k; } }); }
  G.F.forEach((f, k) => {
    const a = f.a, p = a.root.position; if (celebrating) { if (a.name === 'celebrate') return; return; }
    let gx = null, gz = null, sp = 0, arrive = null;
    const mine = G.evs.find(e => e.f === k && t < e.t + .5 && t >= e.t0);
    if (mine) {
      if (t < mine.t) { gx = mine.x; gz = mine.z; const d = Math.hypot(gx - p.x, gz - p.z), stop = mine.dive ? .5 : .35; arrive = Math.max(.02, mine.t - t); const dd = Math.max(0, d - stop); if (t - mine.t0 > f.react * .6) sp = Math.min(dd / arrive * 1.02, 9); if (dd < .05) sp = 0;
        const bd = Math.hypot(b.x - p.x, b.z - p.z);
        if (mine.dive && mine.t - t < .26) { if (a.name !== 'dive') { a.k = 26; a.play('dive', {}); } p.x += (gx - p.x) / Math.max(d, .01) * sp * dt; p.z += (gz - p.z) / Math.max(d, .01) * sp * dt; a.face(gx, gz, .5); return; }
        if (mine.c && bd < 9 && sp < 1.5) { a.face(b.x, b.z, .3); a.reach = localTo(a, b.x, clamp(b.y, .3, 2.3), b.z); const L = a.reach.length(); if (L > 2.4) a.reach.multiplyScalar(2.4 / L); if (a.name !== 'catchUp') a.play('catchUp', {}); p.x += (gx - p.x) / Math.max(d, .01) * sp * dt; p.z += (gz - p.z) / Math.max(d, .01) * sp * dt; return; }
      } else if (!mine.ok) { if (a.name !== 'sad') a.play('sad', {}); return; }
      if (!mine.ok && t >= mine.t) return;
    }
    if (fin.f === k && t >= fin.t) { const held = t - fin.t; if (fin.k === 'catch') { a.reach = null; if (a.name !== 'celebrate' && a.name !== 'dive') a.play('celebrate', {}); return; } if (a.name === 'dive' && held < .35) return; if (held < .22) { if (a.name !== 'pickup') a.play('pickup', {}); return; } if (G.throw) { a.face(0, 10 * G.throw.end, .3); if (a.name !== 'throw') a.play('throw', {}); if (held > 1.1) a.play('stand'); } else if (a.name !== 'stand') a.play('stand', {}); return; }
    if (gx === null && k === sup && t < fin.t && t > .4) { const d = Math.hypot(ev.x - p.x, ev.z - p.z); if (d > 6) { gx = ev.x; gz = ev.z; sp = 4.6; } }
    if (gx === null && (f.bowler || f.keeper) && t > .5 && !G.nets) { gx = f.keeper ? 0 : -.5; gz = f.keeper ? 10.7 : -10.7; sp = Math.hypot(gx - p.x, gz - p.z) > .3 ? 4.5 : 0; if (f.keeper) a.reach = null; }
    if (gx !== null && sp > .2) { const d = Math.hypot(gx - p.x, gz - p.z) || 1, st = Math.min(d, sp * dt); p.x += (gx - p.x) / d * st; p.z += (gz - p.z) / d * st; a.face(gx, gz, .25); a.speed = sp; a.k = 18; if (a.name !== 'run') a.play('run', { reach: null }); }
    else { if (a.name === 'run' || (f.keeper && a.name === 'keep' && t > .6)) a.play('ready', { reach: null }); if (a.name === 'ready' || a.name === 'stand') a.face(b.x, b.z, .12); }
  });
}
function moveRunners(dt, t) {
  const N = G.runN, u = clamp((t - .42) / CK.RUN_T, 0, N), s = G.side, done = G.out.done && G.out.cls === 'out';
  const path = v => { const k = Math.floor(v), f = v - k, e = k % 2 ? 1 - f : f; return e; };   // 0 at own end, 1 at the other
  const lane = -Math.sign(G.bx) * 1.35;
  for (const [a, sg, ln, x0, z0] of [[G.st, 1, -lane, -.36 * s, 8.95], [G.ns, -1, lane, -G.bx * 2.5, -9.3]]) {
    if (a.name === 'batCheer') continue;
    if (t < .42 || N <= 0) { if (a === G.ns && a.name !== 'batIdle') a.play('batIdle'); if (a === G.st && a.name === 'swing' && t > 1.1) { a.mirror(s < 0); a.play('batIdle', {}); } continue; }
    if (a === G.st && a.side < 0) a.mirror(false);
    const e = path(u), mv = u < N - .001 && !done, k = clamp((t - .42) / .45, 0, 1), zt = sg * (8.7 - 17.4 * e); a.root.position.z = z0 + (zt - z0) * k; a.root.position.x = (a.x0 === undefined ? x0 : x0) + (ln - x0) * k;
    if (mv) { const dir = (Math.floor(u) % 2 ? 1 : -1) * sg; let d = (dir > 0 ? 0 : PI) - a.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.root.rotation.y += d * .25; if (a.name !== 'batRun') a.play('batRun', {}); } else if (a.name !== 'batIdle') { a.play('batIdle', {}); }
  }
}
function followCam(dt, t) {
  if (t < .16) return; const b = W.ball.position, c = G.cam; const cut = c.cut && !c.did; c.did = true; const held = G.fin && t > G.fin.t + .1 && G.fin.k !== 'bdy';
  const k = Math.min(.46, t * .2), bx = clamp(b.x, -58, 58), bz = clamp(b.z, -60, 60); const px = bx * k * .8, pz = c.base[2] + (bz - c.base[2]) * k, dist = Math.hypot(b.x - px, b.z - pz, b.y - c.base[1]);
  const py = c.base[1] + Math.min(7, dist * .07); const span = clamp(7 + b.y * .25, 7, 13) * (portrait ? 1.35 : .8);
  setCam([px, py, pz], [b.x, Math.max(.8, b.y * .8), b.z], clamp(2 * Math.atan(span / Math.max(8, dist)) * 180 / PI, portrait ? 20 : 14, portrait ? 48 : 36), cut, 3.2, held ? 5 : 9);
}
// backdrop for the menus
let menuA = [];
function menuScene(dt) {
  if (!menuA.length) { clearField(); ump.root.visible = false; W.ball.visible = false; W.resetStumps(); W.mark.visible = W.line.visible = W.ring.visible = false; const me = set.team, ot = me === 'CSK' ? 'MI' : 'CSK'; const list = [[me, me === 'CSK' ? 6 : 4, -.5, 3.0, .25], [ot, ot === 'CSK' ? 6 : 4, .56, 2.4, -.3]]; menuA = list.map(([tm, k, x, z, r]) => { const a = actor(tm, k, 'bat'); a.mirror(false).at(x, z, r); a.play('batIdle', {}); a.k = 14; return a; }); menuA[0].play('batCheer', {}); }
  const t = G.t * .16; setCam(portrait ? [Math.sin(t) * .7, 1.75, 9.6] : [-2.6 + Math.sin(t) * .4, 1.7, 8.6], portrait ? [0, 1.22, 2.6] : [-1.1, 1.25, 2.6], portrait ? 31 : 27, false, 3, 3);
}

// ---------- HUD ----------
function hud() {
  if (G.nets) { const n = G.nets; $('sb').innerHTML = `<div class="tm" style="background:${CK.TEAMS[set.team].main};color:${CK.TEAMS[set.team].ink}">${BADGE[set.team]}Nets</div><div class="sc">${n.k}<small>balls</small></div><div class="nd">${n.perf} perfect<br>${n.best ? 'Best ' + n.best + ' m' : ''}</div><button id="pz" aria-label="Pause"><i></i></button>`; $('sub').innerHTML = `<span class="p"><b>${G.bt ? G.bt.n : ''}</b></span><span class="p">${CK.TEAMS[ctx().bowl].players[n.bowler].n}</span>`; $('ov').innerHTML = ''; $('pz').onclick = pause; return; }
  const i = I(), t = CK.TEAMS[i.bat], nb = need(), bl = ballsLeft(), P = t.players, bw = i.bw[i.bowler] || { b: 0, r: 0, w: 0 };
  $('sb').innerHTML = `<div class="tm" style="background:${t.main};color:${t.ink}">${BADGE[i.bat]}${i.bat}</div><div class="sc">${i.runs}/${i.wk}<small>${CK.overs(i.balls)}</small></div><div class="nd">${nb != null ? `Need <span style="color:#fff">&nbsp;${Math.max(0, nb)}&nbsp;</span> off ${bl}` : `${bl} balls left`}</div><button id="pz" aria-label="Pause"><i></i></button>`;
  const nm = k => nk(P[k]);
  $('sub').innerHTML = `<span class="p"><b>${nm(i.st)} ${i.b[i.st].r}</b> (${i.b[i.st].b})&ensp;${nm(i.ns)} ${i.b[i.ns].r}</span>` + (i.bowler >= 0 ? `<span class="p">${nk(CK.TEAMS[i.bowl].players[i.bowler])} ${bw.w}/${bw.r}</span>` : '') + (i.freehit ? '<span class="p" style="background:#ff5a3c">Free hit</span>' : '');
  $('ov').innerHTML = i.over.slice(-9).map(x => `<span class="${x === '4' ? 'f' : x === '6' ? 's' : x === 'W' ? 'w' : ''}">${x}</span>`).join(''); $('pz').onclick = pause;
}
const rc = $('radar').getContext('2d'); let rt = 0;
function radar(force) {
  rt++; if (!force && rt % 5) return; const x = rc, S = 200, k = S / 2 / 66, px = v => S / 2 + v * k, flip = G.ub ? 1 : -1; x.clearRect(0, 0, S, S); if (G.nets) return; x.fillStyle = '#1d6b33cc'; x.beginPath(); x.arc(S / 2, S / 2, 62 * k, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#d9bd85'; x.fillRect(S / 2 - 4, px(-10), 8, 20 * k);
  for (const f of G.F) { x.fillStyle = f.keeper || f.bowler ? '#ffffffaa' : '#fff'; x.beginPath(); x.arc(px(f.a.root.position.x * flip), px(f.a.root.position.z * flip), f.keeper || f.bowler ? 4 : 6.5, 0, 7); x.fill(); }
  x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(px(G.st.root.position.x * flip), px(G.st.root.position.z * flip), 6, 0, 7); x.fill();
  if (G.queue != null && G.phase !== 'after') { const q = G.mode === 'defend' ? 16 : 58; x.strokeStyle = '#ffd91f'; x.lineWidth = 5; x.beginPath(); x.moveTo(px(0), px(9)); x.lineTo(px(Math.sin(G.queue) * q), px(9 - Math.cos(G.queue) * q)); x.stroke(); }
  if (G.phase === 'after') { x.fillStyle = '#ffd91f'; x.beginPath(); x.arc(px(W.ball.position.x * flip), px(W.ball.position.z * flip), 6, 0, 7); x.fill(); }
}

// ---------- input ----------
let pd = null;
canvas.addEventListener('pointerdown', e => { snd.init(); pd = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), lx: e.clientX, ly: e.clientY, used: false }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
  if (G.phase === 'runup' && !G.ub) tapRelease(); if (G.hold) { G.hold = false; $('hint').classList.add('hid'); G.t = .6; pd.used = true; } });
canvas.addEventListener('pointermove', e => { if (!pd || e.pointerId !== pd.id) return;
  if (G.phase === 'aim') { const k = 5.2 / Math.min(innerWidth, 560), kz = 15 / innerHeight; G.tgt.x = clamp(G.tgt.x - (e.clientX - pd.lx) * k, -1.5, 1.5); G.tgt.z = clamp(G.tgt.z - (e.clientY - pd.ly) * kz * 1.6, -3, 8.9); aimMarks(); $('hint').classList.add('hid'); }
  pd.lx = e.clientX; pd.ly = e.clientY; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
  if (!pd.used && G.ub && Math.hypot(dx, dy) > 26) { pd.used = true; userSwipe(dx, dy); } });
const up = e => { if (pd && !pd.used && G.phase === 'after' && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) < 12) G.skip = true; pd = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => pd = null);
document.addEventListener('touchmove', e => { if (!e.target.closest('#sh,#dels')) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
const setMode = m => { G.mode = m; for (const b of $('modes').children) b.classList.toggle('on', b.dataset.m === m); };
for (const b of $('modes').children) b.addEventListener('pointerdown', () => { snd.init(); snd.tick(); setMode(b.dataset.m); });
$('dels').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; G.del = +b.dataset.k; bowlUI(); aimMarks(); snd.tick(); });
$('flds').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; G.fld = b.dataset.f; const k = { x: G.tgt.x, z: G.tgt.z }; prep(); G.tgt = k; aimMarks(); snd.tick(); });
$('go').addEventListener('click', () => { snd.init(); pressBowl(); });
addEventListener('keydown', e => { if (e.key === '1') setMode('defend'); if (e.key === '2') setMode('drive'); if (e.key === '3') setMode('shot'); if (e.key === ' ') { if (G.phase === 'aim') pressBowl(); else if (G.phase === 'runup' && !G.ub) tapRelease(); else if (G.hold) { G.hold = false; $('hint').classList.add('hid'); } else if (G.phase === 'after') G.skip = true; } });

// ---------- screens ----------
const sh = $('sh');
function sheet(html, cls = 'dim') { sh.className = cls; sh.innerHTML = `<div class="box">${html}</div>`; sh.scrollTop = 0; $('hud').classList.add('hid'); sh.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { snd.init(); snd.tick(); acts[b.dataset.go](b); }); }
function closeSheet() { sh.className = 'hid'; sh.innerHTML = ''; $('hud').classList.remove('hid'); }
function menu() {
  G.phase = 'menu'; G.paused = false; G.nets = null; G.m = null; menuA = []; const sv = store.get('save', null), ok = sv && !sv.done && sv.inns && sv.inns.length; W.board('FIVE OVERS   CSK v MI');
  sheet(`<h1>Five Overs</h1><p style="font-size:21px">CSK v MI under lights. One match, 30 balls each.</p><div class="teams">${['CSK', 'MI'].map(t => `<button class="${t} ${set.team === t ? 'on' : ''}" data-go="team" data-t="${t}" aria-pressed="${set.team === t}">${BADGE[t]}<div>${t}<span>${CK.TEAMS[t].short}</span></div></button>`).join('')}</div><button class="btn pri" data-go="play">Play match</button>${ok ? `<button class="btn" data-go="resume">Resume: ${CK.inn(sv).bat} ${CK.inn(sv).runs}/${CK.inn(sv).wk} (${CK.overs(CK.inn(sv).balls)})</button>` : ''}<div class="two"><button class="btn" data-go="nets">Nets</button><button class="btn" data-go="settings">Settings</button></div>`, 'menu'); W.idle = .12;
}
function settings(back) {
  const word = n => n <= 2 ? 'Very easy' : n <= 4 ? 'Easy' : n <= 6 ? 'Normal' : n <= 8 ? 'Hard' : 'Very hard';
  const sl = (id, n, sub) => `<label class="sl"><em id="${id}v">${set[id]} · ${word(set[id])}</em>${n}<input type="range" id="${id}s" min="1" max="10" step="1" value="${set[id]}"><small><span>${sub}</span></small></label>`;
  sheet(`<h2>Settings</h2>${sl('bat', 'AI batting', 'How well they bat against you')}${sl('bowl', 'AI bowling', 'How fast, accurate and hard to time')}<button class="tog" data-go="auto" aria-pressed="${set.auto}"><span>Auto bat timing<small>You pick the shot, your batter times it</small></span><i></i></button><button class="tog" data-go="ring" aria-pressed="${set.ring}">Timing ring<i></i></button><button class="tog" data-go="sound" aria-pressed="${set.sound}">Sound<i></i></button><button class="btn pri" data-go="${back}">Done</button>`);
  for (const id of ['bat', 'bowl']) $(id + 's').oninput = e => { set[id] = +e.target.value; $(id + 'v').textContent = set[id] + ' · ' + word(set[id]); saveSet(); };
}
function pause() { G.paused = true; sheet(`<h2>Paused</h2><button class="btn pri" data-go="unpause">Carry on</button>${G.nets ? `<div class="two"><button class="btn" data-go="nkind">${G.nets.kind === 'spin' ? 'Face pace' : 'Face spin'}</button><button class="btn" data-go="nbat">Next batter</button></div>` : '<button class="btn" data-go="card">Scorecard</button>'}<button class="btn" data-go="psettings">Settings</button><button class="btn" data-go="quit">${G.nets ? 'Leave nets' : 'Save and leave'}</button>`); }
function toss() {
  sheet(`<h2>Call the toss</h2><div class="coin" id="coin">₹</div><div class="two"><button class="btn pri" data-go="call">Heads</button><button class="btn pri" data-go="call">Tails</button></div>`);
}
function afterToss(won) {
  if (won) sheet(`<div class="coin">₹</div><h2>You won the toss</h2><p>Bat first and set a total, or bowl first and chase.</p><div class="two"><button class="btn pri" data-go="first" data-b="1">Bat</button><button class="btn pri" data-go="first" data-b="0">Bowl</button></div>`);
  else { const bat = Math.random() < .4; sheet(`<div class="coin">₹</div><h2>${G.m.ai} won the toss and will ${bat ? 'bat' : 'bowl'}</h2><button class="btn pri" data-go="first" data-b="${bat ? 0 : 1}">${bat ? 'Take the field' : 'Pad up'}</button>`); }
}
function beginInnings(bat) { CK.startInnings(G.m, bat); closeSheet(); clearField(); menuA = []; G.del = 0; G.tgt = { x: .1, z: 4.2 }; W.idle = .1; newOver(); }
function pickBowler(op) {
  const i = I(), P = CK.TEAMS[i.bowl].players, kn = { fast: 'Pace', off: 'Off spin', sla: 'Left-arm spin', lws: 'Left-arm wrist spin' };
  sheet(`<h2>Over ${Math.floor(i.balls / 6) + 1}: who bowls?</h2><p>${CK.TEAMS[i.bat].name} ${i.runs}/${i.wk}${need() != null ? `, need ${need()} off ${ballsLeft()}` : ''}</p>${op.map(k => { const b = P[k].bowl, f = i.bw[k]; return `<button class="bwl" data-go="bowler" data-k="${k}"><div>${P[k].n}<span>${b.k === 'fast' && b.hand === 'L' ? 'Left-arm pace' : kn[b.k]}, control ${Math.round(b.acc * 100)}</span></div><em>${f ? `${f.w}/${f.r}` : b.kmh + ' km/h'}</em></button>`; }).join('')}`);
}
function card() {
  const m = G.m; return m.inns.map(i => { const P = CK.TEAMS[i.bat].players, Q = CK.TEAMS[i.bowl].players; return `<h3 class="${i.bat}"><span>${CK.TEAMS[i.bat].short}</span><span>${i.runs}/${i.wk} (${CK.overs(i.balls)})</span></h3><table><tr><th>Batting</th><th>R</th><th>B</th><th>4s</th><th>6s</th></tr>${i.b.map((b, k) => b.in ? `<tr><td>${P[k].n}${b.out ? `<small>${b.out}</small>` : '<small>not out</small>'}</td><td><b>${b.r}</b></td><td>${b.b}</td><td>${b.f}</td><td>${b.s}</td></tr>` : '').join('')}<tr><td>Extras</td><td>${i.extras}</td><td></td><td></td><td></td></tr></table><table><tr><th>Bowling</th><th>O</th><th>R</th><th>W</th></tr>${Object.entries(i.bw).map(([k, b]) => `<tr><td>${Q[k].n}</td><td>${CK.overs(b.b)}</td><td>${b.r}</td><td><b>${b.w}</b></td></tr>`).join('')}</table>`; }).join('');
}
function showBreak() { const a = G.m.inns[0]; G.phase = 'idle'; G.brk = true; const you = G.m.ai === a.bat; sheet(`<h2>${CK.TEAMS[a.bat].name} make ${a.runs}/${a.wk}</h2><p>${you ? 'You need' : CK.TEAMS[a.bowl].name + ' need'} ${a.runs + 1} to win from ${G.m.overs * 6} balls.</p><button class="btn pri" data-go="second">${you ? 'Start the chase' : 'Defend it'}</button><button class="btn" data-go="bcard">Scorecard</button>`); }
function showResult() {
  const d = G.m.done; G.phase = 'idle'; store.set('save', null); const won = d.w === G.m.you; let best = null; G.m.inns.forEach(i => { i.b.forEach((b, k) => { const s = b.r + b.s * 2 + b.f + (b.b && b.r / b.b > 1.8 ? 4 : 0); if (b.r && (!best || s > best.s)) best = { s, n: CK.TEAMS[i.bat].players[k].n, t: `${b.r} off ${b.b}` }; }); Object.entries(i.bw).forEach(([k, b]) => { const s = b.w * 14 - b.r * .5 + 4; if (b.w && (!best || s > best.s)) best = { s, n: CK.TEAMS[i.bowl].players[k].n, t: `${b.w}/${b.r}` }; }); });
  if (won) { W.cheer = 1.2; W.burst(0, 8, 0, 1.4); snd.roar(true); } sheet(`<h2 style="font-size:46px">${d.w ? (won ? 'You win!' : `${d.w} win`) : 'Match tied'}</h2><p>${d.w ? `${CK.TEAMS[d.w].name} won by ${d.by}.` : 'Nothing between the two sides.'}${best ? ` Player of the match: ${best.n}, ${best.t}.` : ''}</p>${card()}<button class="btn pri" data-go="play">Play again</button><button class="btn" data-go="menu">Menu</button>`);
}
const acts = {
  team(b) { set.team = b.dataset.t; saveSet(); menu(); }, play() { G.nets = null; G.m = CK.newMatch({ you: set.team }); toss(); },
  call() { const c = $('coin'); sh.querySelectorAll('.btn').forEach(b => b.disabled = true); c.classList.add('sp'); setTimeout(() => afterToss(Math.random() < .5), 1050); },
  first(b) { const y = b.dataset.b === '1'; beginInnings(y ? G.m.you : G.m.ai); }, second() { beginInnings(G.m.inns[0].bowl); }, bowler(b) { CK.setBowler(G.m, +b.dataset.k); closeSheet(); prep(); },
  resume() { G.m = store.get('save', null); G.nets = null; closeSheet(); menuA = []; const i = I(), n = i.bat === G.m.ai; G.aiFld = 'normal'; if (i.wk >= 10 || i.balls >= G.m.overs * 6) showBreak(); else if (i.bowler < 0 || (i.balls && i.balls % 6 === 0 && i.prev === i.bowler)) newOver(); else prep(); },
  nets() { G.m = null; closeSheet(); menuA = []; G.nets = { n: 0, k: 0, perf: 0, best: 0, kind: 'fast', st: 0, bowler: 0 }; G.nets.bowler = pickNetBowler(); W.board('NETS'); prep(); },
  nkind() { G.nets.kind = G.nets.kind === 'spin' ? 'fast' : 'spin'; G.nets.bowler = pickNetBowler(); acts.unpause(); prep(); }, nbat() { G.nets.st = (G.nets.st + 1) % 11; acts.unpause(); prep(); },
  settings() { settings('menu'); }, psettings() { settings('back'); }, back() { pause(); }, menu, unpause() { closeSheet(); G.paused = false; last = performance.now(); }, card() { sheet(`<h2>Scorecard</h2>${card()}<button class="btn pri" data-go="back">Back</button>`); }, bcard() { sheet(`<h2>Scorecard</h2>${card()}<button class="btn pri" data-go="brk">Back</button>`); }, brk() { showBreak(); }, quit() { clearField(); menu(); },
  auto(b) { set.auto = !set.auto; saveSet(); b.setAttribute('aria-pressed', set.auto); },
  ring(b) { set.ring = !set.ring; saveSet(); b.setAttribute('aria-pressed', set.ring); }, sound(b) { set.sound = !set.sound; saveSet(); b.setAttribute('aria-pressed', set.sound); }
};

// ---------- main loop ----------
let last = performance.now(), acc = 0, fc = 0;
function step(dt) {
  if (!G.paused) { tick(dt); if (['wait', 'aim', 'runup', 'flight', 'after'].includes(G.phase)) radar(); }
  W.update(dt); snd.crowd(W.cheer);
  if (!G.paused) { for (const k in pool) if (pool[k].live) pool[k].update(dt); if (ump.root.visible) ump.update(dt); }
  const a = 1 - Math.exp(-dt * camS.kp), b = 1 - Math.exp(-dt * camS.kl); camS.p.lerp(camS.wp, a); camS.l.lerp(camS.wl, b); camS.f += (camS.wf - camS.f) * a; cam.position.copy(camS.p); if (cam.fov !== camS.f) { cam.fov = camS.f; cam.updateProjectionMatrix(); } cam.lookAt(camS.l);
  W.crowdMat.uniforms.sc.value = R.domElement.height / (2 * Math.tan(cam.fov * PI / 360));
}
function frame(now) {
  if (!window.__manual) requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05); step(dt); R.render(scene, cam);
  // drop resolution if the phone can't hold 60
  if (raw < .2) { acc += raw; if (++fc === 90) { const ms = acc / 90 * 1000; if (ms > 19.5 && dpr > 1) { dpr = Math.max(1, dpr - .25); R.setPixelRatio(dpr); resize(); } acc = 0; fc = 0; } }
}
setMode('drive'); G.aiFld = 'normal'; menu(); setCam([0, 1.75, 9.6], [0, 1.22, 2.6], 31, true); $('ld').remove();
document.fonts && document.fonts.load('800 40px "Saira Condensed"').then(() => { W._b = ''; W.board('FIVE OVERS   CSK v MI'); purge(); menuA = []; }).catch(() => { });
document.addEventListener('visibilitychange', () => { if (document.hidden && !['menu', 'idle'].includes(G.phase) && !G.paused && sh.className === 'hid') pause(); });
window.__g = { G, step, render: () => R.render(scene, cam), R, scene, userSwipe, pressBowl, tapRelease, acts, setMode, set, cam };
requestAnimationFrame(frame);
})();
