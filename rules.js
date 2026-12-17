// Cricket rules, physics and AI. No graphics in here, so it can be simulated in node.
const CK = (() => {
const G = 9.81, DRAG = 0.0071, STUMP_Z = 10.06, CREASE_Z = 8.84, CZ = 8.45, ROPE = 62, BALL_R = 0.036;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const gauss = (s = 1) => s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- squads ----------
const data = typeof TEAMDATA !== 'undefined' ? { TEAMDATA, PL, IDS, NIDS, LIDS } : require('./data.js');
const TEAMS = data.TEAMDATA, DB = data.PL, ALL = data.IDS, NAT = data.NIDS || [], LEG = data.LIDS || [];
// three sets of teams: IPL, national sides and the all-time Legends
const SETS = { ipl: ALL, nat: NAT, leg: LEG }, setOf = t => LEG.includes(t) ? 'leg' : NAT.includes(t) ? 'nat' : 'ipl', poolOf = t => SETS[setOf(t)], EVERY = [...ALL, ...NAT, ...LEG];
// n teams for a tournament: the given ones first, then the rest of their set, then (when mix is on, or the set runs out) teams from the other sets
const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const fillTeams = (mine, n, mix) => { const own = poolOf(mine[0]).filter(t => !mine.includes(t)), rest = EVERY.filter(t => !mine.includes(t) && !own.includes(t)); return [...mine, ...(mix ? shuf([...own, ...rest]) : [...shuf(own), ...shuf(rest)])].slice(0, n); };
// put eleven players (by id) on the field for a team, in batting order
function setXI(t, ids) {
  const T = TEAMS[t], ps = ids.map(x => DB[x]).slice().sort((a, b) => a.pos - b.pos || b.bat - a.bat); T.players = ps;
  const score = p => p.role === 'W' ? 2 + p.ovr / 100 : p.role === 'K' ? 1 + p.ovr / 100 : 0; T.wk = ps.reduce((w, p, i) => score(p) > score(ps[w]) ? i : w, 0);
  if (!score(ps[T.wk])) T.wk = ps.findIndex(p => !p.bowl) < 0 ? 0 : ps.findIndex(p => !p.bowl);
  const c = ps.findIndex(p => p.pid === T.capP); T.cap = c >= 0 ? c : ps.reduce((w, p, i) => p.ovr > ps[w].ovr ? i : w, 0); return ps.map(p => p.pid);
}
const canBowl = p => p.bowl && p.bowl.acc >= .44, isKeeper = p => p.role === 'W' || p.role === 'K';
const xiProblem = ids => { const ps = ids.map(x => DB[x]), os = ps.filter(p => p.os).length; return ps.length !== 11 ? `Pick 11 players, you have ${ps.length}` : os > 4 ? `Only 4 overseas players allowed, you have ${os}` : !ps.some(isKeeper) ? 'You need a wicketkeeper' : ps.filter(canBowl).length < 5 ? 'You need at least 5 bowlers' : ''; };
// strongest legal eleven from a squad
function autoXI(ids) {
  const ps = ids.map(x => DB[x]), bat = p => p.bat * 70 + p.pow * 22, bowl = p => p.bowl ? p.bowl.acc * 80 + (p.bowl.k === 'fast' ? (p.bowl.kmh - 130) * .5 : 2) : 0, wB = [1, 1, 1, 1, 1, .9, .7, .5, .3, .2, .1], wO = [1.15, 1.15, 1.1, 1.1, 1, .55, .2]; let best = null;
  const val = c => { const b = c.map(bat).sort((x, y) => y - x), o = c.map(bowl).sort((x, y) => y - x); let s = 0; for (let i = 0; i < 11; i++) s += b[i] * wB[i]; for (let i = 0; i < 7; i++) s += o[i] * wO[i]; const os = c.filter(p => p.os).length, nb = c.filter(canBowl).length; if (os > 4) s -= (os - 4) * 200; if (!c.some(isKeeper)) s -= 200; if (nb < 5) s -= (5 - nb) * 120; return s; };
  // hill climb from a few starts: quick even with a big squad
  for (let t = 0; t < 4; t++) { let c = ps.slice().sort((a, b) => (t ? Math.random() - .5 : b.ovr - a.ovr)).slice(0, 11), v = val(c), up = true; while (up) { up = false; for (const p of ps) if (!c.includes(p)) for (let i = 0; i < 11; i++) { const d = c.slice(); d[i] = p; const w = val(d); if (w > v + .01) { c = d; v = w; up = true; break; } } } if (!best || v > best.v) best = { c, v }; }
  return best.c.map(p => p.pid);
}
for (const t of EVERY) setXI(t, TEAMS[t].first);
const bowlersOf = t => TEAMS[t].players.map((p, i) => p.bowl ? i : -1).filter(i => i >= 0);
const isSpin = b => b.k !== 'fast';

// ---------- deliveries ----------
// swing: sideways drift in the air (m/s2, + = away from a right-hander on the +x side); turn: sideways speed after pitching (m/s)
const env = { dew: false };      // dew: the ball grips less for spinners
function deliveries(bowl, batSide) {
  if (bowl.k === 'fast') return [
    { id: 'seam', n: 'Fast', sp: 1, swing: 0, turn: 0, d: .05 },
    { id: 'out', n: 'Swing away', sp: .97, swing: 7 * batSide, turn: .5 * batSide, d: .14 },
    { id: 'in', n: 'Swing in', sp: .97, swing: -7 * batSide, turn: -.5 * batSide, d: .14 },
    { id: 'cut', n: 'Cutter', sp: .92, swing: 0, turn: 2.0 * (bowl.hand === 'R' ? -1 : 1), d: .17 },
    { id: 'slow', n: 'Slower', sp: .74, swing: 0, turn: 0, d: .3 },
  ];
  // natural turn direction in world x: off spin (right arm) turns +x -> the right-hander's leg side is -x, so it turns toward -x
  const dir = bowl.k === 'off' || bowl.k === 'lws' ? -1 : 1;
  const nm = { off: ['Off break', 'Carrom'], sla: ['Orthodox', 'Arm ball'], lws: ['Wrist spin', 'Wrong one'], leg: ['Leg break', 'Googly'] }[bowl.k];
  const big = (bowl.k === 'lws' || bowl.k === 'leg' ? 1.15 : 1) * (env.dew ? .6 : 1);
  return [
    { id: 'stock', n: nm[0], sp: 1, swing: 0, turn: 2.1 * dir * big, d: .16 },
    { id: 'other', n: nm[1], sp: 1.02, swing: 0, turn: (bowl.k === 'sla' ? -.35 : -1.8) * dir * big, d: .24 },
    { id: 'flight', n: 'Flighted', sp: .84, swing: 0, turn: 2.8 * dir * big, d: .2 },
    { id: 'quick', n: 'Quicker', sp: 1.18, swing: 0, turn: .9 * dir * big, d: .15 },
  ];
}
// Build an analytic ball flight from release point to pitching point and on to the stumps.
function makeBall(rel, target, kmh, del, spin) {
  const vz = kmh / 3.6 * .97, T = (target.z - rel.z) / vz, ax = del.swing || 0;
  const vx = (target.x - rel.x - .5 * ax * T * T) / T, vy = (BALL_R - rel.y + .5 * G * T * T) / T;
  const vyb = vy - G * T, e = spin ? .6 : .5, keep = spin ? .78 : .86;
  const ball = { rel, target, kmh, del, spin, T, vx2: vx + ax * T + (del.turn || 0) * (spin ? 1 : .9), vy2: -vyb * e, vz2: vz * keep };
  ball.pos = (t, o = {}) => {
    if (t <= T) { o.x = rel.x + vx * t + .5 * ax * t * t; o.y = rel.y + vy * t - .5 * G * t * t; o.z = rel.z + vz * t; }
    else {
      const u = t - T; o.x = target.x + ball.vx2 * u; o.z = target.z + ball.vz2 * u;
      const tb = 2 * ball.vy2 / G;
      if (u < tb) o.y = BALL_R + ball.vy2 * u - .5 * G * u * u;
      else { const w = u - tb, v = ball.vy2 * .45, t2 = 2 * v / G; o.y = w < t2 ? BALL_R + v * w - .5 * G * w * w : BALL_R; }
    }
    return o;
  };
  ball.timeAt = z => z <= target.z ? (z - rel.z) / vz : T + (z - target.z) / ball.vz2;
  ball.tc = ball.timeAt(CZ); ball.c = ball.pos(ball.tc);
  ball.ts = ball.timeAt(STUMP_Z - .05); ball.s = ball.pos(ball.ts);
  ball.hitsStumps = Math.abs(ball.s.x) < .15 && ball.s.y < .745;
  return ball;
}
// LBW: where it pitched, where it hit the pad, and where it would have gone. x is measured with the batter's off side positive.
const PADZ = 8.72, SW = .114;
const padHit = (ball, side) => { const p = ball.pos(ball.timeAt(PADZ)), x = p.x * side; return p.y < .64 && x > -.5 && x < .26; };
const lbwTrack = (ball, side, shot) => {
  const px = ball.target.x * side, ip = ball.pos(ball.timeAt(PADZ)), ix = ip.x * side, s = ball.s, sx = Math.abs(s.x);
  const pitch = px < -(SW + .02) ? 'Outside leg' : px > SW + .02 ? 'Outside off' : 'In line';
  let impact = Math.abs(ix) <= SW ? 'In line' : Math.abs(ix) < SW + BALL_R ? "Umpire's call" : 'Outside'; if (impact === 'Outside' && ix > 0 && !shot) impact = 'In line';
  const wickets = sx <= SW && s.y <= .71 ? 'Hitting' : sx < SW + BALL_R && s.y < .745 ? "Umpire's call" : 'Missing';
  const out = pitch !== 'Outside leg' && impact !== 'Outside' && wickets !== 'Missing', uc = out && (impact === "Umpire's call" || wickets === "Umpire's call");
  const close = wickets !== 'Missing' || sx < .3, near = Math.min(Math.abs(sx - SW), Math.abs(Math.abs(ix) - SW));
  return { pitch, impact, wickets, out, uc, close, near, ip: { x: ip.x, y: ip.y, z: PADZ } };
};
const isWide = (ball, side) => { const x = ball.pos(ball.timeAt(CREASE_Z)).x * side; return x > 1.05 || x < -.78 || ball.s.y > 2.35; };
function lengthName(z, spin) { if (z > 8.1) return 'Yorker'; if (z > (spin ? 6.9 : 5.9)) return 'Full'; if (z > (spin ? 4.6 : 2.4)) return 'Good length'; return z > -.6 || spin ? 'Short' : 'Bouncer'; }

// where to pitch it so that it reaches the batter on a given line
const relOf = bowl => ({ x: bowl.hand === 'R' ? .45 : -.45, y: 2.2, z: -8.8 });
function aimFor(bowl, del, z, kmh, want) {
  const at = tx => { const b = makeBall(relOf(bowl), { x: tx, z }, kmh, del, isSpin(bowl)); return b.pos(b.timeAt(CREASE_Z)).x; };
  const p = at(0), q = at(1) - p; return (want - p) / q;
}
// AI bowler choosing what to bowl at the user
function aiDelivery(bowl, batSide, ctx) {
  const spin = isSpin(bowl), ds = deliveries(bowl, batSide), death = ctx.ballsLeft <= 10;
  let del = rnd() < .42 ? ds[0] : pick(ds); let z, r = rnd();
  if (spin) z = r < .6 ? rnd(4.9, 6.6) : r < .85 ? rnd(6.6, 8) : rnd(3, 4.6);
  else if (r < (death ? .3 : .12)) z = rnd(8.1, 8.8);
  else if (r < .4) z = rnd(6, 7.6);
  else if (r < .8) z = rnd(2.6, 5.2);
  else z = rnd(-2.2, .8);
  const acc = Math.min(.98, bowl.acc * (ctx.acc || 1)), sd = .32 - .16 * acc; let x = (.2 + gauss(sd)) * batSide;
  if (rnd() < .22) x -= .34 * batSide;
  if (rnd() < .035) x = rnd(1.15, 1.35) * batSide;
  z = clamp(z + gauss(.6 - .4 * acc), -3, 8.9);
  const kmh = bowl.kmh * del.sp * rnd(.97, 1.03);
  return { del, target: { x: clamp(aimFor(bowl, del, z, kmh, x), -1.4, 1.4), z }, kmh };
}

// ---------- batting ----------
const MODES = {
  defend: { n: 'Defend', win: 1.45 }, drive: { n: 'Drive', win: 1 }, shot: { n: 'Shot', win: .84 }
};
const BASE = { P: .038, G: .09, B: .165 };
function windows(batter, mode, winMul) {
  const k = (.74 + .34 * batter.bat) * MODES[mode].win * winMul;
  return { P: BASE.P * k, G: BASE.G * k, B: BASE.B * k };
}
// how well the chosen direction suits where the ball is
function shotMatch(theta, side, c, mode) {
  const o = Math.sin(theta) * side, f = Math.cos(theta), l = c.x * side + .32;     // l: distance outside the batter's body
  const lineIdeal = clamp((l - .38) / .5, -1, 1), short = c.y > .85, full = c.y < .3;
  let pen = .3 * clamp(Math.abs(o - lineIdeal) - .75, 0, 1.2);
  const fi = short ? -.1 : full ? .75 : .45;
  pen += .24 * clamp(Math.abs(f - fi) - .65, 0, 1.4);
  if (mode === 'shot' && c.y < .16) pen += .22;         // lofting a yorker
  if (short && mode === 'defend') pen += .05;
  return clamp(1 - pen, .42, 1);
}
// Turns timing + direction into what comes off the bat
function resolveHit({ theta, mode, err, win, batter, c, side }) {
  const a = Math.abs(err), early = err < 0, pow = batter.pow;
  let label, tq, band;
  if (a <= win.P) { band = 'P'; label = 'Perfect'; tq = 1 - .08 * a / win.P; }
  else if (a <= win.G) { band = 'G'; label = 'Good'; tq = .9 - .24 * (a - win.P) / (win.G - win.P); }
  else if (a <= win.B) { band = 'B'; label = early ? 'Early' : 'Late'; tq = .56 - .3 * (a - win.G) / (win.B - win.G); }
  else return { kind: 'miss', label: early ? 'Too early' : 'Too late' };
  const m = shotMatch(theta, side, c, mode); let q = clamp(tq * m + gauss(.03), .1, 1);
  if (band === 'P' && m < .7) label = 'Wrong shot'; 
  const bad = band === 'B', off = Math.sin(theta) * side;
  // edges
  if (bad && rnd() < (mode === 'defend' ? .18 : mode === 'shot' ? .36 : .3)) {
    if (!early) { const ang = side * rnd(2.3, 2.95), v = rnd(19, 29), el = rnd(0, .34); return { kind: 'edge', label: 'Edged', q, v: vec(ang, v, el) }; }
    const r = rnd();
    if (r < .12 && c.y < .75) return { kind: 'chop', label: 'Chopped on', q };
    if (r < .45) return { kind: 'edge', label: 'Inside edge', q, v: vec(-side * rnd(2.5, 2.95), rnd(14, 22), rnd(-.06, .1)) };
    return { kind: 'edge', label: 'Top edge', q, v: vec(theta + rnd(-1.1, 1.1), rnd(15, 22), rnd(.9, 1.3)) };
  }
  const drift = (early ? -1 : 1) * side * (a / win.B) * .62;       // early drags to leg, late slices to off
  const th = theta + drift + gauss(band === 'P' ? .035 : .075);
  let v, el;
  if (mode === 'defend') { v = rnd(2.5, 6) + (bad ? 2 : 0); el = bad && rnd() < .16 ? rnd(.2, .5) : rnd(-.25, -.02); }
  else if (mode === 'drive') {
    v = 12 + 23 * q * (.6 + .4 * pow); el = band === 'P' ? rnd(-.03, .08) : band === 'G' ? rnd(-.05, .17) : rnd(.02, .46);
    if (m < .75) el += rnd(0, .16);
  } else {
    v = 15 + 22 * q * (.5 + .5 * pow); el = band === 'P' ? rnd(.5, .66) : band === 'G' ? rnd(.42, .78) : rnd(.6, 1.15);
  }
  const behind = Math.cos(th) < -.35; if (behind && mode !== 'defend') v *= .86;
  return { kind: 'hit', label, q, v: vec(th, v, el), band };
}
const vec = (th, v, el) => ({ x: Math.sin(th) * Math.cos(el) * v, y: Math.sin(el) * v, z: -Math.cos(th) * Math.cos(el) * v });

// ---------- ball after the hit ----------
function simulate(p0, v0, o = {}) {
  const dt = 1 / 60, dr = o.drag === undefined ? DRAG : o.drag;
  const s = []; let x = p0.x, y = p0.y, z = p0.z, vx = v0.x, vy = v0.y, vz = v0.z, b = 0, roll = false, t = 0, out = null;
  for (let i = 0; i < 660; i++) {
    const r = Math.hypot(x, z); s.push({ x, y, z, b, t, v: Math.hypot(vx, vz), r });
    if (out === null && r >= ROPE) out = { i, six: b === 0 && y > .05 };
    if (out && (o.far ? b > 0 : i > out.i + 70)) break;
    if (!roll) {
      const sp = Math.hypot(vx, vy, vz), k = dr * sp * dt; vx -= vx * k; vz -= vz * k; vy -= vy * k + G * dt;
      x += vx * dt; y += vy * dt; z += vz * dt;
      if (y < BALL_R) { y = BALL_R; b++; if (vy > -1.5) { roll = true; vy = 0; } else { vy *= -.42; vx *= .82; vz *= .82; } }
    } else {
      const sp = Math.hypot(vx, vz); if (sp < .25) break;
      const d = (1.9 + .085 * sp) * dt / sp; vx -= vx * Math.min(1, d); vz -= vz * Math.min(1, d); x += vx * dt; z += vz * dt;
    }
    t += dt;
  }
  return { s, out, carry: Math.hypot((s.find(q => q.b > 0) || s[s.length - 1]).x, (s.find(q => q.b > 0) || s[s.length - 1]).z - CZ) };
}
// fielding positions for a right-hander (off side = +x)
const FIELDS = {
  attack: { n: 'Attacking', pos: [[2.4, 18.6, 'slip'], [25, 6, 'point'], [21, -9, 'cover'], [10, -21, 'mid-off'], [-10, -21, 'mid-on'], [-23, -4, 'midwicket'], [-47, 22, 'deep square'], [-20, -49, 'long-on'], [41, -33, 'deep cover']] },
  normal: { n: 'Balanced', pos: [[25, 8, 'point'], [23, -7, 'cover'], [11, -20, 'mid-off'], [-24, 0, 'midwicket'], [-18, -51, 'long-on'], [-49, -18, 'deep midwicket'], [-36, 41, 'fine leg'], [50, -14, 'deep cover'], [26, 46, 'third man']] },
  defend: { n: 'Defensive', pos: [[19, 21, 'short third'], [24, 4, 'point'], [-21, 24, 'short fine'], [-23, -5, 'midwicket'], [47, -24, 'deep cover'], [18, -51, 'long-off'], [-18, -51, 'long-on'], [-46, -26, 'deep midwicket'], [-53, 10, 'deep square']] },
  offtrap: { n: 'Off-side trap', pos: [[2.4, 18.6, 'slip'], [25, 6, 'point'], [21, -9, 'cover'], [15, -16, 'extra cover'], [10, -21, 'mid-off'], [47, -24, 'deep cover'], [48, 14, 'deep point'], [26, 46, 'third man'], [-12, -21, 'mid-on']] },
  legtrap: { n: 'Leg-side trap', pos: [[-3.6, 6.6, 'short leg'], [-25, 8, 'square leg'], [-23, -5, 'midwicket'], [-53, 10, 'deep square'], [-36, 41, 'fine leg'], [-49, -18, 'deep midwicket'], [-18, -51, 'long-on'], [25, 6, 'point'], [11, -20, 'mid-off']] },
  death: { n: 'Death', pos: [[-36, 41, 'fine leg'], [26, 46, 'third man'], [-53, 10, 'deep square'], [-46, -26, 'deep midwicket'], [-18, -51, 'long-on'], [18, -51, 'long-off'], [47, -24, 'deep cover'], [24, 4, 'point'], [-24, 0, 'midwicket']] },
  web: { n: 'Spin web', pos: [[2.4, 18.6, 'slip'], [3.6, 6.6, 'silly point'], [-3.6, 6.6, 'short leg'], [-2.6, 12, 'leg slip'], [21, -9, 'cover'], [10, -21, 'mid-off'], [-10, -21, 'mid-on'], [-23, -4, 'midwicket'], [-49, -18, 'deep midwicket']] }
};
function fieldSetup(name, side, spin) {
  return FIELDS[name].pos.map(([x, z, n]) => ({ x: (n === 'slip' && spin ? 1.5 : x) * side, z: n === 'slip' && spin ? 12.6 : z, n }));
}
// who gets to the ball first, and how comfortable it is
function planFielding(sim, fielders, t0 = 0) {
  const end = sim.out ? sim.out.i : sim.s.length; let best = null, bestCatch = null;
  fielders.forEach((f, idx) => {
    if (f.skip) return; let groundDone = false;
    for (let k = Math.max(2, Math.round(t0 * 60)); k < end; k++) {
      const q = sim.s[k], t = q.t - t0; if (q.r > ROPE - .4) continue;
      const d = Math.hypot(f.x - q.x, f.z - q.z), need = f.react + Math.max(0, d - .9) / f.sp, slack = t - need;
      const dive = slack < 0 && t - (f.react + Math.max(0, d - 2.1) / f.sp) >= 0;
      if (slack < 0 && !dive) continue;
      if (q.b === 0) { if (q.y > 2.35 || q.y < .12) { if (q.y > 2.35) continue; } 
        const c = { idx, k, t, dive, slack, catch: true, v: q.v, d }; if (!bestCatch || slack - (dive ? 2 : 0) > bestCatch.slack - (bestCatch.dive ? 2 : 0)) bestCatch = c; }
      else if (!groundDone && q.y < 1.6) { groundDone = true; const c = { idx, k, t, dive, slack, catch: false, v: q.v, d }; if (!best || c.k < best.k) best = c; }
    }
  });
  if (bestCatch) {
    const c = bestCatch; let p = c.dive ? .42 : .9 + clamp(c.slack, 0, .6) * .13; if (c.t < .75) p *= .55 + .4 * c.t; if (c.v > 30) p *= .85;
    c.p = clamp(p, .08, .98); return c;
  }
  if (best) best.p = best.dive ? .72 : .965; return best;
}
const RUN_T = 2.72;
function runsFor(tField, throwDist, aggr = .3) {
  const tb = tField + .75 + throwDist / 25; let n = 0, risk = null;
  while (n < 3) { const slack = tb - (n + 1) * RUN_T; if (slack > .12) n++; else { if (slack > -.34 && rnd() < aggr * .34) risk = { run: n + 1, p: clamp(.3 - slack * .75, .18, .6) }; break; } }
  return { n, risk, tb };
}

// ---------- AI batting ----------
function aiBat(ball, ctx) {
  const { batter, side, ballsLeft, wktsLeft, need, hist, skill } = ctx, del = ball.del, z = ball.target.z, spin = ball.spin;
  const x = ball.c.x * side; let d = 0;
  d += spin ? (z > 7.2 ? .12 : z > 4.4 ? .3 : .08) : z > 8.05 ? .5 : z > 6 ? .1 : z > 2.2 ? .3 : z > -.8 ? .18 : .34;
  d += x > -.12 && x < .4 ? .14 : x > .8 ? .06 : 0;
  const last = hist[hist.length - 1], rep = hist.slice(-4).filter(h => h.id === del.id && Math.abs(h.z - z) < 1.3 && Math.abs(h.x - ball.target.x) < .3).length;
  d += del.id === 'slow' ? (last && last.id === 'slow' ? .06 : .3) : del.d; d += spin ? 0 : clamp((ball.kmh - 132) / 110, -.06, .12); d -= .17 * rep;
  if (last && Math.abs(last.z - z) > 4) d += .08;
  d = clamp(d + (ball.bonus || 0), 0, 1);
  if (isWide(ball, side)) return { leave: true, d };
  const rr = need != null ? need / Math.max(1, ballsLeft) : ctx.par || 1.75, push = clamp((rr - 1) * .45 + (ballsLeft < 12 ? .14 : 0) + (wktsLeft > 6 ? .1 : wktsLeft < 3 ? -.12 : 0), .05, .75) * (.55 + .5 * batter.pow);
  let mode; const r = rnd(), loft = clamp(push * (1.05 - d * .75), .03, .75), def = clamp(.3 * d + .06 - push * .25, .02, .32);
  mode = r < loft ? 'shot' : r > 1 - def ? 'defend' : 'drive';
  // look for a gap that suits the ball
  let best = null; const fl = ctx.fielders || [];
  for (let i = 0; i < 18; i++) {
    const th = rnd(-Math.PI * .92, Math.PI * .92), m = shotMatch(th, side, ball.c, mode); let gap = .7;
    for (const f of fl) { const a = Math.atan2(f.x, -(f.z - CZ)), df = Math.abs(Math.atan2(Math.sin(a - th), Math.cos(a - th))); gap = Math.min(gap, mode === 'shot' && Math.hypot(f.x, f.z) < 35 ? .7 : df); }
    const sc = m * 1.5 + gap * (.35 + .5 * batter.bat) + rnd(.35); if (!best || sc > best.sc) best = { th, sc };
  }
  const sig = (.036 + .098 * d + .048 * (1 - batter.bat)) * (skill || 1) * (ctx.care || 1), bias = del.id === 'slow' && !(last && last.id === 'slow') ? -.045 : del.sp > 1.1 ? .02 : 0;
  return { theta: best.th, mode, err: gauss(sig) + bias, d };
}

// ---------- match book-keeping (plain data, safe to store) ----------
function newInnings(bat, bowl) {
  return { bat, bowl, runs: 0, wk: 0, balls: 0, extras: 0, b: TEAMS[bat].players.map(() => ({ r: 0, b: 0, f: 0, s: 0, out: null, in: false })), bw: {}, st: 0, ns: 1, next: 2, over: [], bowler: -1, prev: -1, freehit: false, hist: [], fow: [] };
}
function newMatch({ you, a, b, overs = 5 }) { return { you: you || null, ai: you ? (you === a ? b : a) : null, a, b, overs, xi: { [a]: TEAMS[a].players.map(p => p.pid), [b]: TEAMS[b].players.map(p => p.pid) }, pw: you ? dealPowers([a, b], overs) : [], inns: [], cur: -1, target: null, done: null }; }
// after loading a saved match, put its players back on the field
const restore = m => { for (const t in m.xi) { TEAMS[t].players = m.xi[t].map(x => DB[x]); const ids = m.xi[t]; setXI(t, ids); } };
// a whole match played by the computer
function simMatch(a, b, overs, set, you) { const m = newMatch({ you, a, b, overs }); const first = Math.random() < .5 ? a : b; startInnings(m, first); while (!inningsOver(m)) simBall(m, set); startInnings(m, inn(m).bowl); while (!inningsOver(m)) simBall(m, set); return m; }
const inn = m => m.inns[m.cur];
function startInnings(m, bat) { const bowl = bat === m.a ? m.b : m.a; m.inns.push(newInnings(bat, bowl)); m.cur = m.inns.length - 1; const i = inn(m); i.b[0].in = i.b[1].in = true; if (m.cur === 1) m.target = m.inns[0].runs + 1; }
function setBowler(m, idx) { const i = inn(m); i.bowler = idx; if (!i.bw[idx]) i.bw[idx] = { b: 0, r: 0, w: 0 }; }
const bowlerOptions = m => { const i = inn(m), all = bowlersOf(i.bowl).filter(x => x !== i.prev), ok = all.filter(x => !(i.bw[x] && i.bw[x].b >= 6 * Math.ceil(m.overs / 5))); return ok.length ? ok : all; };
const nick = p => p.s === 'DE KOCK' ? 'de Kock' : p.s === 'KL RAHUL' ? 'Rahul' : p.s.split(' ').map(w => w.length < 2 ? w : w[0] + w.slice(1).toLowerCase()).join(' ');
const par = m => m.overs >= 20 ? 1.4 : m.overs >= 10 ? 1.55 : 1.75, care = m => m.overs >= 20 ? .72 : m.overs >= 10 ? .84 : 1;
const inningsOver = m => { const i = inn(m); return i.wk >= 10 || i.balls >= m.overs * 6 || (m.target != null && m.cur === 1 && i.runs >= m.target); };
// ---------- powers: one use each, a few dealt out per match ----------
const POWERS = {
  heli: { n: 'Helicopter', t: 'bat', d: 'Six, out of the stadium' }, moon: { n: 'Moonshot', t: 'bat', d: 'Six, out of the stadium' },
  stand: { n: 'Stand Breaker', t: 'bat', d: 'Flat six that smashes an ad board' }, s360: { n: '360', t: 'bat', d: 'Finds a gap in any direction' },
  ghost: { n: 'Ghost Ball', t: 'bowl', d: 'Splits in two, one is fake' }, toe: { n: 'Toe Crusher', t: 'bowl', d: 'Yorker that trips the batter over' },
  leg: { n: 'Leg Breaker', t: 'bowl', d: 'Yorker that takes the legs out' }, face: { n: 'Face Bouncer', t: 'bowl', d: 'Into the grille, batter goes down' },
};
function dealPowers(teams, overs) {
  const out = []; for (const team of teams) { const ps = TEAMS[team].players.filter(p => p.pw), by = t => ps.filter(p => POWERS[p.pw].t === t), ch = []; for (const t of ['bat', 'bowl']) { const l = by(t); if (l.length) ch.push(pick(l)); } const rest = ps.filter(p => !ch.includes(p)).sort(() => Math.random() - .5); let want = overs >= 20 ? 4 : overs >= 10 ? 3 : 2; while (ch.length < want && rest.length) ch.push(rest.pop()); ch.slice(0, want).forEach(p => out.push({ id: p.pw, team, pid: p.pid, used: false })); }
  return out;
}
function nextBat(m, i) { const left = i.b.map((b, k) => b.in ? -1 : k).filter(k => k >= 0); if (!left.length) return -1; const ps = TEAMS[i.bat].players, star = m.overs <= 5 && (m.pw || []).find(p => !p.used && p.team === i.bat && POWERS[p.id].t === 'bat' && left.some(k => ps[k].pid === p.pid)); return star ? left.find(k => ps[k].pid === star.pid) : left[0]; }
// ---------- one simulated ball, both sides played by the computer ----------
function simBall(m, set) {
  env.dew = m.cur === 1; const i = inn(m); if (i.bowler < 0 || (i.balls && i.balls % 6 === 0 && i.prev === i.bowler)) setBowler(m, pick(bowlerOptions(m)));
  if (i.ovEnd) { i.over = []; i.ovEnd = false; }
  const bt = TEAMS[i.bat].players[i.st], Q = TEAMS[i.bowl].players, bo = Q[i.bowler].bowl, side = bt.hand === 'R' ? 1 : -1, spin = isSpin(bo), mine = i.bat === m.you, neutral = !m.you, lw = levelBowl(neutral ? 5 : set.bowl), ballsLeft = m.overs * 6 - i.balls, need = m.target != null && m.cur === 1 ? m.target - i.runs : null, wk = TEAMS[i.bowl].wk;
  const a = aiDelivery(bo, side, { ballsLeft, acc: mine || neutral ? lw.acc : 1 }), ball = makeBall(relOf(bo), a.target, a.kmh, a.del, spin), names = Q.map((_, k) => k).filter(k => k !== i.bowler && k !== wk);
  const fl = fieldSetup(i.runs > 11 * (i.balls / 6 + .5) ? 'defend' : 'normal', side, spin).map((p, k) => ({ ...p, react: .33, sp: 6.6, idx: names[k] })); fl.push({ x: .6, z: -6.6, react: .5, sp: 5.4, idx: i.bowler }, { x: .35 * side, z: spin ? 11.5 : 19.5, react: .28, sp: 5.6, idx: wk });
  const act = aiBat(ball, { batter: bt, side, ballsLeft, wktsLeft: 10 - i.wk, need, hist: i.hist, skill: neutral ? 1.02 : mine ? clamp(1.08 / lw.win, .7, 1.5) : levelBat(set.bat).skill, fielders: fl, par: par(m), care: care(m) });
  i.hist.push({ id: ball.del.id, z: ball.target.z, x: ball.target.x }); if (i.hist.length > 8) i.hist.shift();
  const st = i.st, bn = nick(Q[i.bowler]), O = (how, text) => ({ how, text, idx: st }); let res = { runs: 0, bat: false };
  const missed = () => ball.hitsStumps ? (rnd() < .28 ? O('lbw', `lbw b ${bn}`) : O('bowled', `b ${bn}`)) : null;
  if (act.leave) res.wide = isWide(ball, side); else {
    const h = resolveHit({ theta: act.theta, mode: act.mode, err: act.err, win: windows(bt, act.mode, 1), batter: bt, c: ball.c, side });
    if (h.kind === 'miss') res.out = missed(); else if (h.kind === 'chop') res.out = O('bowled', `b ${bn}`); else {
      const s = simulate({ x: ball.c.x, y: Math.max(.1, ball.c.y), z: CZ }, h.v), pl = planFielding(s, fl), ok = pl && rnd() < pl.p;
      if (pl && pl.catch && ok) res.out = O('caught', fl[pl.idx].idx === i.bowler ? `c & b ${bn}` : `c ${nick(Q[fl[pl.idx].idx])} b ${bn}`);
      else if (!pl && s.out) res = { runs: s.out.six ? 6 : 4, bat: true, four: !s.out.six, six: s.out.six };
      else if (!pl) res = { runs: 2, bat: true };
      else { const q = s.s[pl.k], r = act.mode === 'defend' && rnd() < .82 ? { n: 0 } : pl.catch ? { n: 1 } : runsFor(pl.t + (ok ? 0 : 1.2), Math.min(Math.hypot(q.x, q.z - 10), Math.hypot(q.x, q.z + 10)), .28); res = { runs: r.n, bat: true }; if (r.risk) { if (rnd() < r.risk.p) res.out = { how: 'run out', text: `run out (${nick(Q[fl[pl.idx].idx])})`, idx: rnd() < .5 ? st : i.ns }; else res.runs++; } }
    }
  }
  if (i.freehit && res.out && res.out.how !== 'run out') res.out = null; if (!res.out) delete res.out;
  const ev = applyBall(m, res); if (ev.over) i.ovEnd = true; return ev;
}
// res: {runs, bat, wide, noball, four, six, out:{how, who:'st'|'ns', by}}
function applyBall(m, res) {
  const i = inn(m), bw = i.bw[i.bowler], st = i.b[i.st]; const ev = {};
  const legal = !res.wide && !res.noball; let total = res.runs + (res.wide || res.noball ? 1 : 0);
  i.runs += total; if (res.wide || res.noball) i.extras++; if (!res.bat) i.extras += res.runs;
  bw.r += res.bat ? total : (res.wide || res.noball ? total : 0);
  if (!res.wide) st.b++; if (res.bat) { st.r += res.runs; if (res.four) st.f++; if (res.six) st.s++; }
  if (legal) { i.balls++; bw.b++; }
  let tag = res.wide ? 'wd' : res.noball ? 'nb' : String(res.runs);
  const runOut = res.out && res.out.how === 'run out';
  if (res.runs % 2) { const t = i.st; i.st = i.ns; i.ns = t; }
  if (res.out) {
    // who is gone: named by player index at the moment of the ball
    const who = res.out.idx; i.b[who].out = res.out.text; i.wk++; if (!runOut) bw.w++; tag = 'W'; i.fow.push({ r: i.runs, b: i.balls, who });
    const nx = nextBat(m, i); if (nx >= 0) { i.b[nx].in = true; if (i.st === who) i.st = nx; else i.ns = nx; ev.newBat = true; }
  }
  i.over.push(tag);
  i.freehit = res.noball ? true : res.wide ? i.freehit : false;
  if (legal && i.balls % 6 === 0) { ev.over = true; const t = i.st; i.st = i.ns; i.ns = t; i.prev = i.bowler; }
  const chased = m.target != null && m.cur === 1 && i.runs >= m.target;
  if (i.wk >= 10 || i.balls >= m.overs * 6 || chased) {
    ev.innings = true;
    if (m.cur === 1) {
      const a = m.inns[0], w = i.runs >= m.target ? i.bat : i.runs === m.target - 1 ? null : a.bat;
      m.done = { w, by: !w ? 'Match tied' : w === i.bat ? `${10 - i.wk} wicket${10 - i.wk === 1 ? '' : 's'}` : `${m.target - 1 - i.runs} run${m.target - 1 - i.runs === 1 ? '' : 's'}` }; ev.match = true;
    }
  }
  return ev;
}
const overs = b => `${Math.floor(b / 6)}.${b % 6}`;

// sliders run 1..10. bat: how well the AI bats. bowl: how hard the AI's bowling is to face.
const lv = (n, a, b, c) => n <= 5 ? a + (b - a) * (n - 1) / 4 : b + (c - b) * (n - 5) / 5;
// HARD scales the AI against you (2 = twice as tough as the original tuning). Ball speed only rises a quarter,
// because doubling it would leave no time to react. raw = true skips HARD (two-player matches).
// sliders 1-5 play as originally tuned; from 6 the extra toughness ramps up to HARD at 10
const HARD = 2, hard = n => n <= 5 ? 1 : 1 + (HARD - 1) * (n - 5) / 5;
const levelBat = n => ({ skill: lv(n, 1.8, 1.02, .6) / hard(n) });
const levelBowl = (n, raw) => { const h = raw ? 1 : hard(n); return { time: lv(n, .36, .5, .7) * (raw ? 1 : 1 + .25 * (hard(n) - 1)), win: lv(n, 1.5, 1.06, .78) / h, acc: lv(n, .6, 1, 1.3) * h, auto: lv(n, .035, .055, .08) * h }; };
return { padHit, lbwTrack, PADZ, DB, ALL, NAT, LEG, SETS, setOf, EVERY, fillTeams, poolOf, setXI, autoXI, xiProblem, canBowl, isKeeper, restore, simMatch, env, G, STUMP_Z, CREASE_Z, CZ, ROPE, BALL_R, RUN_T, TEAMS, FIELDS, MODES, levelBat, levelBowl, rnd, gauss, clamp, pick, bowlersOf, isSpin, deliveries, makeBall, isWide, lengthName, relOf, aimFor, aiDelivery, windows, shotMatch, resolveHit, simulate, fieldSetup, planFielding, runsFor, aiBat, newMatch, startInnings, inn, setBowler, bowlerOptions, nick, par, care, inningsOver, POWERS, simBall, applyBall, overs };
})();
if (typeof module !== 'undefined') module.exports = CK;
