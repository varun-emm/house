// ───────────── Saving and the main loop ─────────────
const KEYS = 'house-blostron-1', KEYO = 'house-blostron-opt'; let cloud = null, cloudBusy = false, cloudNext = null, cloudSeen = false;
function saveOpt() { try { localStorage.setItem(KEYO, JSON.stringify({ low: OPT.low, sound: OPT.sound })); } catch (e) { } }
function save(now) { if (!UI.on || !G) return; const s = JSON.stringify(dump()); try { localStorage.setItem(KEYS, s); } catch (e) { } push(s); }
async function push(s) { if (!cloud || !cloudSeen) return; if (cloudBusy) { cloudNext = s; return; } cloudBusy = true; try { await cloud.set({ save: s, at: Date.now() }); } catch (e) { } cloudBusy = false; if (cloudNext) { const n = cloudNext; cloudNext = null; push(n); } }
function local() { try { const s = localStorage.getItem(KEYS); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
async function joinCloud() { try { if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; cloud = db.doc('data/users/' + id + '/tuskwater'); const snap = await cloud.get(); if (snap.exists) { const d = snap.data(); let s = null; try { s = JSON.parse(d.save); } catch (e) { } const l = local(); if (s && s.v === 1 && !UI.on && (!l || s.at > l.at)) { load(s); $('cont').hidden = false; $('newb').textContent = 'New game'; } } cloudSeen = !(snap.metadata && snap.metadata.fromCache && !snap.exists); } catch (e) { } }
function begin(fresh) { closeModal0(); UI.on = true; UI.hist = []; $('title').classList.add('gone'); setTimeout(() => { $('title').hidden = true; }, 900); $('hud').hidden = false; const h = hall(); const w = innerWidth < innerHeight; fly(bx(h) - 6, bz(h) + 1, w ? 60 : 52); FLY.pit = .86; FLY.yaw = .62; close(); cancelMode(); refresh(); save(); if (fresh) setTimeout(() => { if (G.mail[0] === 'intro') showLetter(); }, 1500); }
function closeModal0() { $('modal').hidden = true; UI.modal = null; }
const TR = { off: 0, from: 0, dpr: 0 };
function tuneRes(f) { // trade sharpness for speed, but undo it if it did not help (a phone capped at 30 fps)
  if (TR.off || OPT.low) return; if (TR.from) { if (f < TR.from + 3) { DPR = TR.dpr; TR.off = 1; size(); } TR.from = 0; return; }
  if (f < 50 && DPR > 1) { if (++fOK > 1) { fOK = 0; TR.from = f; TR.dpr = DPR; DPR = Math.max(1, DPR - .25); size(); } } else fOK = 0;
}
let last = 0, uiT = 0, svT = 0, fN = 0, fT = 0, fOK = 0; const PERF = { fps: 0, sim: 0, draw: 0 };
function frame(t) {
  requestAnimationFrame(frame); let dt = Math.min(.1, (t - last) / 1000 || .016); last = t; if (document.hidden) return;
  const t0 = performance.now(); if (!UI.on) { V.yaw = .62 + Math.sin(tNow * .08) * .25; } else if (!UI.modal && !UI.pause) { let k = dt * UI.spd; while (k > 0) { const s = Math.min(.05, k); step(s); k -= s; } }
  const t1 = performance.now(); moveCam(dt); draw(dt); const t2 = performance.now(); PERF.sim = lerp(PERF.sim, t1 - t0, .05); PERF.draw = lerp(PERF.draw, t2 - t1, .05);
  uiT -= dt; if (uiT <= 0 && UI.on) { uiT = .3; refresh(); } svT += dt; if (svT > 25) { svT = 0; save(); } ambience(dt);
  fN++; fT += dt; if (fT > 2) { const f = fN / fT; PERF.fps = f; fN = fT = 0; tuneRes(f); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else last = performance.now(); }); addEventListener('pagehide', () => save());
function boot(hot) {
  try { const o = JSON.parse(localStorage.getItem(KEYO) || '{}'); if ('low' in o) OPT.low = o.low; if ('sound' in o) OPT.sound = o.sound; } catch (e) { }
  thumbs(); let s = hot && hot.v === 1 ? hot : local(); try { if (s && s.v === 1) load(s); else s = null; } catch (e) { s = null; } if (!s) newGame();
  $('cont').hidden = !s; $('newb').textContent = s ? 'New game' : 'Take your seat'; if (!s) $('newb').className = 'main'; Object.assign(V, { x: 15, z: 3, d: innerWidth < innerHeight ? 44 : 34, yaw: .62, pit: .36 }); if (innerWidth < innerHeight) V.pit = .42; if (OPT.low) applyLow(); else size(); for (let i = 0; i < 40; i++) blendLook(.2); $('wait').hidden = true; $('menu').hidden = false; requestAnimationFrame(frame); joinCloud(); if (hot && hot.v === 1) begin(false);
}
window.claude?.hot?.snapshot?.(() => UI.on ? dump() : {}); const _boot = d => setTimeout(() => boot(d && d.v ? d : null), 30);
if (window.claude?.hot?.ready) window.claude.hot.ready(_boot); else _boot(window.claude?.hot?.data);
