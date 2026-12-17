// Quick match, league, round robin, knockout, and the auction.
function makeLeague(A) {
  const { sheet, acts, set, saveSet, store, BADGE, G, snd, say, startMatch } = A, T = CK.TEAMS, DB = CK.DB, ALL = CK.ALL, $ = id => document.getElementById(id), rnd = CK.rnd, pick = CK.pick, shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  let S = store.get('season', null), cfg = null, tab = 'table';
  const save = () => store.set(S && S.mp ? 'mpseason' : 'season', S), NAME = { league: 'League', rr: 'Round robin', ko: 'Knockout' }, cr = v => '₹' + (v >= 1 ? +v.toFixed(2) + ' cr' : Math.round(v * 100) + ' lakh'), ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const DESC = { league: 'The full season: ten teams, 14 matches each, then playoffs and a final.', rr: 'Everyone plays everyone once. The top two meet in the final.', ko: 'Eight teams, one life. Three wins takes the cup.' };
  const compSeg = (t, act) => `<div class="seg comp">${[['ipl', 'IPL'], ['nat', 'National'], ['leg', 'Legends']].map(([c, n]) => `<button data-go="${act}" data-c="${c}" class="${CK.setOf(t) === c ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const nm = x => x.type === 'rr' && x.teams && x.teams.every(t => CK.LEG.includes(t)) ? 'Legends Cup' : NAME[x.type], tnm = t => T[t].era ? `${T[t].name} <small class="era">${T[t].era}</small>` : T[t].name;
  const chips = (sel, act, off) => `<div class="chips">${CK.poolOf(sel || off).map(t => `<button data-go="${act}" data-t="${t}" aria-pressed="${t === sel}" class="${t === sel ? 'on' : ''}" ${t === off ? 'disabled' : ''} style="--k:${T[t].main};--i:${T[t].ink}">${BADGE[t]}<b>${t}</b></button>`).join('')}</div>`;
  const ovSeg = (v, act) => `<div class="seg ovsel">${[3, 5, 10, 20].map(n => `<button data-go="${act}" data-n="${n}" class="${v === n ? 'on' : ''}">${n} overs</button>`).join('')}</div>`;
  const bar = t => `style="background:${T[t].main};color:${T[t].ink}"`;
  // ---------- quick match ----------
  function quick(keep) { if (set.opp === set.team || !T[set.opp]) set.opp = CK.poolOf(set.team).find(t => t !== set.team); const tmx = CK.setOf(set.opp) !== CK.setOf(set.team); sheet(`<h2>Quick match</h2>${compSeg(set.team, 'qcomp')}<h4>Your team: ${tnm(set.team)}</h4>${chips(set.team, 'qme')}<h4>Against: ${tnm(set.opp)}${tmx ? ' <span class="tmx">Time Machine</span>' : ''}</h4>${compSeg(set.opp, 'qoc')}${chips(set.opp, 'qopp', set.team)}${ovSeg(set.overs, 'qov')}<button class="btn pri" data-go="qplay">Play</button><button class="btn" data-go="squads" data-t="${set.team}">Squads and ratings</button><button class="btn" data-go="menu">Back</button>`, 'dim', keep); }
  // ---------- squads and ratings ----------
  const meter = (v, c) => `<b class="rm"><i style="width:${v}%;background:${c}"></i></b>`;
  function squads(t, keep) { const tm = T[t], xi = tm.first, l = tm.squad.slice().sort((a, b) => (xi.includes(b) - xi.includes(a)) || DB[a].pos - DB[b].pos || DB[b].ovr - DB[a].ovr);
    sheet(`<h2>Squads</h2>${compSeg(t, 'sqc')}${chips(t, 'sqt')}<div class="sqh" ${bar(t)}>${BADGE[t]}<b>${tm.name}${tm.era ? `<small class="era">${tm.era}</small>` : ''}</b><span>Team rating ${Math.round(xi.reduce((s, p) => s + DB[p].ovr, 0) / xi.length)}</span></div>${l.map((p, k) => { const x = DB[p]; return `${k === xi.length ? '<p class="sqx">Bench</p>' : ''}<div class="sqp"><i class="ov">${x.ovr}</i><div><b>${x.n}${tm.capP === p ? ' <small>(c)</small>' : ''}</b><span>${x.ro}${x.bowl ? ', ' + { fast: x.bowl.hand === 'L' ? 'left-arm pace' : 'pace', off: 'off spin', leg: 'leg spin', sla: 'left-arm spin', lws: 'wrist spin' }[x.bowl.k] : ''}${x.os ? ', overseas' : ''}</span></div><div class="rr"><span>Bat ${x.batR}</span>${meter(x.batR, '#ffe14d')}<span>Bowl ${x.bowlR || '–'}</span>${meter(x.bowlR, '#ff6bd8')}</div></div>`; }).join('')}<button class="btn pri" data-go="sqback">Back</button>`, 'dim', keep); }
  // ---------- setting up a tournament ----------
  function setup(type) { cfg = { type, you: set.team, n: CK.setOf(set.team) === 'leg' && type === 'rr' ? 5 : 8, overs: set.overs, auction: false, mix: false }; draw(); }
  const size = () => cfg.type === 'league' ? 10 : cfg.type === 'ko' ? 8 : cfg.n, mustMix = () => CK.poolOf(cfg.you).length < size(), mixOn = () => cfg.mix || mustMix();
  function draw(keep) {
    const live = S && !S.done; sheet(`<h2>${cfg.type === 'rr' && CK.setOf(cfg.you) === 'leg' && !mixOn() && size() === 5 ? 'Legends Cup' : NAME[cfg.type]}</h2><p>${cfg.type === 'rr' && CK.setOf(cfg.you) === 'leg' && !mixOn() && size() === 5 ? 'All five Legends sides, everyone plays everyone once. The top two meet in the final.' : DESC[cfg.type]}</p>${compSeg(cfg.you, 'scomp')}<h4>Your team: ${T[cfg.you].name}</h4>${chips(cfg.you, 'sme')}${cfg.type === 'rr' ? `<h4>How many teams?</h4><div class="seg">${(CK.setOf(cfg.you) === 'leg' ? [4, 5, 6, 8, 10] : [4, 6, 8, 10]).map(n => `<button data-go="sn" data-n="${n}" class="${cfg.n === n ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}${ovSeg(cfg.overs, 'sov')}<button class="tog" data-go="smix" aria-pressed="${mixOn()}" ${mustMix() ? 'disabled' : ''} style="margin-top:12px"><span>Mix in teams from other sets<small>${mustMix() ? `Only ${CK.poolOf(cfg.you).length} ${{ ipl: 'IPL', nat: 'national', leg: 'Legends' }[CK.setOf(cfg.you)]} teams, so the rest come from the other sets` : 'IPL, national and Legends sides in one tournament'}</small></span><i></i></button>${CK.setOf(cfg.you) !== 'ipl' || mixOn() ? '' : `<button class="tog" data-go="sauc" aria-pressed="${cfg.auction}" style="margin-top:12px"><span>Start with an auction<small>Retain up to six, then bid for the rest</small></span><i></i></button>`}${live ? `<p style="margin:10px 0 0;font-size:16px;color:#ffb9a8">This replaces your current ${NAME[S.type].toLowerCase()}.</p>` : ''}<button class="btn pri" data-go="sgo">${cfg.auction ? 'Go to the auction' : 'Start'}</button><button class="btn" data-go="menu">Back</button>`, 'dim', keep);
  }
  function begin() {
    const teams = CK.fillTeams([cfg.you], size(), cfg.mix); if (mixOn()) cfg.auction = false;
    S = { id: Date.now(), type: cfg.type, you: cfg.you, overs: cfg.overs, teams, squads: {}, xi: {}, fx: [], st: {}, done: null, au: null }; teams.forEach(t => S.squads[t] = T[t].squad.slice()); set.team = cfg.you; saveSet();
    if (cfg.auction) { S.au = { stage: 'retain', sel: [] }; save(); retain(); } else { teams.forEach(t => S.xi[t] = T[t].first.slice()); fixtures(); save(); hub(); }
  }
  function spread(ps) { ps = shuffle(ps); const out = [], last = {}; while (ps.length) { let b = 0, bs = -1e9; ps.forEach(([a, c], i) => { const s = Math.min(out.length - (last[a] === undefined ? -9 : last[a]), out.length - (last[c] === undefined ? -9 : last[c])) + Math.random(); if (s > bs) { bs = s; b = i; } }); const [p] = ps.splice(b, 1); last[p[0]] = last[p[1]] = out.length; out.push(p); } return out; }
  function fixtures() {
    const t = S.teams, ps = [];
    if (S.type === 'ko') { const s = shuffle(t); for (let i = 0; i < 8; i += 2) S.fx.push({ a: s[i], b: s[i + 1], st: 'Quarter-final' }); return; }
    if (S.type === 'rr') { for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) ps.push([t[i], t[j]]); }
    else { const s = shuffle(t), g = [s.slice(0, 5), s.slice(5)]; for (const q of g) for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) ps.push([q[i], q[j]], [q[j], q[i]]); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { ps.push([g[0][i], g[1][j]]); if (i === j) ps.push([g[1][j], g[0][i]]); } }
    spread(ps).forEach(([a, b]) => S.fx.push({ a, b, st: '' }));
  }
  // ---------- results and table ----------
  function table() {
    const R = {}; S.teams.forEach(t => R[t] = { t, p: 0, w: 0, l: 0, pts: 0, rf: 0, bf: 0, ra: 0, ba: 0 });
    S.fx.forEach(f => { if (!f.r || f.st) return; for (const t of [f.a, f.b]) { const x = R[t], me = f.r.s.find(s => s.t === t), o = f.r.s.find(s => s.t !== t), full = S.overs * 6; x.p++; if (f.r.w === t) { x.w++; x.pts += 2; } else if (!f.r.w) x.pts++; else x.l++; x.rf += me.r; x.bf += me.w >= 10 ? full : me.b; x.ra += o.r; x.ba += o.w >= 10 ? full : o.b; } });
    Object.values(R).forEach(x => x.nrr = x.p ? x.rf / Math.max(1, x.bf) * 6 - x.ra / Math.max(1, x.ba) * 6 : 0);
    return Object.values(R).sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
  }
  function record(f, m) {
    if (f.r || !m.done) return; let w = m.done.w, by = m.done.by; const bd = t => { const i = m.inns.find(q => q.bat === t); return i.b.reduce((s, b) => s + b.f + b.s, 0); };
    if (!w && f.st) { w = bd(f.a) >= bd(f.b) ? f.a : f.b; by = 'more boundaries'; }
    f.r = { w, by, s: m.inns.map(i => ({ t: i.bat, r: i.runs, w: i.wk, b: i.balls })) };
    const st = (pid, t) => S.st[pid] = S.st[pid] || { t, r: 0, w: 0, b: 0, hs: 0, rc: 0 };
    m.inns.forEach(i => { i.b.forEach((b, k) => { if (!b.in) return; const x = st(m.xi[i.bat][k], i.bat); x.r += b.r; x.b += b.b; x.hs = Math.max(x.hs, b.r); }); Object.entries(i.bw).forEach(([k, b]) => { const x = st(m.xi[i.bowl][k], i.bowl); x.w += b.w; x.rc += b.r; }); });
    progress(); save();
  }
  function progress() {
    if (S.done || S.fx.some(f => !f.r)) return; const by = s => S.fx.find(f => f.st === s), los = f => f.r.w === f.a ? f.b : f.a, add = (a, b, st) => S.fx.push({ a, b, st });
    if (by('Final')) { S.done = by('Final').r.w; return; }
    if (S.type === 'ko') { const r = by('Semi-final') ? ['Semi-final', 'Final'] : ['Quarter-final', 'Semi-final'], w = S.fx.filter(f => f.st === r[0]).map(f => f.r.w); for (let i = 0; i < w.length; i += 2) add(w[i], w[i + 1], r[1]); return; }
    const o = table().map(x => x.t); if (S.type === 'rr') return add(o[0], o[1], 'Final');
    if (!by('Qualifier 1')) { add(o[0], o[1], 'Qualifier 1'); add(o[2], o[3], 'Eliminator'); } else if (!by('Qualifier 2')) add(los(by('Qualifier 1')), by('Eliminator').r.w, 'Qualifier 2'); else add(by('Qualifier 1').r.w, by('Qualifier 2').r.w, 'Final');
  }
  const mine = f => f.a === S.you || f.b === S.you, nextMine = () => S.fx.findIndex(f => !f.r && mine(f));
  function simFx(i) { const f = S.fx[i]; CK.setXI(f.a, S.xi[f.a]); CK.setXI(f.b, S.xi[f.b]); record(f, CK.simMatch(f.a, f.b, S.overs, set, mine(f) ? S.you : null)); }
  // simulate fixtures in small bites so the phone stays responsive
  function simTo(stop, done) {
    let n = 0; const run = () => { const t = performance.now(); while (performance.now() - t < 60) { const i = S.fx.findIndex(f => !f.r); if (i < 0 || S.done || stop(i)) return done(); simFx(i); n++; } if ($('simn')) $('simn').textContent = n; else sheet(`<h2>Simulating</h2><p><span id="simn">${n}</span> matches played</p>`); setTimeout(run, 0); }; run();
  }
  const savedHere = () => { const m = store.get('save', null); return m && !m.done && m.xi && m.season && m.season.id === S.id && !(S.fx[m.season.i] || {}).r ? m : null; };
  function play() { if (savedHere()) return acts.resume(); simTo(i => mine(S.fx[i]), () => { const i = nextMine(); if (i < 0) return hub(); save(); const f = S.fx[i]; startMatch({ you: S.you, opp: f.a === S.you ? f.b : f.a, overs: S.overs, xi: S.xi, season: { id: S.id, i } }); }); }
  // ---------- tournament home ----------
  function hub(keep) {
    if (!S) return acts.menu(); if (S.au) return S.au.stage === 'retain' ? retain() : S.au.stage === 'short' ? shortlist() : auction();
    const i = nextMine(), f = S.fx[i], tb = table(), pos = tb.findIndex(x => x.t === S.you) + 1, sv = savedHere(); let top;
    if (S.done) top = `<div class="lotc" ${bar(S.done)}><span class="big">${BADGE[S.done]}</span><div><b>${S.done === S.you ? 'You are the champions!' : T[S.done].name + ' are champions'}</b><em>Beat ${T[S.fx.find(q => q.st === 'Final' && q.r).a === S.done ? S.fx.find(q => q.st === 'Final').b : S.fx.find(q => q.st === 'Final').a].name} in the final</em></div></div>`;
    else if (f) { const opp = f.a === S.you ? f.b : f.a, left = S.fx.slice(0, i).filter(q => !q.r).length; top = `<div class="vs"><div>${BADGE[S.you]}<b>${S.you}</b></div><em>${f.st || 'Match ' + (S.fx.filter(q => mine(q) && q.r).length + 1)}${left ? `<small>${left} other match${left > 1 ? 'es' : ''} first</small>` : ''}</em><div>${BADGE[opp]}<b>${opp}</b></div></div><button class="btn pri" data-go="lplay">${sv ? 'Carry on with your match' : 'Play'}</button>${sv ? '' : '<button class="btn" data-go="lsim">Simulate this match</button>'}`; }
    else top = `<p>${S.fx.some(q => !q.r) ? 'Your run is over. The others are still playing.' : 'All done.'}</p><button class="btn pri" data-go="lend">Simulate to the end</button>`;
    sheet(`<div class="hubh"><span>${BADGE[S.you]}</span><div><h2>${nm(S)}</h2><p>${S.type === 'ko' ? T[S.you].name : `${ord(pos)} of ${S.teams.length}, ${tb[pos - 1].pts} points`}</p></div></div>${top}<div class="seg tabs">${[['table', S.type === 'ko' ? 'Bracket' : 'Table'], ['fx', 'Matches'], ['st', 'Stats'], ['sq', 'My XI']].filter(x => !(S.type === 'ko' && x[0] === 'fx')).map(([k, n]) => `<button data-go="ltab" data-k="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${VIEW[tab]()}<button class="btn" data-go="menu">Main menu</button>`, 'dim', keep);
  }
  const score = (f, t) => { const s = f.r && f.r.s.find(q => q.t === t); return s ? `${s.r}/${s.w}` : ''; }, line = f => `<div class="fx ${mine(f) ? 'me' : ''}"><span>${BADGE[f.a]}<b class="${f.r && f.r.w === f.a ? 'win' : ''}">${f.a}</b> ${score(f, f.a)}</span><em>${f.st || (f.r ? '' : 'v')}</em><span>${score(f, f.b)} <b class="${f.r && f.r.w === f.b ? 'win' : ''}">${f.b}</b>${BADGE[f.b]}</span></div>`;
  let draft = null, msg = '';
  const VIEW = {
    table() { if (S.type === 'ko') return VIEW.fx(); const cut = S.type === 'rr' ? 2 : 4; return `<table class="lt"><tr><th></th><th>Team</th><th>P</th><th>W</th><th>L</th><th>NRR</th><th>Pts</th></tr>${table().map((x, i) => `<tr class="${x.t === S.you ? 'me' : ''} ${i === cut - 1 ? 'cut' : ''}"><td>${i + 1}</td><td>${BADGE[x.t]}${T[x.t].short}</td><td>${x.p}</td><td>${x.w}</td><td>${x.l}</td><td>${(x.nrr >= 0 ? '+' : '') + x.nrr.toFixed(2)}</td><td><b>${x.pts}</b></td></tr>`).join('')}</table>`; },
    fx() { const d = S.fx.filter(f => f.r).slice(-10).reverse(), u = S.fx.filter(f => !f.r).slice(0, 8), k = S.fx.filter(f => f.st); return (S.type === 'ko' ? k.slice().reverse().map(line).join('') : `${u.length ? `<h4>Coming up</h4>${u.map(line).join('')}` : ''}${d.length ? `<h4>Results</h4>${d.map(line).join('')}` : ''}`); },
    st() { const l = Object.entries(S.st), row = (k, n) => l.slice().sort((a, b) => b[1][k] - a[1][k]).slice(0, 8).filter(x => x[1][k]).map(([p, x], i) => `<tr class="${x.t === S.you ? 'me' : ''}"><td>${i + 1}</td><td>${BADGE[x.t]}${DB[p].n}</td><td>${k === 'r' ? (x.b ? Math.round(x.r / x.b * 100) : 0) : x.rc}</td><td><b>${x[k]}</b></td></tr>`).join(''); return l.length ? `<h4>Most runs</h4><table class="lt"><tr><th></th><th>Player</th><th>Strike rate</th><th>Runs</th></tr>${row('r')}</table><h4>Most wickets</h4><table class="lt"><tr><th></th><th>Player</th><th>Conceded</th><th>Wickets</th></tr>${row('w')}</table>` : '<p style="margin-top:14px">No matches played yet.</p>'; },
    sq() { const xi = draft || S.xi[S.you], bad = CK.xiProblem(xi), l = S.squads[S.you].slice().sort((a, b) => (xi.includes(b) - xi.includes(a)) || DB[a].pos - DB[b].pos || DB[b].ovr - DB[a].ovr); return `<p style="margin:12px 0 6px;color:${bad ? '#ffb9a8' : '#b4c0e4'}">${bad || msg || 'Tap players in or out. They bat in a sensible order.'}</p>${l.map(p => prow(p, 'xit', xi.includes(p) ? 'on' : '', xi.includes(p) ? 'In' : 'Out')).join('')}<div class="two"><button class="btn" data-go="xauto">Auto pick</button><button class="btn pri" data-go="xsave" ${bad ? 'disabled' : ''}>Save XI</button></div>`; }
  };
  const prow = (p, act, cls, right) => { const x = DB[p]; return `<button class="bwl pr ${cls}" data-go="${act}" data-p="${p}"><i>${x.ovr}</i><div>${x.n}${x.pw ? `<u>${A.BOLT}${CK.POWERS[x.pw].n}</u>` : ''}<span>${x.ro}${x.os ? ', overseas' : ''} · Bat ${x.batR}${x.bowlR ? ' · Bowl ' + x.bowlR : ''}</span></div><em>${right}</em></button>`; };
  // ---------- auction ----------
  const SLAB = [18, 14, 11, 18, 14], PURSE = 120, MAXS = 17, MINS = 14, MAXO = 6, base = p => { const o = DB[p].ovr; return o >= 88 ? 2 : o >= 84 ? 1.5 : o >= 80 ? 1 : o >= 75 ? .5 : .3; }, worth = p => .3 + 17 * Math.pow(Math.max(0, DB[p].ovr - 69) / 22, 2.3);
  const retCost = l => { const c = l.filter(p => !DB[p].un); return c.reduce((s, _, i) => s + (SLAB[i] || 14), 0) + (l.length - c.length) * 4; };
  function retain(keep) {
    const l = S.au.sel, cap = l.filter(p => !DB[p].un).length, sq = T[S.you].squad.slice().sort((a, b) => DB[b].ovr - DB[a].ovr);
    sheet(`<h2>Who do you keep?</h2><p>Retain up to six: at most five capped and two uncapped. Every one you skip leaves a right-to-match card for the auction.</p><div class="purse" ${bar(S.you)}><span>${cr(PURSE - retCost(l))} left</span><span>${l.length} of 6 kept</span><span>${6 - l.length} match cards</span></div>${sq.map(p => { const on = l.includes(p), cost = DB[p].un ? 4 : SLAB[on ? l.filter(q => !DB[q].un).indexOf(p) : cap] || 14; return prow(p, 'ret', on ? 'on' : '', `${DB[p].un ? 'Uncapped ' : ''}${on || l.length < 6 ? cr(cost) : ''}`); }).join('')}<button class="btn pri" data-go="retgo">${l.length ? 'Confirm and start the auction' : 'Keep nobody, start the auction'}</button><button class="btn" data-go="menu">Main menu</button>`, 'dim', keep);
  }
  function openAuction() {
    const au = S.au, kept = new Set(); au.purse = {}; au.squad = {}; au.rtm = {}; au.price = {}; au.unsold = []; au.k = 0;
    S.teams.forEach(t => { let l = t === S.you ? au.sel : []; if (t !== S.you) { const s = T[t].squad.slice().sort((a, b) => DB[b].ovr - DB[a].ovr), c = s.filter(p => !DB[p].un && DB[p].ovr >= 85).slice(0, Math.floor(rnd(2, 5))), u = s.filter(p => DB[p].un && DB[p].ovr >= 82).slice(0, Math.floor(rnd(0, 2.5))); l = [...c, ...u]; } au.squad[t] = l.slice(); au.purse[t] = +(PURSE - retCost(l)).toFixed(2); au.rtm[t] = 6 - l.length; let n = 0; l.forEach(p => { kept.add(p); au.price[p] = DB[p].un ? 4 : SLAB[n++]; }); });
    const pool = S.teams.flatMap(t => T[t].squad).filter(p => !kept.has(p)).sort((a, b) => DB[b].ovr - DB[a].ovr), lots = [], put = (l, s) => l.forEach(p => lots.push([p, s])); put(shuffle(pool.slice(0, 10)), 'Marquee'); const rest = pool.slice(10);
    for (const tier of [0, 1]) for (const r of ['Batter', 'All-rounder', 'Keeper', 'Pace', 'Spin']) { const g = rest.filter(p => DB[p].ro === r), h = Math.ceil(g.length / 2); put(shuffle(tier ? g.slice(h) : g.slice(0, h)), { Batter: 'Batters', 'All-rounder': 'All-rounders', Keeper: 'Keepers', Pace: 'Fast bowlers', Spin: 'Spinners' }[r] + (tier ? ' 2' : '')); }
    au.lots = lots; au.stage = 'bid'; save();
  }
  let L = null, tm = 0, run = false; const HL = () => typeof Hall !== 'undefined' ? Hall : null;
  const stopAuc = () => { clearTimeout(tm); run = false; document.body.classList.remove('auc'); HL() && HL().hide(); };
  const step = b => +(b < 1 ? b + .1 : b < 2 ? b + .2 : b < 5 ? b + .25 : b < 10 ? b + .5 : b + 1).toFixed(2), next = () => L.by ? step(L.bid) : base(L.p);
  const osn = t => S.au.squad[t].filter(p => DB[p].os).length, canBuy = (t, p, b) => { const q = S.au.squad[t]; return q.length < MAXS && (!DB[p].os || osn(t) < MAXO) && S.au.purse[t] - b >= Math.max(0, MINS - q.length - 1) * .3 - .001; };
  function appetite(t, p) { const q = S.au.squad[t].map(x => DB[x]), x = DB[p], n = q.filter(y => y.ro === x.ro).length, tg = { Keeper: 2, Batter: 5, 'All-rounder': 4, Pace: 4, Spin: 2 }[x.ro], slots = Math.max(1, MINS - q.length), rich = CK.clamp(S.au.purse[t] / (slots * 5.5), .55, 1.5); return Math.max(base(p), worth(p) * rnd(.72, 1.18) * (n < tg ? 1.12 : n > tg + 1 ? .4 : .75) * rich * (x.team === t ? 1.1 : 1)) * (n > tg + 2 ? .3 : 1); }
  function newLot() { const p = S.au.lots[S.au.k][0]; L = { p, bid: 0, by: null, ham: 0, val: {}, mode: 'bid' }; S.teams.forEach(t => L.val[t] = appetite(t, p)); }
  const rivals = () => S.teams.filter(t => (t !== S.you || S.au.auto) && t !== L.by && L.val[t] >= next() && canBuy(t, L.p, next()));
  const place = t => { L.bid = next(); L.by = t; L.ham = 0; };
  function finish(t, b) { const au = S.au; au.squad[t].push(L.p); au.purse[t] = +(au.purse[t] - b).toFixed(2); au.price[L.p] = b; }
  // settle a lot at once, without you
  function settle() { let g = 0; while (g++ < 200) { const r = rivals(); if (!r.length) break; place(pick(r)); } }
  function rtmOwner() { const o = DB[L.p].team; return L.by && o !== L.by && S.teams.includes(o) && S.au.rtm[o] > 0 && canBuy(o, L.p, L.bid) ? o : null; }
  function aiRtm() { const o = rtmOwner(); if (o && (o !== S.you || S.au.auto) && L.val[o] * 1.1 >= L.bid && rnd() < .65) { S.au.rtm[o]--; L.by = o; return o; } return null; }
  // pick the players you want to chase; every other lot is settled quickly between the AI teams
  const ROLES = [['all', 'All'], ['Batter', 'Batters'], ['Keeper', 'Keepers'], ['All-rounder', 'All-rounders'], ['Pace', 'Pace'], ['Spin', 'Spin']];
  const slPool = r => { const au = S.au, done = new Set(au.lots.slice(0, au.k).map(l => l[0])); return au.lots.map(l => l[0]).filter(p => !done.has(p) && (r === 'all' || !r || DB[p].ro === r)).sort((a, b) => DB[b].ovr - DB[a].ovr); };
  const slText = () => { const n = S.au.want.length; return n ? `Start the auction · ${n} on your list` : 'Start with nobody on your list'; };
  function shortlist(keep, r = 'all') { const au = S.au; au.want = au.want || []; const l = slPool(r);
    sheet(`<h2>Your shortlist</h2><p>Tap the players you want to bid for. The auction stops on them and the AI teams settle every other lot in a flash.</p><div class="seg slr">${ROLES.map(([k, n]) => `<button data-go="slr" data-r="${k}" class="${k === r ? 'on' : ''}">${n}</button>`).join('')}</div><div class="two"><button class="btn" data-go="sltop" data-r="${r}">Add the best 8</button><button class="btn" data-go="slnone" data-r="${r}">Clear list</button></div>${l.map(p => prow(p, 'slp', au.want.includes(p) ? 'on' : '', `${DB[p].team === S.you ? 'Yours · ' : ''}${cr(base(p))}`)).join('')}<div class="slbar"><button class="btn pri" data-go="slgo" id="sln">${slText()}</button></div>`, 'dim', keep); }
  function auction() {
    const au = S.au; document.body.classList.add('auc'); run = true;
    sheet(`<div class="ah"><b id="aset"></b><span id="aleft"></span></div><div class="lotc" id="alot"></div><div class="hgap"></div><div id="alog"></div><div class="bidb"><b id="abid"></b><span id="aby"></span><em id="aham"></em></div><div class="two"><button class="btn pri" id="abtn"></button><button class="btn" id="apass"></button></div><div class="purse" ${bar(S.you)}><span id="ap1"></span><span id="ap2"></span><span id="ap3"></span></div><div class="pads" id="apads"></div><div class="amini"><button id="asl" data-go="sledit">Shortlist</button><button id="askip">Skip set</button><button id="arest">Finish for me</button><button id="asq">My squad</button><button data-go="menu">Leave</button></div>`, 'dim auch');
    HL() && HL().show(S.teams, T, BADGE);
    $('abtn').onclick = () => { if (!L) return; if (L.mode === 'rtm') return rtmAnswer(true); if (L.mode !== 'bid' || L.by === S.you) return; const b = next(); if (!canBuy(S.you, L.p, b)) { show('Not enough purse or squad room'); return; } snd.init(); place(S.you); HL() && HL().bid(S.you, L.bid); snd.tick(); say('abid', { p: .4, pri: 0 }); paint(); later(rnd(650, 1100)); };
    $('apass').onclick = () => { if (!L) return; if (L.mode === 'rtm') return rtmAnswer(false); if (L.mode !== 'bid') return; if (L.by === S.you) return; clearTimeout(tm); settle(); hammer(true); };
    $('askip').onclick = () => bulk(au.lots[au.k] && au.lots[au.k][1]); $('arest').onclick = () => { au.auto = true; bulk(null); }; $('asq').onclick = squadView;
    log = []; if (au.k === 0) say('ahello', { pri: 2 }); go();
  }
  let log = [];
  const later = ms => { clearTimeout(tm); tm = setTimeout(tick, ms); }, show = t => { if ($('aham')) $('aham').textContent = t; };
  function go() { const au = S.au; if (au.want && !au.auto) { let n = 0; while (au.k < au.lots.length && !au.want.includes(au.lots[au.k][0])) { newLot(); settle(); if (L.by) { aiRtm(); finish(L.by, L.bid); } else au.unsold.push(L.p); au.k++; n++; } if (n) { log.push(`${n} other lot${n > 1 ? 's' : ''} settled while you waited`); save(); } } if (S.au.k >= S.au.lots.length) return endAuction(); newLot(); const [p, st] = S.au.lots[S.au.k], x = DB[p]; $('aset').textContent = st; $('aleft').textContent = `Player ${S.au.k + 1} of ${S.au.lots.length}`; $('alot').style.cssText = `background:${T[x.team].main};color:${T[x.team].ink}`; $('alot').innerHTML = `<span class="big">${BADGE[x.team]}</span><div><b>${x.n}</b><em>${x.ro}${x.os ? ', overseas' : ''}${x.team === S.you ? ', your old player' : ''}</em>${x.pw ? `<u>${A.BOLT}${CK.POWERS[x.pw].n}</u>` : ''}</div><i>${x.ovr}<small>rating</small></i>`; if (S.au.k) say('anext', { p: .5, pri: 0 }); HL() && HL().lot({ name: x.n, team: x.team, from: T[x.team] ? T[x.team].short : '', ro: x.ro, ovr: x.ovr, batR: x.batR, bowlR: x.bowlR, os: x.os, set: st, k: S.au.k + 1, n: S.au.lots.length, base: base(p) }); paint(); later(1500); }
  function paint(end) {
    if (!$('abid')) return; const au = S.au, me = S.you, b = next(), mineNow = L.by === me; $('abid').textContent = L.by ? cr(L.bid) : cr(base(L.p)); $('aby').textContent = L.by ? (mineNow ? 'Your bid' : T[L.by].name) : 'Base price'; $('abid').parentNode.className = 'bidb ' + (mineNow ? 'me' : '');
    if (L.mode === 'rtm') { $('abtn').textContent = `Match ${cr(L.bid)}`; $('apass').textContent = 'Let him go'; } else { $('abtn').textContent = end ? '…' : mineNow ? 'You lead' : `Bid ${cr(b)}`; $('apass').textContent = 'Pass'; } $('abtn').disabled = !!end || (L.mode === 'bid' && (mineNow || !canBuy(me, L.p, b))); $('apass').disabled = !!end || (L.mode === 'bid' && mineNow);
    $('ap1').textContent = cr(au.purse[me]) + ' left'; $('ap2').textContent = `${au.squad[me].length} players, ${osn(me)} overseas`; $('ap3').textContent = `${au.rtm[me]} match card${au.rtm[me] === 1 ? '' : 's'}`;
    HL() && HL().purses(au.purse, Object.fromEntries(S.teams.map(t => [t, au.squad[t].length]))); $('apads').innerHTML = S.teams.map(t => `<span class="${L.by === t ? 'on' : ''}">${BADGE[t]}<small>${Math.round(au.purse[t])}</small></span>`).join('');
    $('alog').innerHTML = log.slice(-3).reverse().map(x => `<div>${x}</div>`).join('');
  }
  function tick() {
    if (!run || !$('abid')) return; const r = rivals(); if (r.length && (L.ham < 2 || rnd() < .4)) { place(pick(r)); HL() && HL().bid(L.by, L.bid); show(''); snd.tick(); say('abid', { p: .16, pri: 0 }); paint(); return later(rnd(520, 1050)); }
    L.ham++; if (!L.by && L.ham >= 2) return hammer(); if (L.ham === 1) { show('Going once'); say('aonce', { pri: 1 }); return later(1250); } if (L.ham === 2) { show('Going twice'); say('atwice', { pri: 1.1 }); return later(1300); } hammer();
  }
  function hammer(quick) {
    clearTimeout(tm); const au = S.au; if (!L.by) { au.unsold.push(L.p); show('Unsold'); HL() && HL().unsold(); say('aunsold', { pri: 1.2, p: quick ? .5 : 1 }); log.push(`${DB[L.p].n} unsold`); paint(true); return done(quick ? 650 : 1100); }
    if (rtmOwner() === S.you && !au.auto) { L.mode = 'rtm'; show(`${T[L.by].short} bid ${cr(L.bid)} for your old player`); paint(); clearTimeout(tm); tm = setTimeout(() => rtmAnswer(false), 9000); return; }
    sold(quick);
  }
  function rtmAnswer(yes) { clearTimeout(tm); L.mode = 'bid'; if (yes) { S.au.rtm[S.you]--; L.by = S.you; say('artm', { pri: 2 }); } sold(!yes, true); }
  function sold(quick, asked) {
    const was = L.by, o = asked ? null : aiRtm(); finish(L.by, L.bid); L.mode = 'sold'; HL() && HL().sold(L.by, L.bid); show(o ? `${T[o].short} use a match card!` : `Sold to ${L.by === S.you ? 'you' : T[L.by].short}!`); log.push(`${DB[L.p].n} to ${L.by}, ${cr(L.bid)}${o ? ', matched from ' + was : ''}`); snd.stumps && snd.tick(); paint(true);
    if (o) say('artm', { pri: 1.5 }); else if (L.by === S.you) { snd.roar(false); say('amine', { pri: 1.5 }); } else if (!quick || rnd() < .3) { say('asold', { pri: 1.2 }); if (L.bid >= 15) setTimeout(() => run && say('abig', { pri: 2, p: .6 }), 1100); else if (L.bid < worth(L.p) * .5 && DB[L.p].ovr >= 82) setTimeout(() => run && say('asteal', { pri: 2, p: .4 }), 1100); }
    done(quick ? 800 : L.bid >= 15 ? 2400 : 1700);
  }
  function done(ms) { S.au.k++; if (S.au.k % 3 === 0) save(); clearTimeout(tm); tm = setTimeout(() => run && go(), ms); }
  // resolve lots without you: to the end of a set, or all of them
  function bulk(setName) { clearTimeout(tm); const au = S.au; if (L && L.mode === 'rtm') rtmAnswer(false), clearTimeout(tm); else if (L && L.mode === 'sold') { /* already counted */ } else if (L) { settle(); if (L.by) { aiRtm(); finish(L.by, L.bid); log.push(`${DB[L.p].n} to ${L.by}, ${cr(L.bid)}`); } else au.unsold.push(L.p); au.k++; }
    while (au.k < au.lots.length && (setName === null || au.lots[au.k][1] === setName)) { newLot(); settle(); if (L.by) { aiRtm(); finish(L.by, L.bid); log.push(`${DB[L.p].n} to ${L.by}, ${cr(L.bid)}`); } else au.unsold.push(L.p); au.k++; } save(); go(); }
  function squadView() { run = false; clearTimeout(tm); HL() && HL().hide(); const au = S.au, l = au.squad[S.you].slice().sort((a, b) => DB[b].ovr - DB[a].ovr); sheet(`<h2>My squad</h2><p>${l.length} players, ${cr(au.purse[S.you])} left. You need at least ${MINS}, and any gaps get filled from unsold players.</p>${l.map(p => prow(p, 'noop', '', cr(au.price[p]))).join('') || '<p>Nobody yet.</p>'}<button class="btn pri" data-go="auback">Back to the auction</button>`); }
  function endAuction() {
    stopAuc(); const au = S.au, left = au.unsold.slice().sort((a, b) => DB[b].ovr - DB[a].ovr), take = (t, ok) => { const i = left.findIndex(p => ok(DB[p]) && (!DB[p].os || osn(t) < MAXO)); if (i < 0) return false; const [p] = left.splice(i, 1); au.squad[t].push(p); au.price[p] = .3; return true; }; const added = [];
    S.teams.forEach(t => { const q = au.squad[t], before = q.length; if (!q.some(p => CK.isKeeper(DB[p]))) take(t, CK.isKeeper); while (q.filter(p => CK.canBowl(DB[p])).length < 6 && take(t, CK.canBowl)); while (q.length < MINS && take(t, () => true)); while (q.filter(p => !DB[p].os).length < 7 && take(t, p => !p.os)); if (t === S.you) added.push(...q.slice(before)); });
    // last resort: borrow spare players from the biggest squads so everyone can field a side
    const need = t => CK.xiProblem(CK.autoXI(au.squad[t])); S.teams.forEach(t => { let g = 0; while ((au.squad[t].length < 11 || need(t)) && g++ < 12) { const rich = S.teams.filter(x => x !== t && x !== S.you && au.squad[x].length > 12).sort((a, b) => au.squad[b].length - au.squad[a].length)[0]; if (!rich) break; const q = au.squad[t], want = p => !q.some(x => CK.isKeeper(DB[x])) ? CK.isKeeper(DB[p]) : q.filter(x => CK.canBowl(DB[x])).length < 5 ? CK.canBowl(DB[p]) : !DB[p].os, xi = CK.autoXI(au.squad[rich]), c = au.squad[rich].filter(p => !xi.includes(p) && want(p)); if (!c.length) break; au.squad[rich].splice(au.squad[rich].indexOf(c[0]), 1); q.push(c[0]); } });
    S.teams.forEach(t => { S.squads[t] = au.squad[t]; S.xi[t] = CK.autoXI(au.squad[t]); }); const l = au.squad[S.you].slice().sort((a, b) => DB[b].ovr - DB[a].ovr), price = au.price; S.au = null; fixtures(); save();
    sheet(`<h2>Auction done</h2><p>Your squad of ${l.length}.${added.length ? ` ${added.length} unsold player${added.length > 1 ? 's' : ''} filled the gaps.` : ''}</p>${l.map(p => prow(p, 'noop', S.xi[S.you].includes(p) ? 'on' : '', cr(price[p] || .3))).join('')}<button class="btn pri" data-go="lhub">Start the ${NAME[S.type].toLowerCase()}</button>`);
  }
  Object.assign(acts, {
    quick() { quick(); }, qme(b) { set.team = b.dataset.t; if (set.opp === set.team) set.opp = CK.poolOf(set.opp).find(t => t !== set.team); saveSet(); quick(true); }, qoc(b) { const pool = CK.SETS[b.dataset.c]; if (!pool.includes(set.opp)) set.opp = pool.find(t => t !== set.team); saveSet(); quick(true); }, qopp(b) { set.opp = b.dataset.t; saveSet(); quick(true); }, qov(b) { set.overs = +b.dataset.n; saveSet(); quick(true); }, qplay() { startMatch({ you: set.team, opp: set.opp, overs: set.overs }); },
    tleague() { setup('league'); },
    qcomp(b) { const c = b.dataset.c, pool = CK.SETS[c], l = set.last || (set.last = {}); l[CK.setOf(set.team)] = [set.team, set.opp]; const [t, o] = l[c] && T[l[c][0]] && T[l[c][1]] ? l[c] : [pool[0], pool[1]]; set.team = t; set.opp = o; saveSet(); quick(true); },
    scomp(b) { const c = b.dataset.c, pool = CK.SETS[c]; if (CK.poolOf(cfg.you) !== pool) { cfg.you = pool.includes(set.team) ? set.team : pool[0]; cfg.auction = false; if (cfg.type === 'rr') cfg.n = c === 'leg' ? 5 : cfg.n === 5 ? 6 : cfg.n; } draw(true); }, smix() { if (mustMix()) return; cfg.mix = !cfg.mix; if (cfg.mix) cfg.auction = false; draw(true); },
    squads(b) { squads(b.dataset.t || set.team); }, sqc(b) { const pool = CK.SETS[b.dataset.c]; squads(pool.includes(set.team) ? set.team : pool[0], true); }, sqt(b) { squads(b.dataset.t, true); }, sqback() { quick(); }, trr() { setup('rr'); }, tko() { setup('ko'); }, sme(b) { cfg.you = b.dataset.t; draw(true); }, sn(b) { cfg.n = +b.dataset.n; draw(true); }, sov(b) { cfg.overs = +b.dataset.n; draw(true); }, sauc() { cfg.auction = !cfg.auction; draw(true); }, sgo() { begin(); },
    lhub() { tab = 'table'; hub(); }, ltab(b) { tab = b.dataset.k; draft = null; msg = ''; hub(true); }, lplay() { play(); }, lsim() { simTo(i => mine(S.fx[i]), () => { const i = nextMine(); if (i >= 0) simFx(i); const f = S.fx[i]; save(); tab = S.type === 'ko' ? 'table' : 'fx'; hub(); }); }, lend() { simTo(() => false, () => { save(); hub(); }); },
    xit(b) { draft = (draft || S.xi[S.you]).slice(); const i = draft.indexOf(b.dataset.p); i < 0 ? draft.push(b.dataset.p) : draft.splice(i, 1); msg = ''; hub(true); }, xauto() { draft = CK.autoXI(S.squads[S.you]); msg = 'Strongest side picked. Save it to use it.'; hub(true); }, xsave() { if (CK.xiProblem(draft || S.xi[S.you])) return; if (draft) S.xi[S.you] = draft; draft = null; msg = 'Saved.'; save(); hub(true); },
    ret(b) { const l = S.au.sel, p = b.dataset.p, i = l.indexOf(p); if (i >= 0) l.splice(i, 1); else { const un = DB[p].un, n = l.filter(q => !!DB[q].un === un).length; if (l.length >= 6 || n >= (un ? 2 : 5)) return; l.push(p); } save(); retain(true); }, retgo() { openAuction(); S.au.stage = 'short'; S.au.want = []; save(); shortlist(); }, auback() { auction(); }, slr(b) { shortlist(true, b.dataset.r); }, slp(b) { const w = S.au.want, p = b.dataset.p, i = w.indexOf(p); if (i >= 0) w.splice(i, 1); else w.push(p); b.classList.toggle('on', i < 0); const n = document.getElementById('sln'); if (n) n.textContent = slText(); }, slgo() { S.au.stage = 'bid'; save(); auction(); }, sledit() { run = false; clearTimeout(tm); HL() && HL().hide(); S.au.stage = 'short'; save(); shortlist(); }, sltop(b) { const r = b.dataset.r; const w = S.au.want; slPool(r).filter(p => !w.includes(p)).slice(0, 8).forEach(p => w.push(p)); shortlist(true, r); }, slnone(b) { S.au.want = []; shortlist(true, b.dataset.r); }, noop() { }
  });
  // ---------- friend tournaments: the host keeps the table and sends a copy after every change ----------
  const withS = (x, f) => { const o = S; S = x; try { return f(); } finally { S = o; } };
  const humans = (M, f) => [f.a, f.b].filter(t => t === M.you || t === M.you2);
  const MP = {
    create(c) { const others = CK.fillTeams([c.you, ...(c.you2 ? [c.you2] : [])], c.n).slice(c.you2 ? 2 : 1);
      const M = { mp: 1, id: Date.now(), type: c.type, mode: c.mode, you: c.you, you2: c.you2 || null, overs: c.overs, teams: [c.you, ...(c.you2 ? [c.you2] : []), ...others], squads: {}, xi: {}, fx: [], st: {}, done: null, au: null };
      M.teams.forEach(t => { M.squads[t] = T[t].squad.slice(); M.xi[t] = T[t].first.slice(); });
      const t = M.teams, ps = []; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { ps.push([t[i], t[j]]); if (c.type === 'league') ps.push([t[j], t[i]]); }
      withS(M, () => spread(ps).forEach(([a, b]) => M.fx.push({ a, b, st: '' }))); store.set('mpseason', M); return M; },
    // play the AI-only fixtures up to the next one with a human team; -1 when it's all over
    next(M) { return withS(M, () => { for (let g = 0; g < 999; g++) { const i = M.fx.findIndex(f => !f.r); if (i < 0 || M.done) return -1; const f = M.fx[i]; if (humans(M, f).length) return i; CK.setXI(f.a, M.xi[f.a]); CK.setXI(f.b, M.xi[f.b]); record(f, CK.simMatch(f.a, f.b, M.overs, set, null)); } return -1; }); },
    record(M, i, m) { withS(M, () => record(M.fx[i], m)); store.set('mpseason', M); },
    humans, table: M => withS(M, () => VIEW.table()), fx: M => withS(M, () => VIEW.fx()), stand: M => withS(M, () => table()), name: M => nm(M)
  };
  return { mp: MP, stop: stopAuc, hub, isFinal: m => !!(S && m.season && m.season.id === S.id && (S.fx[m.season.i] || {}).st === 'Final'), current: () => S && !S.done ? { name: nm(S), text: S.au ? 'Auction in progress' : S.type === 'ko' ? S.you : `${S.you}, ${ord(table().findIndex(x => x.t === S.you) + 1)} of ${S.teams.length}` } : null, season: () => S,
    owns: m => !!(S && m && m.season && m.season.id === S.id), record(m) { if (S && m.season && m.season.id === S.id && S.fx[m.season.i]) record(S.fx[m.season.i], m); } };
}
