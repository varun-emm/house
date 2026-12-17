const BUILD = { v: 37, name: 'McGrath', date: '18 Dec 2026' }; // the GitHub build fills this in
(() => {
const T = THREE, $ = id => document.getElementById(id), V3 = T.Vector3, clamp = CK.clamp, rnd = CK.rnd, PI = Math.PI;
const LEAD = .15;                                   // ideal swipe lands this many seconds before contact
const store = { get(k, d) { try { const v = localStorage.getItem('fiveovers.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem('fiveovers.' + k) : localStorage.setItem('fiveovers.' + k, JSON.stringify(v)); } catch (e) { } } };
const set = Object.assign({ bat: 5, bowl: 5, ring: true, auto: false, blur: true, scenes: 'every', light: 'random', subs: true, voice: true, sound: true, team: 'CSK', opp: 'MI', overs: 5 }, store.get('set', {}));
if (set.scenes === true) set.scenes = 'every'; else if (set.scenes === false) set.scenes = 'off';
const saveSet = () => store.set('set', set);

// ---------- badges (original designs) ----------
const BADGE = {
  CSK: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#1f4f3a"/><circle cx="32" cy="32" r="27" fill="#ffe234"/><path d="M28 15h8l3 30H25z" fill="#fff"/><path d="M27.4 22h9.2l.6 6H26.8zM26.2 34h11.6l.6 6H25.6z" fill="#e2483a"/><path d="M27 11h10v5H27zM32 6l6 5H26z" fill="#1f4f3a"/><path d="M39 13l14-5v9zM25 13L11 8v9z" fill="#fff" opacity=".85"/><path d="M6 43q6-5 13 0t13 0 13 0 13 0q-3 16-26 16T6 43z" fill="#1f4f3a"/><path d="M10 49q6-4 11 0t11 0 11 0 11 0" fill="none" stroke="#ffe234" stroke-width="2"/></svg>',
  MI: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#fff"/><circle cx="32" cy="32" r="27" fill="#0f5fc4"/><circle cx="32" cy="38" r="13" fill="#ff7a4d"/><path d="M32 9l5 34h-3l-2-20-2 20h-3z" fill="#fff"/><path d="M32 14L9 40M32 18L15 40M32 22L21 40M32 14l23 26M32 18l17 22M32 22l11 18" stroke="#fff" stroke-width="1.3"/><path d="M5 39h54v5H5z" fill="#fff"/><path d="M6 44h52q-6 15-26 15T6 44z" fill="#073a80"/><path d="M13 50q5-4 10 0t10 0 10 0 9 0" fill="none" stroke="#fff" stroke-width="2"/></svg>',
  RCB: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#f0c65a"/><circle cx="32" cy="32" r="27" fill="#c81e33"/><path d="M29 30h6l2 20h-10z" fill="#222a40"/><g fill="#fff"><circle cx="32" cy="19" r="10"/><circle cx="21" cy="25" r="8"/><circle cx="43" cy="25" r="8"/><circle cx="32" cy="27" r="8"/></g><g fill="#f0c65a"><circle cx="26" cy="20" r="2"/><circle cx="37" cy="17" r="2"/><circle cx="44" cy="26" r="2"/><circle cx="20" cy="27" r="2"/><circle cx="33" cy="27" r="2"/></g><path d="M9 47q11-5 23-5t23 5q-6 12-23 12T9 47z" fill="#222a40"/></svg>',
  KKR: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#e2b23a"/><circle cx="32" cy="32" r="27" fill="#52308f"/><path d="M6 39h52M8 39L21 17l11 16 11-16 13 22M21 17v22M43 17v22M14.500 28v11M27 26v13M37 26v13M49.500 28v11" fill="none" stroke="#ffe08a" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 41h52q-5 18-26 18T6 41z" fill="#2a164f"/><path d="M12 47q5-4 10 0t10 0 10 0 10 0M18 53q5-4 9 0t9 0 9 0" fill="none" stroke="#e2b23a" stroke-width="2"/></svg>',
  SRH: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#2a2a31"/><circle cx="32" cy="32" r="27" fill="#ff7a22"/><g fill="#fff"><path d="M14 20h6v31h-6zM44 20h6v31h-6zM20 30h24v21H20z"/><path d="M13 20q4-9 8 0zM43 20q4-9 8 0zM24 30q8-11 16 0z"/></g><path d="M26 51V41q6-9 12 0v10z" fill="#2a2a31"/><path d="M16 25h2v5h-2zM46 25h2v5h-2z" fill="#ff7a22"/><path d="M10 51h44v3H10z" fill="#2a2a31"/></svg>',
  RR: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#2a3f9e"/><circle cx="32" cy="32" r="27" fill="#ef6aab"/><path d="M12 52V36l6-5v-6l7-5v-5l7-6 7 6v5l7 5v6l6 5v16z" fill="#fff"/><g fill="#2a3f9e"><path d="M29 24v-5q3-4 6 0v5zM22 34v-5q3-4 6 0v5zM36 34v-5q3-4 6 0v5zM29 34v-4q3-4 6 0v4zM16 46v-6q3-4 6 0v6zM25 46v-6q3-4 6 0v6zM33 46v-6q3-4 6 0v6zM42 46v-6q3-4 6 0v6z"/></g></svg>',
  DC: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#e8423f"/><circle cx="32" cy="32" r="27" fill="#2250a8"/><path d="M17 50V22h30v28h-9V37q-6-9-12 0v13z" fill="#fff"/><path d="M15 18h34v4H15zM19 13h26v5H19zM26 10h12v3H26z" fill="#e8423f"/><path d="M12 50h40v4H12z" fill="#12306b"/><path d="M21 26h22v2H21z" fill="#2250a8"/></svg>',
  PBKS: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#eef0f5"/><circle cx="32" cy="32" r="27" fill="#e63b35"/><g stroke="#ffd98a" stroke-width="2.500" fill="none"><path d="M32 56V14M30 55Q22 38 17 22M34 55q8-17 13-33"/></g><g fill="#ffd98a"><path d="M32 8q5 5 0 11-5-6 0-11zM25 18q7 1 7 8-7-1-7-8zM39 18q-7 1-7 8 7-1 7-8zM25 27q7 1 7 8-7-1-7-8zM39 27q-7 1-7 8 7-1 7-8zM14 14q6 3 4 10-6-4-4-10zM12 26q7 0 8 7-7 0-8-7zM50 14q-6 3-4 10 6-4 4-10zM52 26q-7 0-8 7 7 0 8-7z"/></g><path d="M22 42h20v5H22z" fill="#fff"/></svg>',
  GT: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#d8b26a"/><circle cx="32" cy="32" r="27" fill="#23304f"/><path d="M36 44Q52 40 47 29q-6-8-16-2-9 7-1 16z" fill="#ff9dba"/><path d="M29 31Q18 28 22 18q4-8 10-2" fill="none" stroke="#ff9dba" stroke-width="4.500" stroke-linecap="round"/><path d="M31 13q6 1 6 8l-5-2z" fill="#f0d9a4"/><circle cx="31" cy="15.500" r="1.300" fill="#23304f"/><path d="M35 43v15M40 42l5 8-6 8" fill="none" stroke="#ff9dba" stroke-width="2.400"/><path d="M9 52h46q-7 7-23 7T9 52z" fill="#d8b26a" opacity=".55"/></svg>',
  LSG: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#ff9148"/><circle cx="32" cy="32" r="27" fill="#27b0d8"/><path d="M11 52V30q0-5 4-5 0-16 17-16t17 16q4 0 4 5v22z" fill="#fff"/><path d="M19 52V33q2-14 13-14t13 14v19z" fill="#0d4c73"/><path d="M25 52V39q1-9 7-9t7 9v13z" fill="#fff"/><path d="M28 52v-9q4-6 8 0v9z" fill="#ff9148"/><path d="M30 3h4v7h-4z" fill="#ff9148"/></svg>',
  IND: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fIND"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fIND)"><rect width="64" height="23" fill="#ff9933"/><rect y="23" width="64" height="18" fill="#fff"/><rect y="41" width="64" height="23" fill="#138808"/><circle cx="32" cy="32" r="7" fill="none" stroke="#0a2a8a" stroke-width="1.8"/><circle cx="32" cy="32" r="1.8" fill="#0a2a8a"/><path d="M32 25v14M25 32h14M27 27l10 10M37 27L27 37" stroke="#0a2a8a" stroke-width=".9"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  AUS: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fAUS"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fAUS)"><rect width="64" height="64" fill="#012169"/><path d="M20.0 34.0L21.5 39.0L26.3 37.0L23.3 41.3L27.8 43.8L22.6 44.1L23.5 49.2L20.0 45.4L16.5 49.2L17.4 44.1L12.2 43.8L16.7 41.3L13.7 37.0L18.5 39.0Z" fill="#fff"/><path d="M46.0 13.4L46.7 15.6L48.8 14.8L47.5 16.7L49.5 17.8L47.2 17.9L47.6 20.2L46.0 18.5L44.4 20.2L44.8 17.9L42.5 17.8L44.5 16.7L43.2 14.8L45.3 15.6ZM54.0 26.4L54.7 28.6L56.8 27.8L55.5 29.7L57.5 30.8L55.2 30.9L55.6 33.2L54.0 31.5L52.4 33.2L52.8 30.9L50.5 30.8L52.5 29.7L51.2 27.8L53.3 28.6ZM39.0 27.4L39.7 29.6L41.8 28.8L40.5 30.7L42.5 31.8L40.2 31.9L40.6 34.2L39.0 32.5L37.4 34.2L37.8 31.9L35.5 31.8L37.5 30.7L36.2 28.8L38.3 29.6ZM46.0 44.4L46.7 46.6L48.8 45.8L47.5 47.7L49.5 48.8L47.2 48.9L47.6 51.2L46.0 49.5L44.4 51.2L44.8 48.9L42.5 48.8L44.5 47.7L43.2 45.8L45.3 46.6ZM49.0 35.0L49.5 36.3L50.9 36.4L49.8 37.3L50.2 38.6L49.0 37.8L47.8 38.6L48.2 37.3L47.1 36.4L48.5 36.3Z" fill="#fff"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  ENG: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fENG"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fENG)"><rect width="64" height="64" fill="#fff"/><rect x="27" width="10" height="64" fill="#ce1124"/><rect y="27" width="64" height="10" fill="#ce1124"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  SA: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fSA"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fSA)"><rect width="64" height="32" fill="#e03c31"/><rect y="32" width="64" height="32" fill="#001489"/><path d="M0 1L28 24H64V40H28L0 63Z" fill="#fff"/><path d="M0 8L30 28H64V36H30L0 56Z" fill="#007749"/><path d="M0 13L23 32L0 51Z" fill="#ffb81c"/><path d="M0 18L18 32L0 46Z" fill="#000"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  NZ: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fNZ"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fNZ)"><rect width="64" height="64" fill="#00247d"/><g fill="#cc142b" stroke="#fff" stroke-width="1.4"><path d="M44.0 10.0L45.2 13.3L48.8 13.5L46.0 15.6L46.9 19.0L44.0 17.1L41.1 19.0L42.0 15.6L39.2 13.5L42.8 13.3Z"/><path d="M54.0 24.4L55.1 27.4L58.4 27.6L55.8 29.6L56.7 32.7L54.0 30.9L51.3 32.7L52.2 29.6L49.6 27.6L52.9 27.4Z"/><path d="M35.0 26.4L36.1 29.4L39.4 29.6L36.8 31.6L37.7 34.7L35.0 32.9L32.3 34.7L33.2 31.6L30.6 29.6L33.9 29.4Z"/><path d="M44.0 43.6L45.3 47.2L49.1 47.3L46.2 49.7L47.2 53.4L44.0 51.3L40.8 53.4L41.8 49.7L38.9 47.3L42.7 47.2Z"/></g></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  PAK: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fPAK"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fPAK)"><rect width="64" height="64" fill="#01411c"/><rect width="17" height="64" fill="#fff"/><circle cx="39" cy="34" r="14" fill="#fff"/><circle cx="43.5" cy="30" r="12.5" fill="#01411c"/><path d="M49.5 19.7L48.9 23.1L51.9 25.0L48.4 25.6L47.5 29.0L46.0 25.8L42.4 26.0L44.9 23.6L43.7 20.3L46.8 21.9Z" fill="#fff"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  SL: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fSL"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fSL)"><rect width="64" height="64" fill="#ffbe29"/><rect x="8" y="7" width="8" height="50" fill="#00534e"/><rect x="16" y="7" width="8" height="50" fill="#eb7400"/><rect x="27" y="7" width="30" height="50" fill="#8d153a"/><path d="M34 44q0-12 8-14 3-6 8-3-2 4 0 7v10h-3v-6h-8v6z" fill="#ffbe29"/><path d="M41 44l9-20" stroke="#ffbe29" stroke-width="2"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  WI: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fWI"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fWI)"><rect width="64" height="64" fill="#7a1428"/><circle cx="32" cy="30" r="11" fill="#ffd23a"/><rect y="42" width="64" height="22" fill="#1e7fc4"/><path d="M0 44q8-4 16 0t16 0 16 0 16 0" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M14 42q3-14 9-20M14 42" stroke="#1d5c2a" stroke-width="2.6" fill="none"/><path d="M23 22q-8-2-12 3M23 22q2-7 9-7M23 22q5 2 6 8M23 22q-7 3-6 10" stroke="#1d5c2a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  AFG: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fAFG"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fAFG)"><rect width="22" height="64" fill="#000"/><rect x="22" width="20" height="64" fill="#d32011"/><rect x="42" width="22" height="64" fill="#007a36"/><circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M28 33h8M32 27v9" stroke="#fff" stroke-width="1.6"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>',
  BAN: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="fBAN"><circle cx="32" cy="32" r="27"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="#0b0a14"/><g clip-path="url(#fBAN)"><rect width="64" height="64" fill="#006a4e"/><circle cx="29" cy="32" r="13" fill="#f42a41"/></g><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff55" stroke-width="1.5"/></svg>'
};
// Legends crests: a laurel wreath round the team's year (original design)
(() => { const leaf = (cx, cy, r, a0, a1, side, col) => { let o = ''; for (let k = 0; k < 7; k++) { const a = a0 + (a1 - a0) * k / 6, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), d = a * 180 / Math.PI + (side > 0 ? 90 : -90) + side * 28; o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.1" ry="4.6" transform="rotate(${d.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}"/>`; } return o; };
  for (const t of CK.LEG) { const k = CK.TEAMS[t], yr = k.name.slice(-4), L = leaf(32, 33, 21.5, Math.PI * .64, Math.PI * 1.3, -1, k.ink) + leaf(32, 33, 21.5, Math.PI * .36, -Math.PI * .3, 1, k.ink);
    BADGE[t] = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${k.dark}"/><circle cx="32" cy="32" r="27" fill="${k.main}"/><circle cx="32" cy="32" r="27" fill="none" stroke="${k.trim}" stroke-width="2"/>${L}<path d="M26 50.5q6 3.5 12 0" fill="none" stroke="${k.ink}" stroke-width="2.4" stroke-linecap="round"/><text x="32" y="36" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="11" fill="${k.ink}">${yr}</text><path d="M26 23.5h12" stroke="${k.accent === k.main ? k.ink : k.accent}" stroke-width="2.6" stroke-linecap="round"/></svg>`; } })();
// ---------- sound ----------
const snd = (() => {
  let ac, master, crowd, hushT = 0, duckT = 0, CB = null; const beds = {}, MU = { buf: {} };
  const nowUI = f => { const el = document.getElementById('np'), n = typeof SONGN !== 'undefined' && SONGN[f]; if (el && n) el.innerHTML = `<small>Now playing</small><b>${n[0]}</b><em>${n[1]}</em>`; };
  // menu songs start downloading the moment the game opens, so they're ready on the first tap
  // menu songs play in a shuffled order; only the current song and the next one are downloaded and decoded, to save memory
  const ORD = typeof SONGS !== 'undefined' ? SONGS.slice().sort(() => Math.random() - .5) : [], SONGB = {}; let oi = 0;
  const getSong = f => SONGB[f] || (SONGB[f] = fetch(f).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); ORD.slice(0, 2).forEach(getSong);
  const prepSongs = () => { for (const f of [ORD[oi % ORD.length], ORD[(oi + 1) % ORD.length]]) if (f) getSong(f).then(ab => ab && !MU.buf[f] && ac.decodeAudioData(ab.slice(0))).then(b => { if (b) MU.buf[f] = b; }).catch(() => { }); }; const noise = () => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let nb;
  const burst = (f, q, dur, vol, type = 'bandpass') => { if (!ac || !set.sound) return; const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); s.buffer = nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); s.connect(fl).connect(g).connect(master); s.start(0, Math.random()); s.stop(ac.currentTime + dur); };
  const tone = (f, f2, dur, vol, type = 'sine') => { if (!ac || !set.sound) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + dur); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); o.connect(g).connect(master); o.start(); o.stop(ac.currentTime + dur); };
  // recorded crowd (crowd.mp3): looping beds plus one-shot reactions. Until it loads, the noise crowd above stands in.
  const loadCrowd = () => { if (typeof CROWD === 'undefined') return; fetch('crowd.mp3?v=37').then(r => r.arrayBuffer()).then(async ab => { const out = {}; for (const [k, [o, n]] of Object.entries(CROWD)) out[k] = await ac.decodeAudioData(ab.slice(o, o + n)); CB = out;
      for (const k of ['bed', 'hype', 'rain']) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = CB[k]; src.loop = true; src.loopStart = .06; src.loopEnd = CB[k].duration - .06; g.gain.value = 0; src.connect(g).connect(master); src.start(0, Math.random() * (CB[k].duration - 1)); beds[k] = g; } }).catch(() => { }); };
  const shot = (k, v = 1) => { if (!CB || !CB[k] || !set.sound) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = CB[k]; g.gain.value = v; s.connect(g).connect(master); s.start(); return true; };
  return {
    init() { if (ac) { ac.state === 'suspended' && ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination); nb = noise(); const s = ac.createBufferSource(), f = ac.createBiquadFilter(); crowd = ac.createGain(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; crowd.gain.value = 0; s.connect(f).connect(crowd).connect(master); s.start(); prepSongs(); loadCrowd(); } catch (e) { } },
    ac: () => ac,
    crowd(v) { if (!crowd) return; const n = performance.now(), k = (n < hushT ? .12 : 1) * (n < duckT ? .55 : 1) * (G.paused ? .08 : 1), on = set.sound && !frame.plain ? 1 : 0, t = ac.currentTime, tc = n < hushT ? .05 : .25;
      if (CB) { crowd.gain.setTargetAtTime(0, t, .3); const x = Math.min(1.4, v); beds.bed.gain.setTargetAtTime(on * k * (.5 + .25 * Math.min(1, x)), t, tc); beds.hype.gain.setTargetAtTime(on * k * Math.max(0, x - .25) * .55, t, tc); beds.rain.gain.setTargetAtTime(on * (G.paused ? .1 : 1) * (W.L && W.L.rain ? .55 : 0), t, .6); return; }
      crowd.gain.setTargetAtTime(on * (.028 + Math.min(1.5, v) * .16) * k, t, tc); },
    ooh() { shot('ooh', .8); }, ready: () => !!CB,
    // Settings: which song is on, and skip forward or back (the old song fades out, the new one starts from the top once loaded)
    now: () => MU.force || MU.last || ORD[oi % ORD.length], paint() { nowUI(this.now()); },
    skip(d) { if (!ORD.length) return; const n = ORD.length, cur = Math.max(0, ORD.indexOf(this.now())), f = ORD[(cur + d + n) % n]; oi = ORD.indexOf(f); MU.force = f; MU.skip = true; MU.last = f;
      if (ac) { if (MU.src) { const s = MU.src, g = MU.sg, t = ac.currentTime; MU.src = null; if (g) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .25); } setTimeout(() => { try { s.stop(); } catch (e) { } }, 300); } prepSongs(); } nowUI(f); }, song: () => MU.src ? [MU.last, +MU.g.gain.value.toFixed(2)] : null,
    // menu songs (SONGS in crowd.js): shuffle in the menu only, fade out once a match starts
    music() { if (!ac || typeof SONGS === 'undefined' || !SONGS.length) return; const want = set.sound && (frame.plain || G.paused) ? .55 : 0;
      if (!MU.g) { MU.g = ac.createGain(); MU.g.gain.value = 0; MU.g.connect(master); }
      MU.g.gain.setTargetAtTime(want, ac.currentTime, want ? .12 : .35);
      if (want && !MU.src) { const ready = ORD.filter(f => MU.buf[f]); if (!ready.length || MU.force && !MU.buf[MU.force]) return; const due = ORD[oi % ORD.length], f = MU.buf[due] ? due : ready.find(x => x !== MU.last) || ready[0]; MU.force = null; MU.last = f; oi = ORD.indexOf(f) + 1;
        for (const k in MU.buf) if (k !== f && k !== ORD[oi % ORD.length]) { delete MU.buf[k]; delete SONGB[k]; } prepSongs();
        const fresh = !MU.played && !MU.skip; MU.played = true; MU.skip = false; nowUI(f);
        { const buf = MU.buf[f], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime, at = fresh ? buf.duration * (.15 + Math.random() * .5) : 0;
          // jump in somewhere in the middle with a quick punchy fade, or start the next song from the top
          s.buffer = buf; s.connect(g).connect(MU.g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.12, t + .3); g.gain.linearRampToValueAtTime(1, t + .75);
          s.onended = () => { if (MU.src === s) MU.src = null; }; s.start(t, at); MU.src = s; MU.sg = g; } }
      if (!want && MU.src && MU.g.gain.value < .01) { try { MU.src.stop(); } catch (e) { } MU.src = null; MU.played = false; } }, wkt() { if (!shot('wkt', .9)) this.roar(true); },
    hush(s) { hushT = performance.now() + s * 1000; },
    voice(buf) { if (!ac || !set.sound) return null; const s = ac.createBufferSource(), v = ac.createGain(); v.gain.value = 1.5; s.buffer = buf; s.connect(v).connect(master); s.start(); duckT = performance.now() + buf.duration * 1000; return s; },
    horn() { for (const f of [392, 494]) tone(f, f * .995, .24, .09, 'square'); },
    jingle() { [523, 659, 784, 659, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .16, .12, 'triangle'), i * 120)); },
    heart() { tone(62, 40, .16, .9); setTimeout(() => tone(54, 36, .2, .7), 190); },
    claps(n = 5) { if (shot('clap', .8)) return; const bt = [0, .5, 1, 1.25, 1.5]; for (let i = 0; i < n; i++) setTimeout(() => burst(1500, .7, .07, .3), (Math.floor(i / 5) * 2 + bt[i % 5]) * 420); },
    dhol(bars = 2) { const pt = [[0, 1], [.75, 0], [1, 0], [1.5, 1], [2, 1], [2.5, 0], [2.75, 0], [3, 1], [3.5, 0]]; for (let b = 0; b < bars; b++) for (const [k, lo] of pt) setTimeout(() => lo ? (tone(120, 58, .2, .5), burst(180, 1, .1, .25)) : (tone(310, 220, .07, .2, 'triangle'), burst(2400, 2, .045, .2)), (b * 4 + k) * 190); },
    bat(q) { burst(1500 + q * 900, 1.2, .07 + .05 * q, .9); tone(420 + 260 * q, 120, .08, .5, 'triangle'); }, edge() { burst(3200, 4, .05, .7); }, bounce() { burst(260, 1, .06, .3); },
    stumps() { for (let i = 0; i < 3; i++) setTimeout(() => { burst(2200 + i * 500, 3, .1, .7); tone(900 - i * 120, 300, .07, .25, 'square'); }, i * 45); }, pad() { burst(300, .8, .09, .8); }, smash() { for (let i = 0; i < 6; i++) setTimeout(() => { burst(2600 + Math.random() * 3500, 5, .16, .5); }, i * 50); burst(180, .8, .5, .9); tone(120, 40, .5, .4, 'sawtooth'); }, zap() { tone(280, 1400, .25, .18, 'sawtooth'); }, glove() { burst(700, 1, .06, .4); }, tick() { tone(900, 700, .05, .12); },
    roar(big) { if (shot(big ? 'six' : 'four', big ? .95 : .85)) return; burst(big ? 900 : 700, .5, big ? 2.6 : 1.3, big ? .5 : .28); if (big) { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .22, .1, 'square'), i * 110)); } }, groan() { if (!shot('groan', .85)) burst(330, .7, 1.2, .3); }
  };
})();

// ---------- renderer ----------
const canvas = $('c'), R = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
let dpr = Math.min(window.devicePixelRatio || 1, 2); R.setPixelRatio(dpr);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .2, 600), W = World.build(scene); W.camPos = cam.position;
let portrait = true;
function resize() { const w = innerWidth, h = innerHeight; portrait = h > w; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const MB = { cut: true, zoom: 0, tex: null, pq: new T.Quaternion(), pp: new V3(), w: 0, h: 0 };
const camS = { p: new V3(), l: new V3(0, 1, 0), f: 40, wp: new V3(0, 6, 30), wl: new V3(), wf: 40, kp: 4, kl: 6 };
const sm = x => x * x * (3 - 2 * x);
const setCam = (p, l, f, cut, kp = 4, kl = 6) => { camS.wp.set(...p); camS.wl.set(...l); camS.wf = f; camS.kp = kp; camS.kl = kl; if (cut) { MB.cut = true; camS.p.copy(camS.wp); camS.l.copy(camS.wl); camS.f = f; } };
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
// two-phone match state (see the two-phone section)
const PV = { on: false, inbox: {}, seq: 0, buf: [] };
const ctx = () => G.nets ? { bat: set.team, bowl: set.opp, st: G.nets.st, ns: (G.nets.st + 1) % 11, bowler: G.nets.bowler } : I();
const userBats = () => G.nets || I().bat === G.m.you;
const nk = CK.nick, PW = CK.POWERS;
// last over of a live chase
const clutch = () => !G.nets && G.m && G.m.cur === 1 && ballsLeft() <= 6 && need() > 0 && need() <= 24;
// 1 = on a hot streak, -1 = stuck on dot balls
const formOf = () => { if (G.nets || !G.m) return 0; const b = I().b[I().st]; return (b.hot || 0) >= 2 ? 1 : (b.dot || 0) >= 2 ? -1 : 0; };
const ballsLeft = () => G.m.overs * 6 - I().balls;
const need = () => G.m.target != null && G.m.cur === 1 ? G.m.target - I().runs : null;

function prep(keep) {
  const i = ctx(); clearField(); W.resetStumps(); W.trailOn = false; W.tp.length = 0; W.ball.visible = true; W.mark.visible = W.line.visible = W.ring.visible = false;
  const bt = CK.TEAMS[i.bat].players[i.st], bo = CK.TEAMS[i.bowl].players[i.bowler].bowl; G.bt = bt; G.bo = bo; G.side = bt.hand === 'R' ? 1 : -1; G.spin = CK.isSpin(bo); G.ub = !!userBats();
  const s = G.side, hx = bo.hand === 'R' ? .45 : -.45, bx = bo.hand === 'R' ? .66 : -.66; G.hx = hx; G.bx = bx;
  const st = G.st = actor(i.bat, i.st, 'bat'); st.mirror(s < 0).at(-.36 * s, 8.95, s * PI / 2); st.lift = false; st.lk = 0; st.play('face', {});
  const ns = G.ns = actor(i.bat, i.ns, 'bat'); ns.mirror(false).at(-bx * 2.5, -9.3, 0); ns.play('batIdle', {});
  const bwl = G.bwl = actor(i.bowl, i.bowler, 'bowl'); bwl.lefty = bo.hand === 'L'; G.wd = (i.bowler * 7 + CK.TEAMS[i.bowl].players[i.bowler].n.length) % 2 ? 0 : G.spin ? 1.6 : 2.6; bwl.mirror(bo.hand === 'L').at(bx, (G.spin ? -14.6 : -23) - G.wd, 0); bwl.spin = G.spin; bwl.play('stand', {});
  const wkIdx = CK.TEAMS[i.bowl].wk, wk = G.wk = actor(i.bowl, wkIdx, 'keep'); wk.at(.35 * s, G.spin ? 11.5 : 19.5, PI); wk.reach = null; wk.play('crouch', {}); wk.root.visible = !(G.ub && G.spin);   // a keeper standing up would hide the ball from you
  G.F = []; const names = CK.TEAMS[i.bowl].players.map((_, k) => k).filter(k => k !== i.bowler && k !== wkIdx);
  if (!G.nets) (G.ub ? adjustField(CK.fieldSetup(G.aiFld, s, G.spin), s) : CK.fieldSetup(G.fld, s, G.spin)).forEach((p, k) => { const a = actor(i.bowl, names[k], 'field'); a.mirror(false).at(p.x, p.z); a.face(0, CK.CZ); a.k = 16; a.reach = null; a.play('stand', {}); G.F.push({ a, x: p.x, z: p.z, hx: p.x, hz: p.z, react: p.n === 'slip' ? .24 : .33, sp: 6.6, idx: names[k], n: p.n }); });
  G.F.push({ a: bwl, x: bx, z: -6.6, hx: bx, hz: -6.6, react: .5, sp: 5.4, idx: i.bowler, bowler: true, skip: !!G.nets }); G.F.push({ a: wk, x: .35 * s, z: wk.root.position.z, hx: 0, hz: wk.root.position.z, react: .28, sp: 5.6, idx: wkIdx, keeper: true, skip: !!G.nets });
  ump.at(0, -12.4, 0).play('umpire', {}); ump.root.visible = G.ub;
  G.ball = null; G.act = null; G.out = null; G.segs = null; G.plan = null; G.aiAct = null; G.throw = null; G.queue = null; G.qLate = false; G.caught = false; G.taken = false; G.runN = 0;
  G.slow = 0; MB.zoom = 0; G.kind = null; G.pwB = null; G.pwH = null; G.smash = null; G.fall = null; G.ghostBall = null; W.ghost.visible = false; W.stars(null); G.entry = -1; G.pwDone = null; Dir.rec.clear(); CK.env.dew = !G.nets && G.m.cur === 1; { const c = clutch(); W.moodT = c ? .62 : 1; $('vig').classList.toggle('hid', !c); }
  if (!keep) { G.armed = false; G.avail = G.ub ? powerOf(i.bat, i.st, 'bat') : powerOf(i.bowl, i.bowler, 'bowl'); const ap = G.nets ? null : G.ub ? powerOf(i.bowl, i.bowler, 'bowl') : powerOf(i.bat, i.st, 'bat'); G.aiPw = ap && rnd() < (G.ub ? 1 / (6 - i.balls % 6) : .24) ? ap : null; if (G.bt.soft) { const no = x => x && ['toe', 'leg', 'face'].includes(x.id); if (no(G.aiPw)) G.aiPw = null; if (no(G.avail)) G.avail = null; }
    if (G.aiPw) { snd.zap(); Dir.voice.say('power', { p: .6 }); } else if (clutch()) Dir.voice.say('close', { p: .3 });  }
  G.phase = G.ub ? 'wait' : 'aim'; G.t = 0; G.ready = !G.ub; G.rt = 0; if (G.st) G.st.nodT = undefined; batCam(true); hud(); radar(true);
  $('bat').classList.toggle('hid', !G.ub); $('bowl').classList.toggle('hid', G.ub); $('mt').classList.add('hid'); $('ban').classList.remove('go'); $('spd').textContent = '';
  const el = $('hint'); el.classList.add('hid');
  if (G.ub && !store.get(set.auto ? 'hba' : 'hb', 0)) { el.innerHTML = fine ? (set.auto ? 'Auto timing is on. Press a direction key (Q W E, A S D, Z C) any time before the ball arrives.' : 'Press a direction key (Q W E, A S D, Z C or the arrows) just before the ball arrives, or drag with the mouse. The ring turns green at the right moment.') + '<br><b>Press Space to start</b>' : (set.auto ? 'Auto timing is on. Swipe where you want to hit it any time before the ball arrives.' : 'Swipe where you want to hit it, just before the ball arrives. The ring turns green at the right moment.') + '<br><b>Tap to start</b>'; el.classList.remove('hid'); G.hold = true; } else G.hold = false;
  if (!G.ub) { bowlUI(); aimMarks(); if (!store.get('hw', 0)) { el.innerHTML = fine ? 'Arrow keys move the target, 1 to 6 pick the delivery. Space to run in, Space again when the needle is in the green.' : 'Drag the pitch to move the target. Press Bowl, then tap when the needle is in the green.'; el.classList.remove('hid'); el.style.bottom = 'calc(200px + var(--sb))'; } } else el.style.bottom = '';
  powerUI(); G.rvNet = false; if (!G.nets && !PV.on) store.set('save', G.m); if (PV.co) { if (!PV.solo) coOwners(); if (coActive()) { PV.str = { T: 0, ac: 0 }; PV.buf = []; } else { PV.str = null; pvPassive(); } }
}
// ---------- powers ----------
function powerOf(team, idx, t) {
  const p = CK.TEAMS[team].players[idx]; if (!p) return null;
  if (G.nets) return p.pw && PW[p.pw].t === t ? { id: p.pw, pid: p.pid, team, used: false, net: true } : null;
  return (G.m.pw || []).find(x => !x.used && x.team === team && x.pid === p.pid && PW[x.id].t === t) || null;
}
const BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1L3 14h7l-2 9 12-14h-8z" fill="currentColor"/></svg>';
// the bowler waits at the top of the mark until you nod
function nod() { if (G.phase !== 'wait' || G.ready) return; G.ready = true; if (PVP()) Net.send({ t: 'nod', s: PV.seq }); G.rt = G.t; if (G.st) G.st.nodT = G.st.t; snd.tick(); nodUI(); }
function nodUI() { $('nod').classList.toggle('hid', !(G.ub && G.phase === 'wait' && !G.ready)); }
function powerUI() {
  nodUI();
  const b = $('pw'), w = $('warn'), can = G.avail && !G.avail.used && (G.ub ? ['wait', 'runup', 'flight'].includes(G.phase) && !G.act : G.phase === 'aim');
  b.classList.toggle('hid', !can); if (can) { b.className = (G.armed ? 'on ' : '') + (G.ub ? '' : 'up'); b.innerHTML = `${BOLT}<span>${PW[G.avail.id].n}<small>${G.armed ? 'Armed. Tap to cancel' : G.avail.net ? 'Tap to arm' : 'One use. Tap to arm'}</small></span>`; b.setAttribute('aria-pressed', G.armed); }
  const ap = G.aiPw && ['wait', 'aim', 'runup', 'flight'].includes(G.phase); w.classList.toggle('hid', !ap);
  if (ap) { const q = PW[G.aiPw.id], nm = nk(CK.DB[G.aiPw.pid]); w.innerHTML = `${BOLT}<span><b>${nm}: ${q.n}</b><small>${G.ub ? (G.aiPw.id === 'ghost' ? 'Watch closely. One ball is fake' : 'Defend with good timing to survive') : 'A Perfect release blocks it'}</small></span>`; }
  if (G.phase !== 'after') W.power(G.phase === 'aim' ? 0 : G.aiPw ? 0xff3b1f : G.armed || G.pwB ? 0xffa51f : 0);
}
$('revY').addEventListener('click', e => { e.stopPropagation(); snd.init(); review(true); }); $('revN').addEventListener('click', e => { e.stopPropagation(); review(false); });
$('nod').addEventListener('click', e => { e.stopPropagation(); snd.init(); nod(); });
$('pw').addEventListener('click', () => { if (G.act || !G.avail) return; snd.init(); G.armed = !G.armed; G.armed ? snd.zap() : snd.tick(); powerUI(); });
// the delivery a bowling power produces
function powerBall(id) {
  const bo = G.bo, s = G.side, rel = { x: G.hx, y: 2.2, z: -8.8 };
  if (id === 'ghost') { const del = { ...CK.deliveries(bo, s)[0] }, z = 5.6; return { del, target: { x: CK.aimFor(bo, del, z, bo.kmh, -Math.sign(del.turn) * .07), z }, kmh: bo.kmh }; }
  const del = { id: 'seam', n: '', sp: 1, swing: 0, turn: 0, d: .3 }, kmh = id === 'face' ? 147 : 153; let z = 8.6;
  if (id === 'face') { let be = 9; for (let q = -5; q < 2; q += .05) { const b = CK.makeBall(rel, { x: 0, z: q }, kmh, del, false), e = Math.abs(b.pos(b.timeAt(8.85)).y - 1.66); if (e < be) { be = e; z = q; } } }
  return { del, target: { x: CK.aimFor(bo, del, z, kmh, (id === 'face' ? -.34 : -.12) * s), z }, kmh };
}
// the batter goes down
function powerFall(id) {
  Dir.rec.mark('hit');
  const i = ctx(), inn = I(), free = inn.freehit, bn = nk(CK.TEAMS[i.bowl].players[i.bowler]), st = i.st, out = id !== 'face' || rnd() < .72, how = id === 'toe' ? 'lbw' : id === 'leg' ? 'bowled' : 'hit wicket', txt = { lbw: `lbw b ${bn}`, bowled: `b ${bn}`, 'hit wicket': `hit wicket b ${bn}` }[how];
  G.phase = 'after'; G.t = 0; G.segs = null; G.kind = 'power'; G.fall = id; G.runN = 0; G.hitWkt = id === 'face' && out; W.ring.visible = W.mark.visible = W.ghost.visible = false; W.trailOn = false;
  G.st.play(id === 'toe' ? 'fallF' : id === 'face' && !out ? 'fallB' : 'sweep', {}); G.slow = 1.1; buzz(); snd.pad(); if (id === 'face') snd.edge(); if (id === 'leg') { W.breakStumps(1, 1, 1); snd.stumps(); }
  if (id === 'face' && !out) inn.dz = { idx: st, n: 3 };
  G.out = out && !free ? { res: { runs: 0, out: { how, text: txt, idx: st } }, text: 'OUT!', sub: `${PW[id].n}! ${G.bt.n} ${txt}`, cls: 'out', at: 1.15, end: 4.2 } : { res: { runs: 0, bat: false }, text: free && out ? 'Not out' : 'Dazed!', sub: free && out ? 'Free hit' : 'Timing is harder for 3 balls', cls: 'sm', at: 1.15, end: 3.7 };
  const s = G.side; setCam([F(6, 4.8) * s, 1.6, 6.6], [F(-.2, -.3) * s, .62, 8.85], F(52, 36), true); powerUI();
}
// the shot a batting power produces
function powerShot(id, p0, v, mode) {
  const th = Math.atan2(v.x, -v.z), mk = (t, sp, e) => ({ x: Math.sin(t) * Math.cos(e) * sp, y: Math.sin(e) * sp, z: -Math.cos(t) * Math.cos(e) * sp }), p = { x: p0.x, y: Math.max(.35, p0.y), z: p0.z };
  if (id === 'heli' || id === 'moon') { const q = mk(th, 47, .92); return { v: q, sim: CK.simulate(p, q, { drag: .001, far: true }) }; }
  if (id === 'stand') { let best = null; for (let e = .24; e < .75; e += .015) { const q = mk(th, 46, e), sim = CK.simulate(p, q, { drag: .001, far: true }), k = sim.s.findIndex(a => a.r >= 92.6); if (k < 0) continue; const d = Math.abs(sim.s[k].y - 14.4); if (!best || d < best.d) best = { d, v: q, sim, k }; } best.sim.s.length = best.k + 1; return best; }
  const FF = G.F.map(f => ({ ...f, x: f.a.root.position.x, z: f.a.root.position.z })); let last;
  for (const sp of mode === 'shot' ? [36, 39, 43] : [34, 38, 44]) for (const o of [0, .08, -.08, .16, -.16, .25, -.25, .36, -.36, .5, -.5]) { const q = mk(th + o, sp, mode === 'shot' ? .58 : .03); const sim = CK.simulate(p, q); last = { v: q, sim }; if (sim.out && !CK.planFielding(sim, FF)) return last; }
  return last;
}
// run-up: batting, a long lens on the bowler then back to your view before he lets go; bowling, over his shoulder as he runs in
function runCam() {
  const q = clamp(G.t / G.run, 0, 1), p = G.bwl.root.position, cut = !!G.rc; G.rc = 0;
  if (G.ub) batView(1 - sm(q), false, 6, 8);
  else if (q < .72) { const s = Math.sign(G.bx) || 1; setCam([p.x + s * .95, 1.95, p.z - 3.3 + q * .4], [p.x * .3, 1.05, 8], F(50, 38), cut, 6, 8); } else batCam(false);
}
// the batting view from behind the batter: z = 1 is the wide wait shot, 0 is the tight shot at release
function batView(z, cut, a, b) { setCam([.12 * G.side, F(2.75, 2.5) + .55 * z, F(16.9, 16.2) + 2.6 * z], [.06 * G.side, F(.5, .9) + .1 * z, -2], F(41, 29) * (1 + .3 * z) * (clutch() ? .91 : 1), cut, a, b); }
function batCam(cut) {
  if (G.ub) batView(0, cut);
  else setCam([F(-.2, -.4) * Math.sign(G.bx), 5.4, -24.6], [0, F(.15, .5), F(5.4, 6)], F(27, 21), cut);
}

// ---------- user bowling ----------
function bowlUI() {
  const ds = G.ds = CK.deliveries(G.bo, G.side); if (G.del >= ds.length) G.del = 0;
  $('dels').innerHTML = ds.map((d, k) => `<button data-k="${k}" class="${k === G.del ? 'on' : ''}">${d.n}</button>`).join('');
  for (const b of $('flds').children) b.classList.toggle('on', b.dataset.f === G.fld); { const fl = $('flds'), ob = fl.querySelector('.on'); if (ob) fl.scrollLeft = Math.max(0, ob.offsetLeft - fl.offsetLeft - fl.clientWidth / 2 + ob.offsetWidth / 2); }
}
function aimMarks() {
  const d = G.ds[G.del]; W.mark.visible = W.line.visible = true; W.mark.position.set(G.tgt.x, .03, G.tgt.z);
  const b = CK.makeBall({ x: G.hx, y: 2.2, z: -8.8 }, G.tgt, G.bo.kmh * d.sp, d, G.spin), L = Math.max(.1, 10.06 - G.tgt.z), dx = b.s.x - G.tgt.x;
  W.line.scale.y = Math.hypot(L, dx); W.line.position.set(G.tgt.x + dx / 2, .025, G.tgt.z + L / 2); W.line.rotation.set(-PI / 2, Math.atan2(-dx, -L) , 0);
  $('spd').textContent = CK.lengthName(G.tgt.z, G.spin);
}
function pressBowl() { if (G.phase !== 'aim') return; if (PVP() && !pvGot('nod')) return toast(`Waiting for ${PV.opp} to get ready`); store.set('hw', 1); $('hint').classList.add('hid'); $('bowl').classList.add('hid'); startRun(); const w = zone(); $('mt').classList.remove('hid'); const z = $('mt').querySelector('.z'), p = $('mt').querySelector('.p'); z.style.left = (w.c - w.w) * 100 + '%'; z.style.width = w.w * 200 + '%'; p.style.left = (w.c - w.w * .3) * 100 + '%'; p.style.width = w.w * 60 + '%'; G.tap = null; if (PVP()) Net.send({ t: 'run', s: PV.seq, del: G.del, tgt: { x: G.tgt.x, z: G.tgt.z } }); $('mt').querySelector('p').textContent = 'Tap in the green'; }
const zone = () => ({ c: .84, w: (.05 + .055 * G.bo.acc) * (!G.spin && G.tgt.z > 8 ? .6 : 1) });
function tapRelease() { if (G.tap != null || G.t < 0) return; const m = G.t / G.run; G.tap = m; const { c, w } = zone(), a = Math.abs(m - c), p = $('mt').querySelector('p'); snd.tick(); p.textContent = m > .96 ? 'No ball!' : a < w * .3 ? 'Perfect' : a < w ? 'Good' : m < c ? 'Too early' : 'Too late'; }

// ---------- the ball ----------
function startRun() {
  G.rc = 1; if (G.m && Math.random() < .2) Dir.voice.runIn();
  G.phase = 'runup'; powerUI(); G.run = G.spin ? 1.5 : 2.0; G.z0 = G.spin ? -14.6 : -22; G.wt = (G.wd || 0) / 1.45; G.t = -G.wt; if (G.wt) G.bwl.play('walk', {}); else { G.bwl.play('bowl', {}); G.bwl.u = -G.run; }
  for (const f of G.F) if (!f.bowler && !f.keeper) f.a.play('ready', {});
  if (G.ub && !PVP()) { const lv = CK.levelBowl(set.bowl), c = G.nets ? { ballsLeft: 60, acc: lv.acc } : { ballsLeft: ballsLeft(), acc: lv.acc }; G.next = G.aiPw ? powerBall(G.aiPw.id) : CK.aiDelivery(G.bo, G.side, c); }
}
function release() {
  if (PVP() && G.ub) { if (!pvGot('rel')) { G.bwl.u = 0; return; } const m = PV.inbox.rel, d = CK.deliveries(G.bo, G.side)[m.del] || CK.deliveries(G.bo, G.side)[0]; G.next = { del: d, target: m.target, kmh: m.kmh }; }
  G.padChk = undefined; G.lbw = null;
  const rel = { x: G.hx, y: 2.2, z: -8.8 }; G.nb = PVP() && G.ub ? !!PV.inbox.rel.nb : false;
  if (!G.ub) {
    const d = G.ds[G.del], { c, w } = zone(), m = G.tap, a = m == null ? .4 : Math.abs(m - c), e = Math.max(0, a - w), acc = G.bo.acc; let x = G.tgt.x, z = G.tgt.z;
    x += CK.gauss((1 - acc) * .11 + e * 1.5); z += CK.gauss((1 - acc) * .5 + e * 4) + (m != null && m < c ? 1 : -1) * e * rnd(4, 12);
    G.nb = m != null ? m > .96 : rnd() < .25; G.next = { del: d, target: { x: clamp(x, -1.7, 1.7), z: clamp(z, -4.5, 8.95) }, kmh: G.bo.kmh * d.sp * rnd(.98, 1.02) }; G.bonus = a < w * .3 ? .09 : a < w ? 0 : -.08; G.tapOk = a < w; G.tapPerf = a < w * .3; $('mt').classList.add('hid'); W.mark.visible = W.line.visible = false;
  }
  const bp = G.ub ? G.aiPw : G.armed ? G.avail : null;
  if (bp) { bp.used = true; if (G.ub || G.tapOk) { G.pwB = { id: bp.id, perf: !G.ub && G.tapPerf }; G.next = powerBall(bp.id); } else toast('Missed the green. Power wasted'); }
  const n = G.next; G.ball = CK.makeBall(rel, n.target, n.kmh, n.del, G.spin); G.ball.bonus = G.ub ? 0 : G.bonus; G.ts = (G.ub ? CK.levelBowl(PVP() ? 6 : set.bowl, PVP()).time : .55) * (G.spin ? 1.32 : 1); G.tB = 0; G.phase = 'flight'; G.t = 0; W.trailOn = true; W.trailScale = 1; G.st.lift = true; G.bounced = false;
  G.kmh = Math.round(n.kmh); bigScreen(); $('spd').innerHTML = Math.round(n.kmh) + ' km/h' + (G.nb ? '<br>No ball' : ''); G.autoErr = CK.gauss(CK.levelBowl(PVP() ? 6 : set.bowl, PVP()).auto * (dazed() ? 1.5 : 1) * (G.pwB && G.pwB.id === 'ghost' ? 1.9 : 1));
  if (PVP()) { if (!G.ub) return pvRemote(); PV.str = { T: 0, ac: 0 }; }
  if (G.pwB) { W.power(G.ub ? 0xff3b1f : 0xffa51f); W.trailScale = 1.6; if (G.pwB.id === 'ghost') G.ghostBall = CK.makeBall(rel, { x: n.target.x + .12 * G.side, z: n.target.z - .7 }, n.kmh * 1.1, { swing: 0, turn: -(n.del.turn || 0) * 1.5 }, true); }
  if (!G.ub) { const i = I(), lv = CK.levelBat(set.bat); const a = CK.aiBat(G.ball, { batter: G.bt, side: G.side, ballsLeft: ballsLeft(), wktsLeft: 10 - i.wk, need: need(), hist: i.hist, skill: lv.skill, fielders: G.F.map(f => ({ x: f.hx, z: f.hz })), par: CK.par(G.m), care: CK.care(G.m) }); if (i.freehit && a.mode !== 'shot') a.mode = 'shot'; if (!a.leave) G.aiAct = a; if (G.aiAct && dazed()) G.aiAct.err *= 1.7; if (G.aiAct) G.aiAct.err *= 1 - .16 * formOf();
    if (G.pwB) { const safe = G.pwB.safe = rnd() < (G.pwB.perf ? .1 : .28); if (G.pwB.id !== 'ghost') G.aiAct = safe ? { theta: 0, mode: 'defend', err: 0 } : null; else if (!safe) G.aiAct = { theta: rnd(-.8, .8), mode: 'drive', err: rnd() < .5 ? -.3 : .24 }; }
    if (G.aiPw) { G.aiPw.used = true; if (G.tapPerf) toast('Perfect ball! Power blocked'); else if (!G.pwB || G.pwB.safe) { const good = rnd() < .78; G.pwH = { id: G.aiPw.id }; G.aiAct = { theta: rnd(-1.1, 1.1), mode: 'shot', err: good ? CK.gauss(.02) : (rnd() < .5 ? -1 : 1) * .13 }; } } }
  powerUI();
}
const dazed = () => !G.nets && I().dz && I().dz.n > 0 && I().dz.idx === I().st;
const MISSZ = 9.25;
function swing(theta, mode, err) {
  const b = G.ball, side = G.side, st = G.st; const now = G.tB, rem = (b.tc - now) / G.ts;
  const win = CK.windows(G.bt, mode, (G.ub ? CK.levelBowl(set.bowl, PVP()).win : 1) * (G.ub && dazed() ? .62 : 1) * (G.ub ? 1 + .13 * formOf() : 1));
  if (G.ub && G.armed && G.avail) { G.avail.used = !G.avail.net; G.pwH = { id: G.avail.id }; if (mode === 'defend') mode = 'shot'; }
  G.act = { theta, mode, err, win, hitAt: Math.max(b.tc, now + .06 * G.ts) };
  const p = b.pos(G.act.hitAt), rel = Math.atan2(Math.sin(theta), Math.cos(theta)) * side * 180 / PI; let type;
  if (mode === 'defend') type = 'block'; else if (Math.abs(rel) < 55) type = mode === 'shot' ? 'loft' : p.y > .85 ? 'punch' : 'drive'; else if (rel >= 55) type = rel > 140 ? 'glance' : p.y > .3 ? 'cut' : 'drive'; else type = rel < -138 ? 'glance' : p.y > .5 ? 'pull' : G.spin ? 'sweep' : mode === 'shot' ? 'pull' : 'glance';
  // auto footwork: move across so the ball is in reach
  const wantZ = { pull: .34, sweep: .34, cut: .78, glance: .22 }[type] || .34; let zm = (p.x - st.root.position.x) * side; const shift = clamp(zm - wantZ, -.4, .55); G.shift = { x0: st.root.position.x, x1: st.root.position.x + shift * side, t: 0 };
  zm -= shift; const c = [clamp(st.root.position.z - p.z, -.1, .62), clamp(p.y, .12, 1.35), clamp(zm, .05, 1.1)], h = [Math.cos(theta), Math.sin(theta) * side];
  const Tc = clamp(rem > 0 ? rem : .06, .06, Math.abs(err) > win.B ? .13 : .3); st.sw = { P: Actors.shotPose(type, c, h), T: Tc, from: st.cur || Actors.PO.stance }; if (G.pwH) { if (G.pwH.id !== 's360') st.sw.P = Actors.shotPose('loft', c, h); st.sw.heli = G.pwH.id === 'heli'; } st.play('swing', {}); powerUI();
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
  const pb = G.pwB; let note = '';
  if (pb && pb.id !== 'ghost') { const good = a.res.kind === 'hit' && (a.res.band === 'P' || a.res.band === 'G'); if (G.ub) pb.safe = a.mode === 'defend' ? good : a.res.label === 'Perfect'; if (pb.safe) { note = G.ub ? 'Survived!' : ''; if (G.ub) Dir.voice.say('survive', { pri: 2 }); } else a.res = { kind: 'miss', label: good ? 'Should have defended' : a.res.label }; }
  let pw = null; if (G.pwH) { if (a.res.kind === 'hit' && (a.res.band === 'P' || a.res.band === 'G')) { pw = G.pwH.id; if (!G.ub) note = PW[pw].n + '!'; } else { note = G.ub ? a.res.label + '. Power wasted' : 'Power mistimed'; } }
  if (note) toast(note); else if (G.ub) feedback(a.res.label);
  if (G.nets) { G.nets.n++; if (a.res.label === 'Perfect') G.nets.perf++; }
  if (a.res.kind === 'miss') return false;
  if (a.res.kind === 'chop') { snd.edge(); a.chop = true; return false; }
  a.res.kind === 'edge' ? snd.edge() : snd.bat(a.res.q); if (a.res.q > .9) buzz(); if (pw || (a.res.q > .85 && a.mode === 'shot')) MB.zoom = pw ? .11 : .07; planHit(p, a.res.v, pw); return true;
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate(18); } catch (e) { } };
function planHit(p0, v, pw) {
  Dir.rec.mark('hit'); G.pwDone = pw || null;
  let ps = null; if (pw) { ps = powerShot(pw, p0, v, G.act.mode); v = ps.v; G.slow = .5; W.power(0xff8a1f); snd.smash(); } W.ghost.visible = false;
  const i = ctx(), free = !G.nets && I().freehit; G.phase = 'after'; G.t = 0; W.trailOn = true; W.trailScale = pw ? 3.4 : 1.5; W.ring.visible = W.mark.visible = false;
  const segs = G.segs = [{ t0: 0, sim: ps ? ps.sim : CK.simulate(p0, v) }], evs = G.evs = []; let fin = null; const FF = G.F.map(f => ({ ...f })); FF.forEach((f, k) => { f.k = k; f.x = f.a.root.position.x; f.z = f.a.root.position.z; if (f.bowler) f.z = Math.max(f.z, -8); });
  if (ps && ps.sim.out) fin = { k: 'bdy', six: ps.sim.out.six, t: ps.sim.s[ps.sim.out.i].t };
  for (let n = 0; n < 4 && !fin; n++) {
    const s = segs[segs.length - 1], pl = CK.planFielding(s.sim, FF); if (!pl) { if (s.sim.out) fin = { k: 'bdy', six: s.sim.out.six, t: s.t0 + s.sim.s[s.sim.out.i].t }; else fin = { k: 'stop', t: s.t0 + s.sim.s[s.sim.s.length - 1].t }; break; }
    const q = s.sim.s[pl.k], t = s.t0 + pl.t; const ok = rnd() < pl.p; evs.push({ t, t0: s.t0, f: pl.idx, x: q.x, z: q.z, y: q.y, dive: pl.dive, ok, c: pl.catch });
    if (ok) { fin = { k: pl.catch ? 'catch' : 'field', t, f: pl.idx, x: q.x, z: q.z, y: q.y }; break; }
    const q2 = s.sim.s[Math.min(pl.k + 1, s.sim.s.length - 1)], vx = (q2.x - q.x) * 60, vz = (q2.z - q.z) * 60, k = pl.catch ? .18 : .62; segs.push({ t0: t, sim: CK.simulate({ x: q.x, y: Math.max(.05, q.y * .9), z: q.z }, { x: vx * k + CK.gauss(1.4), y: pl.catch ? rnd(.5, 2.4) : 1, z: vz * k + CK.gauss(1.4) }) });
    FF.forEach(f => { const d = Math.hypot(q.x - f.x, q.z - f.z), mv = Math.min(d, Math.max(0, pl.t - f.react) * f.sp); if (d > .1) { f.x += (q.x - f.x) / d * mv; f.z += (q.z - f.z) / d * mv; } f.react = f.k === pl.idx ? .75 : .12; });
  }
  G.fin = fin || (fin = { k: 'stop', t: 4 }); if (!G.nets && !pw) { const up = segs[0].sim.s.findIndex(q => q.b > 0) / 60; if (up > 1.35 || up < 0) Dir.voice.say('up', { p: .7, pri: 1.4 }); } const carry = segs[0].sim.carry, st = i.st;
  const out = (how, text) => ({ how, text, idx: st }), sn = idx => nk(CK.TEAMS[i.bowl].players[idx]), bn = nk(CK.TEAMS[i.bowl].players[i.bowler]);
  let o;
  if (G.nets) { const s6 = fin.k === 'bdy'; o = { res: null, text: s6 ? (fin.six ? 'SIX!' : 'FOUR!') : Math.round(carry) + ' m', sub: s6 && fin.six ? Math.round(carry) + ' m' : '', cls: s6 ? (fin.six ? 'six' : 'four') : 'sm', at: Math.min(fin.t, 2.6), end: Math.min(fin.t, 2.6) + 1.1 }; if (fin.k === 'bdy' && fin.six) G.nets.best = Math.max(G.nets.best, Math.round(carry)); }
  else if (fin.k === 'bdy') { G.runN = .55; o = { res: { runs: fin.six ? 6 : 4, bat: true, four: !fin.six, six: fin.six }, text: fin.six ? 'SIX!' : 'FOUR!', sub: fin.six ? Math.round(carry) + ' metres' : '', cls: fin.six ? 'six' : 'four', at: fin.t, end: fin.t + 2 }; }
  else if (fin.k === 'catch') { if (G.nb || free) { G.runN = 0; o = { res: { runs: 0, bat: true }, text: G.nb ? 'No ball' : 'Free hit', sub: 'Caught, not out', cls: 'sm', at: fin.t + .2, end: fin.t + 1.5 }; } else { G.runN = .6; const f = G.F[fin.f], c = f.bowler; o = { res: { runs: 0, out: out('caught', c ? `c & b ${bn}` : `c ${sn(f.idx)} b ${bn}`) }, text: 'OUT!', sub: c ? `${G.bt.n} c & b ${bn}` : `${G.bt.n} c ${sn(f.idx)} b ${bn}`, cls: 'out', at: fin.t + .1, end: fin.t + 2.5 }; G.caught = true; } }
  else { const end = fin.z > 0 ? 1 : -1, td = Math.hypot(fin.x || 0, (fin.z || 0) - 10 * end); let r = G.act.mode === 'defend' && rnd() < .82 ? { n: 0, tb: fin.t + .8 } : CK.runsFor(fin.t, td, need() != null && need() > ballsLeft() * 1.8 ? .6 : .28); const close = G.F[fin.f] && G.F[fin.f].keeper && fin.t < 1; if (close) r = { n: 0, tb: fin.t + .5 };
    let runs = r.n, ro = false; if (r.risk) { setTimeout(() => G.phase === 'after' && Dir.voice.say('risky', { p: .8, pri: 1.4 }), 900); if (rnd() < r.risk.p) ro = true; else runs++; } G.runN = runs + (ro ? .84 : 0); const arr = fin.t + .6 + td / 25; G.throw = runs > 0 || ro || fin.t > 1.4 ? { t0: fin.t + .55, t1: arr, end, ro } : null; const done = Math.max(runs * CK.RUN_T + .35, G.throw ? arr + .15 : fin.t + .35);
    const ns = i.ns, who = ro ? (rnd() < .5 ? st : ns) : 0; o = { res: { runs, bat: true, out: ro ? { how: 'run out', text: `run out (${fin.f != null ? sn(G.F[fin.f].idx) : ''})`, idx: who } : null }, text: ro ? 'OUT!' : runs ? runs + (runs > 1 ? ' runs' : ' run') : 'No run', sub: ro ? CK.TEAMS[i.bat].players[who].n + ' run out' : evs.some(e => !e.ok && e.c) ? 'Dropped!' : '', cls: ro ? 'out' : 'sm', at: ro ? arr : done - .1, end: done + (ro ? 2.2 : .65) }; }
  if (pw && fin.k === 'bdy') { const S = ps.sim.s, at = r => { const q = S.find(a => a.r >= r) || S[S.length - 1]; return q; };
    if (pw === 'heli' || pw === 'moon') Object.assign(o, { sub: `${PW[pw].n}! Out of the stadium`, at: at(119).t, end: at(119).t + 2.4 });
    else if (pw === 'stand') { const q = S[S.length - 1]; G.smash = { t: q.t, x: q.x, y: q.y, z: q.z }; Object.assign(o, { sub: 'Stand Breaker! Board smashed', at: q.t + .6, end: q.t + 3 }); }
    else o.sub = '360! Nobody near it'; }
  { const P = segs[0].sim.s, q = P.find(a => Math.hypot(a.x, a.z - CK.CZ) > 14) || P[P.length - 1], dx = q.x * G.side, dz = q.z - CK.CZ; o.dir = Math.abs(dx) < Math.abs(dz) * .32 && dz < 0 ? 'str' : dx > 0 ? 'off' : 'leg'; }
  powerUI(); if (o.res && G.nb) { o.res.noball = true; o.sub = (o.sub ? o.sub + ', ' : '') + 'no ball, free hit next'; } G.out = o;
  // camera
  const fwd = v.z <= 2; const base = fwd ? [0, 6, 20] : [0, 6.5, -19]; G.cam = { base, cut: G.ub !== fwd, v0: Math.hypot(v.x, v.z) };
}
// ---------- LBW: appeal, umpire, review ----------
function appeal() {
  const tr = CK.lbwTrack(G.ball, G.side, !!G.act), p = tr.out ? (tr.uc ? .6 : .86) : (tr.close ? .2 : .05); tr.ump = Math.random() < p; G.lbw = tr; finishNoHit(tr.ump ? 'lbw' : 'appeal');
}
const revs = () => { const i = I(); return i.rv || (i.rv = { bat: 2, bowl: 2 }); };
function decide() {
  const L = G.lbw, out = L.ump, i = I(); L.dec = true; ump.play(out ? 'sigOut' : 'shake', {}); if (!out) W.board('NOT OUT', '#16324f', '#fff');
  const side = out ? 'bat' : 'bowl', left = revs()[side]; L.side = side; if (!left || G.nets) return;
  const user = (side === 'bat') === !!G.ub, team = side === 'bat' ? i.bat : i.bowl;
  if (PVP() && !user) { Net.send({ t: 'rvq', s: PV.seq, out, left }); G.phase = 'review'; G.rvT = 0; G.rvAI = false; G.rvNet = true; return; }
  if (user) { G.phase = 'review'; G.rvT = 0; G.rvAI = false; const r = $('rev'); r.querySelector('b').textContent = out ? 'Given OUT · LBW' : 'Not out'; r.querySelector('span').textContent = `${left} review${left > 1 ? 's' : ''} left`; $('revN').textContent = out ? 'Walk off' : 'Carry on'; r.classList.remove('hid'); return; }
  const wrong = L.out !== out, want = Math.random() < (wrong ? (side === 'bat' ? .75 : .6) : (side === 'bat' ? .18 : .1));
  if (want) { G.phase = 'review'; G.rvT = 0; G.rvAI = true; toast(team + ' review!'); }
}
function review(yes) { $('rev').classList.add('hid'); if (PV.rvq) { PV.rvq = null; Net.send({ t: 'rva', s: PV.seq, yes: !!yes }); return; } if (G.phase !== 'review') return; if (yes) startDRS(); else G.phase = 'after'; }
function startDRS() {
  const L = G.lbw, i = I(); $('rev').classList.add('hid'); revs()[L.side]--; L.rev = true; Dir.voice.say('hang', { pri: 3 }); if (PV.on) Net.send({ t: 'drs', s: PV.seq, L, mk: G.ball && G.next ? pvClone({ r: { x: G.hx, y: 2.2, z: -8.8 }, t: G.next.target, k: G.next.kmh, d: G.next.del, s: G.spin }) : null });
  Dir.play([Dir.S.drs(L, G.ball)], () => {
    const fin = L.uc ? L.ump : L.out; if (L.uc) revs()[L.side]++; const t0 = G.out.at;
    if (fin !== L.ump) { G.quietPad = true; finishNoHit(fin ? 'lbw' : 'appeal'); G.quietPad = false; if (fin) { G.out.sub = 'Overturned on review'; } else G.out.sub = 'Overturned on review'; }
    else if (L.uc) G.out.sub = "Umpire's call. Review kept"; else G.out.sub = fin ? 'Review lost. Still out' : 'Review lost. Still not out';
    G.lbw.dec = true; G.phase = 'after'; G.t = t0; ump.play(fin ? 'sigOut' : 'stand', {});
  });
}
function finishNoHit(kind) {
  const i = ctx(), b = G.ball, bn = nk(CK.TEAMS[i.bowl].players[i.bowler]), chop = G.act && G.act.chop, free = !G.nets && (I().freehit || G.nb); G.phase = 'after'; G.t = 0; G.segs = null; G.kind = kind; W.ring.visible = W.mark.visible = false; const st = i.st; let o; G.runN = 0;
  if (G.nets) { o = { res: null, text: kind === 'wide' ? 'Wide' : kind === 'bowled' || kind === 'lbw' ? 'Bowled!' : 'Missed', sub: '', cls: kind === 'bowled' || kind === 'lbw' ? 'out' : 'sm', at: .1, end: 1.3 }; }
  else if ((kind === 'bowled' || kind === 'lbw') && !free) o = { res: { runs: 0, out: { how: kind, text: kind === 'lbw' ? `lbw b ${bn}` : `b ${bn}`, idx: st } }, text: 'OUT!', sub: `${G.bt.n} ${kind === 'lbw' ? 'lbw ' : chop ? 'chopped on, ' : ''}b ${bn}`, cls: 'out', at: kind === 'lbw' ? 1.0 : .12, end: kind === 'lbw' ? 3 : 2.5 };
  else if (kind === 'appeal') o = { res: { runs: 0, bat: false }, text: 'Not out', sub: 'Big shout for LBW', cls: 'sm', at: 1.0, end: 2.0 };
  else if (kind === 'wide') o = { res: { runs: 0, wide: true }, text: 'Wide', sub: '', cls: 'sm', at: .55, end: 1.6 };
  else o = { res: { runs: 0, bat: false }, text: free && kind === 'bowled' ? 'Not out' : 'No run', sub: free && kind === 'bowled' ? 'Free hit' : '', cls: 'sm', at: .5, end: 1.25 };
  if (o.res && G.nb && !o.res.wide) { o.res.noball = true; o.text = 'No ball'; o.sub = 'Free hit next'; } if (o.cls === 'out' && G.pwB && G.pwB.id === 'ghost') o.sub = 'Ghost Ball! ' + o.sub; W.ghost.visible = false; G.out = o; powerUI();
  if (kind === 'bowled') { W.breakStumps(1, 1, 1); snd.stumps(); G.wk.play('celebrate', {}); } if ((kind === 'lbw' || kind === 'appeal') && !G.quietPad) { snd.pad(); G.bwl.play('appeal', {}); G.wk.play('appeal', {}); } if (kind === 'appeal') G.kind = 'lbw';
}
function announce() {
  const o = G.out; o.done = true; if (PV.on && PV.str) Net.send({ t: 'res', s: PV.seq, T: PV.str.T, o: { res: o.res, text: o.text, sub: o.sub, cls: o.cls, at: o.at, end: o.end }, b: pvClone({ mk: G.ball && G.next ? { r: { x: G.hx, y: 2.2, z: -8.8 }, t: G.next.target, k: G.next.kmh, d: G.next.del, s: G.spin, bonus: G.ball.bonus } : null, fin: G.fin, throw: G.throw, kind: G.kind, pwDone: G.pwDone }) }); Dir.rec.mark('ann'); const i = ctx(), yours = G.ub, big = o.cls === 'six' || o.cls === 'four' || o.cls === 'out';
  if (o.res) { if (!G.nets) { const inn = I(); inn.hist.push({ id: G.ball.del.id, z: G.ball.target.z, x: G.ball.target.x }); if (inn.hist.length > 8) inn.hist.shift(); if (inn.over.length && inn.ovEnd) { inn.over = []; } inn.ovEnd = false; const wasSt = inn.st, bb = inn.b[wasSt], was = inn.b.map(x => x.in), r0 = bb.r, f0 = formOf(); o.ev = CK.applyBall(G.m, o.res); if (inn.dz && inn.dz.n > 0 && inn.dz.idx === wasSt && G.kind !== 'power' && !o.res.wide) inn.dz.n--;
      inn.b.forEach((x, k) => { if (x.in && !was[k] && ['msdhoni', 'viratkohli', 'rohitsharma'].includes(CK.TEAMS[inn.bat].players[k].pid)) G.entry = k; });
      if (!o.res.wide) { if (o.res.four || o.res.six) { bb.hot = (bb.hot || 0) + 1; bb.dot = 0; } else if (!o.res.runs) { bb.dot = (bb.dot || 0) + 1; bb.hot = 0; } else { bb.dot = 0; bb.hot = Math.max(0, (bb.hot || 0) - 1); } }
      o.fifty = r0 < 50 && bb.r >= 50; o.hot = bb.hot === 2 && f0 < 1 && !bb.out; o.press = bb.dot === 2 && !bb.out; if (o.ev.over) inn.ovEnd = true; hud(); } }
  const el = $('ban'); el.className = big ? '' : 'sm'; const tm = CK.TEAMS[i.bat]; el.style.setProperty('--bg', o.cls === 'out' ? '#ff5a3c' : big ? tm.main : '#0c1330e8'); el.style.setProperty('--fg', big && o.cls !== 'out' ? tm.ink : '#fff'); el.querySelector('b').textContent = o.text; el.querySelector('span').textContent = o.sub || ''; void el.offsetWidth; el.classList.add('go');
  if (o.cls === 'six' || o.cls === 'four') { W.cheer = o.cls === 'six' ? 1.15 : .9; snd.roar(o.cls === 'six'); W.board(o.cls === 'six' ? 'SIX   SIX   SIX' : 'FOUR   FOUR', tm.main, tm.ink); ump.play(o.cls === 'six' ? 'sigSix' : 'sigFour', {}); if (o.cls === 'six') { const b = W.ball.position; W.burst(b.x * .9, b.y + 2, b.z * .9, 1); } G.st.play('batCheer', {}); }
  else if (o.cls === 'out') { W.cheer = yours ? .35 : 1; yours && !G.nets ? snd.groan() : snd.wkt(); W.board('OUT!   OUT!', '#ff5a3c', '#fff'); ump.play('sigOut', {}); for (const f of G.F) if (!f.keeper || G.kind !== 'lbw') f.a.reach = null, f.a.play('celebrate', {}); if (G.kind !== 'power') G.st.play('batIdle', {}); if (o.res && o.res.out && o.res.out.how === 'run out') { W.breakStumps(G.throw.end > 0 ? 1 : 0, 0, 1); snd.stumps(); } }
  else if (o.res && o.res.wide) ump.play('sigWide', {});
  if (big) W.screen({ big: o.text, sub: o.sub, bg: o.cls === 'out' ? '#d7361a' : tm.main, fg: o.cls === 'out' ? '#fff' : tm.ink });
  if (o.res && o.dir && o.res.bat && o.res.runs > 0 && !o.res.out) { const z = G.m.zl || (G.m.zl = []); z.push({ inn: G.m.cur, d: o.dir, r: o.res.runs, b: o.cls === 'six' || o.cls === 'four' }); if (z.length > 40) z.shift(); }
  if (o.res) { talk(o); const home = (yours && (o.cls === 'six' || o.cls === 'four')) || (!yours && o.cls === 'out'); if (home && Math.random() < .7) setTimeout(() => snd.dhol(2), 500); if (yours && o.cls === 'out') snd.hush(2.4); }
  if (!G.nets) { store.set('save', G.m); if (G.m.done && G.m.season) Lg.record(G.m); }
}
// what the commentators say about it
// one commentator calls what's coming this over; the payoff (or the teasing) comes once it's settled
function predOver() {
  const p = G.pred; if (p) { G.pred = null; if (p.inn === G.m.cur) G.predQ = p.t === 'dot' && p.r <= 5 ? ['py.' + p.w] : ['pn.' + (p.w === 'm' ? 'h' : 'm'), ...(Math.random() < .5 ? ['pe.' + p.w] : [])]; }
  if (!set.voice || G.nets || !G.m || G.m.done || Math.random() > .3 || ballsLeft() < 6) return;
  const t = Math.random() < .4 ? 'wk' : Math.random() < .67 ? 'bd' : 'dot', w = Math.random() < .5 ? 'm' : 'h';
  if (Dir.voice.line('pr.' + t + '.' + w, { pri: .5 })) G.pred = { t, w, r: 0, inn: G.m.cur };
}
// where the batting side has been scoring lately: 'leg', 'off', 'deep' (lots in the air to the rope) or null
function zoneBias() { const z = (G.m && G.m.zl || []).filter(x => x.inn === G.m.cur).slice(-12); if (z.length < 5) return null; const sum = d => z.filter(x => x.d === d).reduce((s, x) => s + x.r, 0), tot = z.reduce((s, x) => s + x.r, 0), L = sum('leg'), O = sum('off'), B = z.filter(x => x.b).length;
  return L >= tot * .62 ? 'leg' : O >= tot * .62 ? 'off' : B >= z.length * .55 ? 'deep' : null; }
// the AI captain's field for this over: base plan from the match situation, then moves fielders to where you've been scoring
function aiField(i) { const tot = G.m.overs * 6, bl = ballsLeft(), bo = CK.TEAMS[i.bowl].players[i.bowler], spin = bo && bo.bowl && bo.bowl.k !== 'fast';
  let f = i.runs > 11 * (i.balls / 6 + .01) ? 'defend' : i.balls === 0 || i.wk >= 4 ? 'attack' : 'normal';
  if (bl <= Math.max(6, tot * .2) && i.balls > 0) f = 'death'; else if (spin && f === 'attack' && Math.random() < .5) f = 'web';
  const zb = zoneBias(), lv = set.bowl || 5; G.aiAdj = null;
  if (zb && i.bat === G.m.you && !PVP() && Math.random() < .35 + lv * .07) { if (zb === 'deep') f = 'death'; else { if (zb === 'off' && f !== 'death' && f !== 'web' && Math.random() < .4) f = 'offtrap'; G.aiAdj = { z: zb, n: lv >= 7 ? 3 : lv >= 4 ? 2 : 1 }; } G.aiNote = zb; } else G.aiNote = null;
  return f; }
// fielders the AI moves into your favourite area (right-hander's coordinates; mirrored for left-handers)
const ADJ = { leg: [[-49, -18, 'deep midwicket'], [-53, 10, 'deep square'], [-25, 2, 'midwicket']], off: [[47, -24, 'deep cover'], [48, 14, 'deep point'], [22, -6, 'cover']] };
function adjustField(pos, s) { const a = G.aiAdj; if (!a) return pos; const want = ADJ[a.z].filter(([x, z]) => !pos.some(p => Math.hypot(p.x - x * s, p.z - z) < 9)).slice(0, a.n); if (!want.length) { G.aiAdj = null; return pos; }
  // take fielders from the side he isn't using (never the slip or close catchers)
  const away = pos.map((p, k) => ({ p, k })).filter(({ p }) => (a.z === 'leg' ? p.x * s > 4 : p.x * s < -4) && !['slip', 'silly point', 'short leg', 'leg slip'].includes(p.n)).sort((u, v) => Math.abs(v.p.x) - Math.abs(u.p.x));
  want.forEach(([x, z, n], j) => { const t = away[j]; if (t) pos[t.k] = { x: x * s, z, n }; }); G.aiAdj.moved = want.slice(0, Math.min(want.length, away.length)).map(w => w[2]); return pos; }
function fieldNote() { const a = G.aiAdj, el = $('ftoast'); if (!el || !G.ub || G.nets) return; const nm = CK.FIELDS[G.aiFld] && CK.FIELDS[G.aiFld].n;
  if (a && a.moved && a.moved.length) { el.innerHTML = `Field change<small>${a.moved.join(', ')} moved</small>`; const w = Math.random() < .5 ? 'm' : 'h'; setTimeout(() => Dir.voice.line('fc.' + a.z + '.' + w, { pri: .7 }), 700); }
  else if (G.aiNote === 'deep' && G.aiFld === 'death') { el.innerHTML = `Field change<small>Everyone back on the rope</small>`; const w = Math.random() < .5 ? 'm' : 'h'; setTimeout(() => Dir.voice.line('fc.deep.' + w, { pri: .7 }), 700); }
  else if (['offtrap', 'web', 'death', 'legtrap'].includes(G.aiFld) && G.lastAiF !== G.aiFld) el.innerHTML = `Field<small>${nm}</small>`; else return;
  G.lastAiF = G.aiFld; el.classList.add('on'); clearTimeout(fieldNote.t); fieldNote.t = setTimeout(() => el.classList.remove('on'), 2800); }
function predCheck(r) { const p = G.pred; if (!p || p.inn !== G.m.cur) return; p.r += (r.runs || 0) + (r.wide || r.noball ? 1 : 0); if ((p.t === 'wk' && r.out) || (p.t === 'bd' && (r.four || r.six))) { G.pred = null; G.predQ = ['py.' + p.w]; } else if (p.t === 'dot' && (r.four || r.six)) { G.pred = null; G.predQ = ['pn.' + (p.w === 'm' ? 'h' : 'm')]; } }
// lower-third card as a batter walks off: how out, runs, balls, boundaries, strike rate
function showOut(idx) {
  const i = I(), b = i.b[idx], p = CK.TEAMS[i.bat].players[idx], tm = CK.TEAMS[i.bat], el = $('woc'); if (!b || !p || !el) return; clearTimeout(showOut.t);
  el.innerHTML = `<div class="wt" style="background:${tm.main};color:${tm.ink}">${BADGE[i.bat]}<b>${p.n}</b></div><div class="wb"><em>${b.out || 'out'}</em><div class="ws"><span><b>${b.r}</b><small>(${b.b})</small></span><span>4s <b>${b.f}</b></span><span>6s <b>${b.s}</b></span><span>SR <b>${b.b ? (b.r / b.b * 100).toFixed(1) : '0.0'}</b></span></div></div>`;
  showOut.t = setTimeout(() => { el.className = 'on'; showOut.t = setTimeout(() => el.className = '', 5200); }, 1100);
}
function talk(o) {
  if (G.lbw && G.lbw.dec && o.res && !o.res.out && Dir.voice.line(Math.random() < .6 ? 'tb.h' : 'tb.m', { pri: 2 })) return;
  const say = Dir.voice.say, r = o.res, was = G.lastTalk, now = r.out ? 'w' : r.six ? 's' : r.four ? 'f' : '.'; if (!r.wide && !r.noball) G.lastTalk = now; const twice = was === now;
  if (r.out) showOut(r.out.idx);
  // a hat-trick needs the same bowler's wickets on consecutive deliveries (run-outs don't count)
  { const ii = I(), hs = G.m.hs || (G.m.hs = {}), bk = G.m.cur + ':' + ii.bowler; if (!r.wide && !r.noball) hs[bk] = r.out && r.out.how !== 'run out' ? (hs[bk] || 0) + 1 : 0; if (r.out) { const n = hs[bk] || 0; if (n === 2 && Math.random() < .85) return say('hat', { pri: 3 }); if (n === 3) return say('hat3', { pri: 3 }); if (n >= 4) return say('hatx', { pri: 3 }); } }
  predCheck(r);
  if (r.out) { const b = I().b[r.out.idx]; return say(G.kind === 'power' ? (G.fall === 'face' ? 'face' : 'toes') : G.pwB && G.pwB.id === 'ghost' && Math.random() < .7 ? 'ghost' : b.r === 0 && Math.random() < .3 ? 'duck' : { caught: 'caught', bowled: 'bowled', lbw: 'lbw', 'run out': 'runout', 'hit wicket': 'face' }[r.out.how] || 'caught', { pri: 3 }); }
  if (G.kind === 'power') return say('face', { pri: 2 });
  if (G.pwDone && (r.four || r.six)) return say({ heli: 'sky', moon: 'sky', stand: 'smash' }[G.pwDone] || (r.six ? 'six' : 'four'), { pri: 3 });
  if (o.fifty) return say('fifty', { pri: 3 }); if (o.hot && Math.random() < .5) return say('hot', { pri: 2 });
  if (r.six) return say(twice ? 'six2' : 'six', { pri: 2 }); if (r.four) return say(G.act && G.act.res && G.act.res.kind === 'edge' ? 'edge4' : twice ? 'four2' : 'four', { pri: 2 });
  if (o.sub && o.sub.startsWith('Dropped')) return say('dropped', { pri: 2 }); // everything else is an ordinary ball: a call one time in five, and never over the top of a chat
  if (Math.random() > .2 || Dir.voice.cat() === 'chat') return; if (r.noball) return say('noball'); if (r.wide) return say('wide');
  if (!G.segs && G.kind === 'keeper' && G.act && Math.random() < .7) snd.ooh();
  const kind = !G.segs && G.kind === 'keeper' && G.act ? 'beat' : ['dot', 'one', 'two', 'three'][Math.min(3, r.runs || 0)] || 'dot';
  if (o.press && Math.random() < .25 && say('press', { pri: 1 })) return; if (kind === 'beat' && Math.random() < .25 && say('beaten', { pri: 1 })) return; if (kind === 'one' && Math.random() < .08 && say('single', { pri: 1 })) return;
  Dir.voice.ball(kind, { press: !!o.press });
}
// what the commentators could chat about right now
function chatTags() {
  const i = I(), t = ['crowd', 'pitch', 'field']; if (!i) return t; const o = i.over || [], r = o.reduce((s, x) => s + (x === 'wd' || x === 'nb' ? 1 : +x || 0), 0), w = o.filter(x => x === 'W').length;
  if (i.balls < 6) t.push('start'); if (ballsLeft() <= 6) t.push('death'); if (G.m.cur === 1) { t.push('chase'); if (CK.env && CK.env.dew) t.push('dew'); }
  if (o.length >= 3) t.push(r >= o.length * 1.8 ? 'bat' : w || r <= o.length * .7 ? 'bowl' : 'even'); else t.push('even');
  const tot = G.m.overs * 6, bl = ballsLeft(), nd = need(); t.push(i.balls < tot * .3 ? 'pp' : bl > Math.max(6, tot * .25) ? 'mid' : 'dth'); if (nd != null && bl > 0 && nd / bl > 1.6) t.push('hard'); if (i.wk >= 3 && i.runs < i.balls * 1.15) t.push('col');
  const bo = i.bowler >= 0 && CK.TEAMS[i.bowl].players[i.bowler]; if (bo && bo.bowl) t.push(bo.bowl.k !== 'fast' ? 'spin' : 'pace');
  const sp = CK.TEAMS[i.bat].players[i.st], sb = i.b[i.st]; if (sp && sp.hand === 'L') t.push('lhb'); if (sb && (sb.b >= 14 || sb.r >= 25)) t.push('set'); else if (sb && sb.b < 3 && i.balls > 6) t.push('new'); if (i.wk >= 7) t.push('tail');
  const zb = zoneBias(); if (zb === 'leg' || zb === 'off') t.push(zb === 'leg' ? 'legs' : 'offs'); if (nd != null && bl > 0 && nd / bl < 1 && !t.includes('hard')) t.push('easy'); return t;
}
function overTalk() {
  const i = I(), say = Dir.voice.say; if (ballsLeft() === 6) return say('last', { pri: 3 });
  const r = i.over.reduce((s, x) => s + (x === 'wd' || x === 'nb' ? 1 : +x || 0), 0); r >= 14 ? say('big', { p: .85 }) : r <= 4 ? say('tight', { p: .85 }) : say('over', { p: .3 });
}
function bigScreen() {
  if (G.nets || !G.m || !G.m.inns.length) return W.screen({ big: G.nets ? 'NETS' : G.m ? `${G.m.a} v ${G.m.b}` : 'FIVE OVERS' }); const i = I(), t = CK.TEAMS[i.bat], nb = need();
  W.screen({ team: i.bat, ov: CK.overs(i.balls), score: `${i.runs}/${i.wk}`, line: nb != null ? `Need ${Math.max(0, nb)} off ${ballsLeft()}` : CK.nick(t.players[i.st]), col: t.main, ink: t.ink, kmh: G.kmh ? G.kmh + ' km/h' : '' });
}
function nextBall() {
  if (PV.on) { if (PV.str) { Net.send({ t: 'end', s: PV.seq, T: PV.str.T, m: G.m }); PV.str = null; } PV.seq++; if (PV.co) { const f = PV.fut[PV.seq] || {}; for (const k in PV.fut) if (+k <= PV.seq) delete PV.fut[k]; PV.buf = f.buf || []; PV.res = f.res || null; PV.end = f.end || null; } }
  G.phase = 'idle'; W.ads(); bigScreen(); const o = G.out, ev = o && o.ev || {};
  if (G.nets) { G.nets.k++; G.nets.bowler = pickNetBowler(); return prep(); }
  Dir.play(Dir.after(o, ev), () => { if (ev.match) return showResult(); if (ev.innings) return showBreak(); if (ev.over) { overTalk(); return newOver(); } prep(); });
}
function newOver() {
  const i = I(), op = CK.bowlerOptions(G.m); $('hud').classList.add('hid'); predOver();
  if (i.bowl === G.m.you) return PV.co && (PV.solo || coOver()) !== coMe() ? pvWaitBowler() : pickBowler(op);
  if (PV.on && !(PV.co && PV.host)) return pvWaitBowler();
  // AI captain: save the best bowlers for the end, attack early wickets
  const left = G.m.overs - Math.floor(i.balls / 6), P = CK.TEAMS[i.bowl].players, star = op.find(k => powerOf(i.bowl, k, 'bowl')); op.sort((a, b) => P[b].bowl.acc - P[a].bowl.acc); const idx = left <= op.length && left <= 2 ? op[0] : CK.pick(op.slice(left > 3 ? 0 : 1).length ? op.slice(left > 3 ? 0 : 1) : op);
  CK.setBowler(G.m, star !== undefined && (left <= 2 || rnd() < .4) ? star : idx); if (PV.co) Net.send({ t: 'bowler', s: PV.seq, k: i.bowler }); G.aiFld = aiField(i); $('hud').classList.remove('hid'); prep(); fieldNote();
  if (i.balls) toast(CK.TEAMS[i.bowl].players[i.bowler].n + ' to bowl');
}
function toast(t) { const e = $('tim'); e.textContent = t; e.style.fontSize = t.length > 16 ? '22px' : ''; e.style.color = '#fff'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function feedback(l) { const e = $('tim'); e.textContent = l; e.style.fontSize = ''; e.style.color = l === 'Perfect' ? '#58e08a' : l === 'Good' ? '#ffd91f' : '#ff8d76'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
const pickNetBowler = () => { const t = set.opp, l = CK.bowlersOf(t).filter(x => CK.isSpin(CK.TEAMS[t].players[x].bowl) === (G.nets.kind === 'spin')); return CK.pick(l); };

// ---------- per-frame game logic ----------
const tmp = new V3();
function ballTo(x, y, z) { W.ball.position.set(x, y, z); }
function tick(dt) {
  G.t += dt; const ph = G.phase;
  if (ph === 'remote') return pvPlay(dt);
  if (ph === 'review' && G.rvNet) { G.rvT += dt; if (pvGot('rva')) { const y = PV.inbox.rva.yes; PV.inbox.rva = null; G.rvNet = false; if (y) startDRS(); else G.phase = 'after'; } else if (G.rvT > 11) { G.rvNet = false; G.phase = 'after'; } return; }
  if (ph === 'review') { G.rvT += dt; if (G.rvAI) { if (G.rvT > 1.3) startDRS(); } else { $('rev').querySelector('u').style.width = Math.max(0, 100 - G.rvT / 8 * 100) + '%'; if (G.rvT > 8) review(false); } return; }
  if (ph === 'wait') { if (G.ub) batView(1, false, 2, 3); W.ball.position.copy(G.bwl.handPos(tmp)); if (!G.hold && G.ready && G.t > 1.6 && G.t - G.rt > 1.1 && (!PVP() || pvGot('run'))) { if (PVP()) { const m = PV.inbox.run, d = CK.deliveries(G.bo, G.side)[m.del] || CK.deliveries(G.bo, G.side)[0]; G.next = { del: d, target: m.tgt, kmh: G.bo.kmh * d.sp }; } startRun(); } }
  else if (ph === 'aim') { W.ball.position.copy(G.bwl.handPos(tmp)); }
  else if (ph === 'runup') {
    if (G.t < 0) { G.bwl.at(G.bx, G.z0 + G.t * 1.45); W.ball.position.copy(G.bwl.handPos(tmp)); runCam(); } else {
    if (G.bwl.name !== 'bowl') G.bwl.play('bowl', {});
    const u = G.t - G.run; G.bwl.u = u; G.bwl.at(G.bx, G.z0 + (-9.0 - G.z0) * clamp(G.t / G.run, 0, 1)); W.ball.position.copy(G.bwl.handPos(tmp));
    if (G.ub && u > -.75 && !(G.aiPw && G.aiPw.id === 'ghost')) { W.mark.visible = true; W.mark.position.set(G.next.target.x, .03, G.next.target.z); }
    if (!G.ub) { $('mt').querySelector('.nd').style.left = clamp(G.t / G.run, 0, 1) * 100 + '%'; }
    runCam(); if (u > -.35) G.st.lift = true; if (u >= 0) release(); }
  }
  if (G.phase === 'flight') {
    G.tB += dt * G.ts; const b = G.ball; G.bwl.u = G.t; if (G.t < .5) G.bwl.root.position.z = -9 + G.t * 4; else if (G.bwl.name === 'bowl') G.bwl.play('ready', {});
    const p = b.pos(G.tB, tmp); W.ball.position.set(p.x, p.y, p.z); if (!G.bounced && G.tB > b.T) { G.bounced = true; snd.bounce(); W.mark.visible = false; }
    // ring
    if (G.ub) { const rem = (b.tc - G.tB) / G.ts - LEAD, w = CK.windows(G.bt, G.mode, CK.levelBowl(set.bowl, PVP()).win); if (set.ring && !set.auto && !G.act && !(G.pwB && G.pwB.id === 'ghost') && rem < .55 && rem > -w.B) { W.ring.visible = true; W.ring.position.set(b.c.x, b.c.y, CK.CZ); const s = .3 + Math.max(0, rem) * 2.6; W.ring.scale.set(s, s, 1); W.ring.material.color.set(Math.abs(rem) < w.P ? 0x58e08a : Math.abs(rem) < w.G ? 0xffd91f : 0xffffff); } else W.ring.visible = false; }
    if (G.ub && set.auto && !G.act) { const now = (G.tB - b.tc) / G.ts + LEAD; if (G.queue == null) { if (now > G.autoErr) G.qLate = true; if (now > LEAD && b.hitsStumps && !G.pwB) swing(0, 'defend', 0); } else if (now >= G.autoErr) { swing(G.queue, G.mode, G.qLate ? Math.max(0, now) : G.autoErr); } }
    if (G.aiAct && !G.act) { const now = (G.tB - b.tc) / G.ts + LEAD; if (now >= G.aiAct.err) swing(G.aiAct.theta, G.aiAct.mode, G.aiAct.err); }
    if (G.ghostBall) { const q = G.ghostBall.pos(G.tB, {}); W.ghost.visible = q.z < 9; W.ghost.position.set(q.x, q.y, q.z); }
    if (!contactCheck()) {
      if (G.pwB && G.pwB.id !== 'ghost' && G.tB >= b.timeAt(8.8) && !(G.act && !G.act.done && G.act.hitAt <= G.tB) && (G.ub || !G.pwB.safe)) { powerFall(G.pwB.id); return; }
      const missed = !G.act || (G.act.done && G.act.res.kind === 'miss') || G.act.chop;
      if (p.z > MISSZ && (missed || p.z > 9.9)) { if (G.padChk === undefined) { const free = I() && (I().freehit || G.nb); G.padChk = !G.nets && !free && !G.pwB && !(G.act && G.act.chop) && CK.padHit(b, G.side) && Math.random() < (b.hitsStumps ? .6 : .75); } if (G.padChk) { G.padChk = false; return appeal(); } const h = b.hitsStumps || (G.act && G.act.chop); if (h && !G.fate) G.fate = 'bowled'; if (!h) { G.fate = null; finishNoHit(CK.isWide(b, G.side) && !(G.act && Math.abs(p.x - G.st.root.position.x) < 1.2) ? 'wide' : 'keeper'); if (G.ub && G.act && !G.act.done) feedback('Too late'); } else if (G.fate === 'lbw') { const f = G.fate; G.fate = null; finishNoHit(f); } else if (p.z > 9.95) { G.fate = null; finishNoHit('bowled'); } }
    }
  } else if (G.phase === 'after') after(dt);
  else if (G.phase === 'menu') menuScene(dt);
  if (G.shift && G.st) { const s = G.shift; s.t += dt; const k = clamp(s.t / .16, 0, 1); if (G.st.name === 'swing') G.st.root.position.x = s.x0 + (s.x1 - s.x0) * k; if (k >= 1) G.shift = null; }
  for (const f of G.F) if (G.phase !== 'after' && !f.bowler && !f.keeper && f.a.name === 'ready' && W.ball.visible) f.a.face(W.ball.position.x, W.ball.position.z, .1);
  if (G.phase === 'flight' && !G.ub || G.phase === 'flight') { const a = G.wk; if (G.tB > G.ball.T) { if (a.name === 'crouch') a.play('keep', {}); a.k = 18; } }
}
function segAt(t) { let s = G.segs[0]; for (const q of G.segs) if (t >= q.t0) s = q; return s; }
function after(dt) {
  const t = G.t, o = G.out; if (!G.wk.root.visible) G.wk.root.visible = true;
  if (!o.done && t >= o.at) { if (G.lbw && !G.lbw.dec) return decide(); announce(); }
  if (!G.segs) {                                     // no bat on it
    const b = G.ball; G.tB += dt * G.ts; const p = b.pos(G.tB, tmp); const wz = G.wk.root.position.z;
    if (G.kind === 'power') { const f = G.fall === 'face'; ballTo(W.ball.position.x, f ? Math.max(.06, 1.7 + t * 3 - t * t * 4.9) : Math.max(.06, W.ball.position.y - dt), f ? 8.7 - t * 1.1 : 8.6 - Math.min(1, t) * .7); if (G.hitWkt && t > .42) { G.hitWkt = false; W.breakStumps(1, 1, 1); snd.stumps(); } }
    else if (G.kind === 'lbw') { const k = Math.min(1, t / .5); ballTo(W.ball.position.x, Math.max(.06, W.ball.position.y - dt * 1.5), 8.7 - k * .4); }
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
    if (G.smash && t >= G.smash.t && !G.smash.done) { G.smash.done = true; W.smash(G.smash.x, G.smash.y, G.smash.z); snd.smash(); W.ball.visible = false; W.trailOn = false; }
    moveFielders(dt, t); moveRunners(dt, t); followCam(dt, t);
  }
  if (t >= o.end + 1.1 || (G.skip && o.done && t > o.at + .35)) { G.skip = false; nextBall(); }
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
  // menus sit on a plain background now: just keep the field empty
  if (!menuA.length) { menuA = [1]; clearField(); ump.root.visible = false; W.ball.visible = false; W.mark.visible = W.line.visible = W.ring.visible = false; }
}

const Dir = makeScenes({ opp: () => G.m && G.m.ai || set.opp, my: () => G.m && G.m.you || set.team, G, W, scene, R, setCam, actor, clearField, ump, snd, set, pool, ctx, I });
// a final (league, knockout, round robin, Legends Cup or friends' tournament) ends with the trophy
Dir.title = m => Lg.isFinal(m) || !!(PV.on && PV.tour && PV.tourI != null && (PV.tour.fx[PV.tourI] || {}).st === 'Final');
Dir.pred = w => { if (!G.m || G.m.done || G.pred || ballsLeft() < 4) return null; const t = Math.random() < .4 ? 'wk' : Math.random() < .67 ? 'bd' : 'dot'; G.pred = { t, w, r: 0, inn: G.m.cur }; return 'pr.' + t + '.' + w; };
const aura = new T.Sprite(new T.SpriteMaterial({ map: W.glowTex, color: 0xff8a1f, blending: T.AdditiveBlending, depthWrite: false, opacity: .6 })); aura.scale.set(2.7, 3, 1); aura.visible = false; scene.add(aura);
// ---------- HUD ----------
function hud() {
  bigScreen();
  if (G.nets) { const n = G.nets; $('sb').innerHTML = `<div class="tm" style="background:${CK.TEAMS[set.team].main};color:${CK.TEAMS[set.team].ink}">${BADGE[set.team]}Nets</div><div class="sc">${n.k}<small>balls</small></div><div class="nd">${n.perf} perfect<br>${n.best ? 'Best ' + n.best + ' m' : ''}</div><button id="pz" aria-label="Pause"><i></i></button>`; $('sub').innerHTML = `<span class="p"><b>${G.bt ? G.bt.n : ''}</b></span><span class="p">${CK.TEAMS[ctx().bowl].players[n.bowler].n}</span>`; $('ov').innerHTML = ''; $('pz').onclick = pause; return; }
  const i = I(), t = CK.TEAMS[i.bat], nb = need(), bl = ballsLeft(), P = t.players, bw = i.bw[i.bowler] || { b: 0, r: 0, w: 0 };
  $('sb').innerHTML = `<div class="tm" style="background:${t.main};color:${t.ink}">${BADGE[i.bat]}${i.bat}</div><div class="sc">${i.runs}/${i.wk}<small>${CK.overs(i.balls)}</small></div><div class="nd">${nb != null ? `Need <span style="color:#fff">&nbsp;${Math.max(0, nb)}&nbsp;</span> off ${bl}` : `${bl} balls left`}</div><button id="pz" aria-label="Pause"><i></i></button>`;
  const nm = k => nk(P[k]);
  $('sub').innerHTML = `<span class="p"><b>${nm(i.st)} ${i.b[i.st].r}</b> (${i.b[i.st].b})&ensp;${nm(i.ns)} ${i.b[i.ns].r}</span>` + (i.bowler >= 0 ? `<span class="p">${nk(CK.TEAMS[i.bowl].players[i.bowler])} <i class="bt">${btype(CK.TEAMS[i.bowl].players[i.bowler])}</i> ${bw.w}/${bw.r}</span>` : '') + (i.dz && i.dz.n > 0 && i.dz.idx === i.st ? `<span class="p" style="background:#7a3cff">Dazed ${i.dz.n}</span>` : '') + (formOf() > 0 ? '<span class="p" style="background:#ff7a1f">On fire</span>' : formOf() < 0 ? '<span class="p" style="background:#5a647f">Pressure</span>' : '') + (i.freehit ? '<span class="p" style="background:#ff5a3c">Free hit</span>' : '');
  $('ov').innerHTML = i.over.slice(-9).map(x => `<span class="${x === '4' ? 'f' : x === '6' ? 's' : x === 'W' ? 'w' : ''}">${x}</span>`).join(''); $('pz').onclick = pause;
}
const rc = $('radar').getContext('2d'); let rt = 0;
function radar(force) {
  rt++; if (!force && rt % 5) return; const x = rc, S = 200, k = S / 2 / 66, px = v => S / 2 + v * k, flip = G.ub ? 1 : -1; x.clearRect(0, 0, S, S); if (G.nets) return; x.fillStyle = '#1d6b33cc'; x.beginPath(); x.arc(S / 2, S / 2, 62 * k, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#d9bd85'; x.fillRect(S / 2 - 4, px(-10), 8, 20 * k);
  for (const f of G.F) { x.fillStyle = f.keeper || f.bowler ? '#ffffffaa' : '#fff'; x.beginPath(); x.arc(px(f.a.root.position.x * flip), px(f.a.root.position.z * flip), f.keeper || f.bowler ? 4 : 6.5, 0, 7); x.fill(); }
  x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(px(G.st.root.position.x * flip), px(G.st.root.position.z * flip), 6, 0, 7); x.fill();
  if (G.queue != null && G.phase !== 'after') { const q = G.mode === 'defend' ? 16 : 58; x.strokeStyle = '#ffd91f'; x.lineWidth = 5; x.beginPath(); x.moveTo(px(0), px(9)); x.lineTo(px(Math.sin(G.queue) * q), px(9 - Math.cos(G.queue) * q)); x.stroke(); }
  if (W.ball.visible && ['flight', 'after', 'remote', 'review'].includes(G.phase)) { x.fillStyle = '#ffd91f'; x.beginPath(); x.arc(px(W.ball.position.x * flip), px(W.ball.position.z * flip), 6, 0, 7); x.fill(); }
}

// ---------- input ----------
let pd = null;
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, () => snd.init(), { capture: true, passive: true });
canvas.addEventListener('pointerdown', e => { snd.init(); pd = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), lx: e.clientX, ly: e.clientY, used: G.phase === 'scene' }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
  if (G.phase === 'scene') { Dir.skip(); return; }
  if (G.phase === 'runup' && !G.ub) tapRelease(); if (G.hold) { G.hold = false; $('hint').classList.add('hid'); G.t = .6; pd.used = true; } });
canvas.addEventListener('pointermove', e => { if (!pd || e.pointerId !== pd.id) return;
  if (G.phase === 'aim') { const k = 5.2 / Math.min(innerWidth, 560), kz = 15 / innerHeight; G.tgt.x = clamp(G.tgt.x - (e.clientX - pd.lx) * k, -1.5, 1.5); G.tgt.z = clamp(G.tgt.z - (e.clientY - pd.ly) * kz * 1.6, -3, 8.9); aimMarks(); $('hint').classList.add('hid'); }
  pd.lx = e.clientX; pd.ly = e.clientY; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
  if (!pd.used && G.ub && Math.hypot(dx, dy) > 26) { pd.used = true; userSwipe(dx, dy); } });
const up = e => { const tap = pd && !pd.used && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) < 12; if (tap && G.phase === 'after') G.skip = true; if (tap && G.phase === 'wait' && G.ub && !G.ready) nod(); pd = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => pd = null);
document.addEventListener('touchmove', e => { if (!e.target.closest('#sh,#dels')) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
const setMode = m => { G.mode = m; for (const b of $('modes').children) b.classList.toggle('on', b.dataset.m === m); };
for (const b of $('modes').children) b.addEventListener('pointerdown', () => { snd.init(); snd.tick(); setMode(b.dataset.m); });
$('dels').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; G.del = +b.dataset.k; bowlUI(); aimMarks(); snd.tick(); });
$('flds').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; G.fld = b.dataset.f; const k = { x: G.tgt.x, z: G.tgt.z }; prep(true); G.tgt = k; aimMarks(); snd.tick(); });
$('go').addEventListener('click', () => { snd.init(); pressBowl(); });
// ---------- keyboard, for playing on a Mac or any computer ----------
// Batting: W straight, A and D square, S fine, Q E Z C the diagonals (arrows work too); 1 2 3 shot type; Space when ready.
// Bowling: arrows or WASD move the target, 1-6 pick the delivery, F changes the field, Space runs in and Space again lets go.
// X arms a power. R reviews, N walks off. P or Esc pauses. Space or Enter skips a cut scene. H hides the key guide.
const KDIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyQ: [-1, -1], KeyE: [1, -1], KeyZ: [-1, 1], KeyC: [1, 1] };
const held = new Set(), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (fine) { const sm = $('nod').querySelector('small'); if (sm) sm.textContent = 'or press Space'; } addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear());
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName || '')) return;
  const k = e.code, open = sh.className !== 'hid', play = G.m && !G.m.done || G.nets;
  if (k === 'Escape' || k === 'KeyP') { if (G.paused) { e.preventDefault(); return acts.unpause(); } if (play && !open && !['menu', 'idle'].includes(G.phase)) { e.preventDefault(); return pause(); } return; }
  if (k === 'KeyH') { set.keys = set.keys === false; saveSet(); keysUI(true); return; }
  if (open) return;   // menus: click, or Tab and Enter
  if (KDIR[k] || k === 'Space') e.preventDefault();
  if (e.repeat && !(KDIR[k] && G.phase === 'aim')) return;
  held.add(k);
  if (!$('rev').classList.contains('hid')) { if (k === 'KeyR' || k === 'KeyY') return $('revY').click(); if (k === 'KeyN') return $('revN').click(); }
  if (k === 'Space' || k === 'Enter') {
    if (G.phase === 'scene') return Dir.skip(); if (G.hold) { G.hold = false; $('hint').classList.add('hid'); if (!(G.phase === 'wait' && G.ub && !G.ready)) return; }
    if (G.phase === 'wait' && G.ub && !G.ready) return nod(); if (G.phase === 'aim') return pressBowl(); if (G.phase === 'runup' && !G.ub) return tapRelease(); if (G.phase === 'after') G.skip = true; return;
  }
  if (k === 'KeyX' && !$('pw').classList.contains('hid')) return $('pw').click();
  if (G.ub) { if (k === 'Digit1') setMode('defend'); if (k === 'Digit2') setMode('drive'); if (k === 'Digit3') setMode('shot');
    if (KDIR[k]) { let x = 0, y = 0; for (const h of held) if (KDIR[h]) { x += KDIR[h][0]; y += KDIR[h][1]; } if (!x && !y) [x, y] = KDIR[k]; userSwipe(x * 60, y * 60); } return; }
  if (G.phase === 'aim') { const n = /^Digit([1-9])$/.exec(k); if (n) { const b = $('dels').querySelectorAll('button')[+n[1] - 1]; if (b) b.click(); }
    if (k === 'KeyF') { const bs = [...$('flds').querySelectorAll('button')], i = bs.findIndex(b => b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'); if (bs.length) bs[(i + 1) % bs.length].click(); } }
});
// bowling: held keys slide the target, like dragging it
function keyAim(dt) { if (G.phase !== 'aim' || G.ub || !G.tgt) return; let x = 0, z = 0; for (const h of held) if (KDIR[h]) { x += KDIR[h][0]; z += KDIR[h][1]; } if (!x && !z) return;
  G.tgt.x = clamp(G.tgt.x - x * 1.7 * dt, -1.5, 1.5); G.tgt.z = clamp(G.tgt.z - z * 6 * dt, -3, 8.9); aimMarks(); $('hint').classList.add('hid'); }
// a small guide to the keys, on computers only
function keysUI(force) { const el = $('keys'); if (!el) return; const on = fine && set.keys !== false && (G.m && !G.m.done || G.nets) && !G.paused && sh.className === 'hid', mode = !on ? '' : G.phase === 'scene' ? 'scene' : G.ub ? 'bat' : 'bowl';
  if (mode === keysUI.m && !force) return; keysUI.m = mode; el.classList.toggle('hid', !mode);
  el.innerHTML = mode === 'bat' ? '<b>Batting</b><span><kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <kbd>Z</kbd><kbd>C</kbd> hit</span><span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> shot</span><span><kbd>Space</kbd> ready</span><span><kbd>X</kbd> power · <kbd>P</kbd> pause · <kbd>H</kbd> hide</span>'
    : mode === 'bowl' ? '<b>Bowling</b><span><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> aim</span><span><kbd>1</kbd>–<kbd>6</kbd> delivery · <kbd>F</kbd> field</span><span><kbd>Space</kbd> run in, <kbd>Space</kbd> let go</span><span><kbd>X</kbd> power · <kbd>P</kbd> pause · <kbd>H</kbd> hide</span>'
    : mode === 'scene' ? '<span><kbd>Space</kbd> skip</span>' : ''; }

// ---------- screens ----------
const sh = $('sh');
function sheet(html, cls = 'dim', keep) { const at = sh.scrollTop; sh.className = cls; sh.innerHTML = `<div class="box">${html}</div>`; sh.scrollTop = keep ? at : 0; $('hud').classList.add('hid'); sh.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { snd.init(); snd.tick(); acts[b.dataset.go](b); }); }
function closeSheet() { sh.className = 'hid'; sh.innerHTML = ''; $('hud').classList.toggle('hid', G.phase === 'scene'); }
function menu() {
  if (PV.on || PV.code) pvLeave();
  Dir.abort(); Dir.voice.stop(); Lg.stop(); Dir.dogs = 0; W.moodT = 1; $('vig').classList.add('hid');
  if (!CK.TEAMS[set.team]) set.team = 'CSK'; if (!CK.TEAMS[set.opp] || set.opp === set.team) set.opp = CK.ALL.find(t => t !== set.team); for (const t of CK.EVERY) CK.setXI(t, CK.TEAMS[t].first); clearField(); purge(); G.st = null; G.F = [];
  G.phase = 'menu'; G.paused = false; G.nets = null; G.m = null; menuA = []; W.setCrowd(set.team, set.opp); W.screen({ big: `${set.team} v ${set.opp}` }); W.clearCracks(); W.power(0); W.stars(null); W.ghost.visible = false; W.ads();
  const sv = store.get('save', null), ok = sv && !sv.done && sv.xi && sv.inns && sv.inns.length && !(sv.season && !Lg.owns(sv)), cur = Lg.current(), it = (go, n, d) => `<button class="mi" data-go="${go}"><b>${n}</b><span>${d}</span></button>`; let live = '';
  if (ok) { const i = CK.inn(sv); live += it('resume', 'Resume match', `${sv.a} v ${sv.b}: ${i.bat} ${i.runs}/${i.wk} (${CK.overs(i.balls)})`); } if (cur) live += it('lhub', 'Your ' + cur.name.toLowerCase(), cur.text);
  sheet(`<h1 class="logo" aria-label="Voop Cricket 27"><span class="hero" aria-hidden="true"><i class="bar"><b></b><b></b><b></b></i><i class="hat"></i><svg class="ast" viewBox="-50 -50 100 100"><g stroke="#0b0a14" stroke-width="15" stroke-linecap="round">${[0, 45, 90, 135].map(r => `<line x1="0" y1="-40" x2="0" y2="40" transform="rotate(${r})"/>`).join('')}</g></svg><i class="dot"></i><i class="chk"></i><img class="mk" src="mark.png" alt="Voop Cricket 27"><img class="toy t1" src="clay-ball.png" alt=""><img class="toy t2" src="clay-stumps.png" alt=""><img class="toy t3" src="clay-trophy.png" alt=""></span><span class="lw" aria-hidden="true"><span class="vp">VOOP</span><span class="ck">CRICKET</span><span class="n27">27</span></span></h1><div class="mlist">${live ? `<div class="live">${live}</div>` : ''}${it('quick', 'Quick match', 'One game, any two teams').replace('class="mi"', live ? 'class="mi"' : 'class="mi gold"')}${it('pvmenu', 'Play a friend', 'Two phones, vs or team up')}${it('tleague', 'League', 'Full season with playoffs')}${it('trr', 'Round robin', 'Everyone plays everyone')}${it('tko', 'Knockout', 'Win or go home')}<div class="two"><button class="btn" data-go="nets">Nets</button><button class="btn" data-go="settings">Settings${G.upd ? '<i class="badge">New</i>' : ''}</button></div></div>`, 'menu'); W.idle = .12;
}
// put two teams on the field and go to the toss
// pick the sky for this match: a fixed one from Settings, or a surprise
function applyLight() { const k = set.light === 'random' || !set.light ? CK.pick(W.lights) : set.light; Actors.setShadows(W.light(k)); G.light = k; }
function startMatch(o) { applyLight(); CK.setXI(o.you, o.xi ? o.xi[o.you] : CK.TEAMS[o.you].first); CK.setXI(o.opp, o.xi ? o.xi[o.opp] : CK.TEAMS[o.opp].first); Dir.abort(); clearField(); purge(); G.st = null; G.F = []; Dir.newTeams(); menuA = []; G.nets = null; G.m = CK.newMatch({ you: o.you, a: o.you, b: o.opp, overs: o.overs }); if (o.season) G.m.season = o.season; W.setCrowd(o.you, o.opp); W.screen({ big: `${o.you} v ${o.opp}` }); toss(); }
function settings(back) {
  const word = n => n <= 2 ? 'Very easy' : n <= 4 ? 'Easy' : n <= 6 ? 'Normal' : n <= 8 ? 'Hard' : 'Very hard';
  const sl = (id, n, sub) => `<label class="sl"><em id="${id}v">${set[id]} · ${word(set[id])}</em>${n}<input type="range" id="${id}s" min="1" max="10" step="1" value="${set[id]}"><small><span>${sub}</span></small></label>`;
  sheet(`<h2>Settings</h2>${sl('bat', 'AI batting', 'How well they bat against you')}${sl('bowl', 'AI bowling', 'How fast, accurate and hard to time')}<button class="tog" data-go="auto" aria-pressed="${set.auto}"><span>Auto bat timing<small>You pick the shot, your batter times it</small></span><i></i></button><button class="tog" data-go="ring" aria-pressed="${set.ring}">Timing ring<i></i></button><button class="tog" data-go="blur" aria-pressed="${set.blur}">Motion blur<i></i></button><div class="seg6"><span>Light and weather</span><div>${[['random', 'Surprise me'], ['night', 'Night lights'], ['morning', 'Morning'], ['noon', 'Noon sun'], ['golden', 'Golden hour'], ['storm', 'Storm']].map(([k, n]) => `<button data-go="light" data-v="${k}" aria-pressed="${set.light === k}">${n}</button>`).join('')}</div></div><div class="seg3"><span>Cut scenes</span><div>${[['every', 'Every ball'], ['some', 'Now and then'], ['off', 'Off']].map(([k, n]) => `<button data-go="scenes" data-v="${k}" aria-pressed="${set.scenes === k}">${n}</button>`).join('')}</div></div><button class="tog" data-go="voice" aria-pressed="${set.voice}">Commentary<i></i></button><button class="tog" data-go="subs" aria-pressed="${set.subs !== false}">Commentary subtitles<i></i></button><button class="tog" data-go="sound" aria-pressed="${set.sound}">Sound<i></i></button>${typeof SONGS !== 'undefined' && SONGS.length ? `<div class="np"><button data-go="sprev" aria-label="Previous song"><svg viewBox="0 0 24 24"><path d="M6 5h2.4v14H6zM20 5v14L9.5 12z"/></svg></button><span id="np"></span><button data-go="snext" aria-label="Next song"><svg viewBox="0 0 24 24"><path d="M15.6 5H18v14h-2.4zM4 5v14l10.5-7z"/></svg></button></div>` : ''}${G.m && G.m.inns.length && !G.m.done ? '<button class="btn" data-go="sim">Simulate overs</button>' : '<p style="margin:12px 0 0;font-size:16px;color:var(--mut)">Simulate overs shows up here once a match is on.</p>'}<button class="btn pri" data-go="${back}">Done</button><div class="upd"><button class="btn" data-go="upd" ${G.upd ? 'data-ready="1"' : ''}>${G.upd ? `Update to ${G.upd.v} · ${G.upd.name}` : 'Check for updates'}</button><p id="updmsg">${G.upd ? 'A new version is ready. Your saved match and season stay.' : ''}</p></div><p class="ver">Voop Cricket 27 · version ${BUILD.v} · ${BUILD.name}${BUILD.date ? ' · ' + BUILD.date : ''}</p>`); snd.paint();
  for (const id of ['bat', 'bowl']) $(id + 's').oninput = e => { set[id] = +e.target.value; $(id + 'v').textContent = set[id] + ' · ' + word(set[id]); saveSet(); };
}
function pause() { G.paused = true; Dir.voice.stop(); sheet(`<h2>Paused</h2><button class="btn pri" data-go="unpause">Carry on</button>${G.nets ? `<div class="two"><button class="btn" data-go="nkind">${G.nets.kind === 'spin' ? 'Face pace' : 'Face spin'}</button><button class="btn" data-go="nbat">Next batter</button></div>` : '<button class="btn" data-go="card">Scorecard</button><button class="btn" data-go="sim">Simulate overs</button>'}<button class="btn" data-go="psettings">Settings</button><button class="btn" data-go="quit">${G.nets ? 'Leave nets' : 'Save and leave'}</button>`); }
function toss() {
  sheet(`<h2>Call the toss</h2><div class="coin" id="coin">₹</div><div class="two"><button class="btn pri" data-go="call">Heads</button><button class="btn pri" data-go="call">Tails</button></div>`);
}
function afterToss(won) {
  G.tossW = won ? G.m.you : G.m.ai;
  if (won) sheet(`<div class="coin">₹</div><h2>You won the toss</h2><p>Bat first and set a total, or bowl first and chase.</p><div class="two"><button class="btn pri" data-go="first" data-b="1">Bat</button><button class="btn pri" data-go="first" data-b="0">Bowl</button></div>`);
  else { const bat = Math.random() < .4; sheet(`<div class="coin">₹</div><h2>${G.m.ai} won the toss and will ${bat ? 'bat' : 'bowl'}</h2><button class="btn pri" data-go="first" data-b="${bat ? 0 : 1}">${bat ? 'Take the field' : 'Pad up'}</button>`); }
}
const bar = t => `style="background:${CK.TEAMS[t].main};color:${CK.TEAMS[t].ink};margin-top:12px"`;
function showPowers() {
  const row = p => { const q = PW[p.id]; return `<div class="pwr">${BOLT}<div>${nk(CK.DB[p.pid])}: ${q.n}<span>${q.d}</span></div></div>`; }, of = t => G.m.pw.filter(p => p.team === t).map(row).join('');
  sheet(`<h2>Powers this match</h2><p>One use each. Yours light up a button when that player is on strike or bowling.</p><h3 ${bar(G.m.you)}><span>Yours</span></h3>${of(G.m.you)}<h3 ${bar(G.m.ai)}><span>Theirs</span></h3>${of(G.m.ai)}<button class="btn pri" data-go="start">Start match</button>`);
}
// ---------- simulate ----------
function simSheet() {
  if (PV.on) return toast('No simulating in a two-player match');
  const i = I(), left = Math.ceil((G.m.overs * 6 - i.balls) / 6), one = n => n + (n > 1 ? ' overs' : ' over');
  if (CK.inningsOver(G.m)) return acts.simcont();
  sheet(`<h2>Simulate</h2><p>${CK.TEAMS[i.bat].name} ${i.runs}/${i.wk} after ${CK.overs(i.balls)}. The computer plays both sides, then you take over.</p>${left > 1 ? `<label class="sl"><em id="simv">1 over</em>How many overs?<input type="range" id="sims" min="1" max="${left}" step="1" value="1"><small><span>1</span><span>${left}</span></small></label>` : ''}<button class="btn pri" data-go="simgo">Simulate${left > 1 ? '' : ' 1 over'}</button><div class="two"><button class="btn" data-go="siminn">Rest of innings</button><button class="btn" data-go="simall">Rest of match</button></div><button class="btn" data-go="simback">Back</button>`);
  G.simN = 1; if ($('sims')) $('sims').oninput = e => { G.simN = +e.target.value; $('simv').textContent = one(G.simN); };
}
function runSim(kind) {
  const m = G.m, lines = []; let tgt = Math.floor(I().balls / 6) * 6 + G.simN * 6, guard = 0; G.phase = 'idle'; G.paused = false;
  while (guard++ < 2000) {
    if (CK.inningsOver(m)) { if (kind === 'all' && m.cur === 0) { CK.startInnings(m, I().bowl); continue; } break; }
    const i = I(); if (kind === 'n' && i.balls >= tgt) break; const ev = CK.simBall(m, set);
    if (ev.over || ev.innings) lines.push({ t: i.bat, o: Math.ceil(i.balls / 6), b: [...i.over], s: `${i.runs}/${i.wk}` });
  }
  store.set('save', m); if (m.done) return showResult(); clearField();
  sheet(`<h2>Simulated</h2>${lines.map(l => `<div class="simr"><b>${l.t} ${l.o}</b><span class="ovs">${l.b.map(x => `<i class="${x === '4' ? 'f' : x === '6' ? 's' : x === 'W' ? 'w' : ''}">${x}</i>`).join('')}</span><em>${l.s}</em></div>`).join('') || '<p>Nothing left to simulate.</p>'}<button class="btn pri" data-go="simcont">Carry on</button>`);
}
function beginInnings(bat) { W.setCrowd(G.m.you, G.m.ai); CK.startInnings(G.m, bat); closeSheet(); clearField(); menuA = []; G.del = 0; G.tgt = { x: .1, z: 4.2 }; W.idle = .1; if (G.m.cur === 0) Dir.voice.say('start', { pri: 2, ts: G.tossW ? (bat === G.tossW ? 'tsb' : 'tsw') : null }); else { Dir.voice.say('dew', { pri: 2 }); } newOver(); if (G.m.cur === 1) toast('Dew is in. Spinners get less turn'); }
function pickBowler(op) {
  const i = I(), P = CK.TEAMS[i.bowl].players, kn = { fast: 'Pace', off: 'Off spin', sla: 'Left-arm spin', leg: 'Leg spin', lws: 'Left-arm wrist spin' };
  sheet(`<h2>Over ${Math.floor(i.balls / 6) + 1}: who bowls?</h2><p>${CK.TEAMS[i.bat].name} ${i.runs}/${i.wk}${need() != null ? `, need ${need()} off ${ballsLeft()}` : ''}</p>${op.map(k => { const b = P[k].bowl, f = i.bw[k], pw = powerOf(i.bowl, k, 'bowl'); return `<button class="bwl pr" data-go="bowler" data-k="${k}"><i>${P[k].bowlR}</i><div>${P[k].n}${pw ? `<u>${BOLT}${PW[pw.id].n}</u>` : ''}<span>${b.k === 'fast' && b.hand === 'L' ? 'Left-arm pace' : kn[b.k]} · Bowling ${P[k].bowlR}/100</span></div><em>${f ? `${f.w}/${f.r}` : b.kmh + ' km/h'}</em></button>`; }).join('')}${PV.on ? '' : '<button class="btn" data-go="simb">Simulate overs</button>'}`);
}
// short bowling style tag shown next to a bowler's name
const btype = p => !p || !p.bowl ? '' : p.bowl.k === 'fast' ? (p.bowl.hand === 'L' ? 'Left-arm pace' : 'Pace') : { off: 'Off spin', leg: 'Leg spin', sla: 'Left-arm spin', lws: 'Wrist spin' }[p.bowl.k];
const sr = (r, b) => b ? (r / b * 100).toFixed(1) : '–', eco = (r, b) => b ? (r / b * 6).toFixed(1) : '–';
function card() {
  const m = G.m; return m.inns.map(i => { const P = CK.TEAMS[i.bat].players, Q = CK.TEAMS[i.bowl].players; return `<h3 ${bar(i.bat)}><span>${CK.TEAMS[i.bat].short}</span><span>${i.runs}/${i.wk} (${CK.overs(i.balls)})</span></h3><table><tr><th>Batting</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>${i.b.map((b, k) => b.in ? `<tr><td>${P[k].n}${b.out ? `<small>${b.out}</small>` : '<small>not out</small>'}</td><td><b>${b.r}</b></td><td>${b.b}</td><td>${b.f}</td><td>${b.s}</td><td>${sr(b.r, b.b)}</td></tr>` : '').join('')}<tr><td>Extras</td><td>${i.extras}</td><td></td><td></td><td></td><td></td></tr></table><table><tr><th>Bowling</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr>${Object.entries(i.bw).map(([k, b]) => `<tr><td>${Q[k].n}<small>${btype(Q[k])}</small></td><td>${CK.overs(b.b)}</td><td>${b.r}</td><td><b>${b.w}</b></td><td>${eco(b.r, b.b)}</td></tr>`).join('')}</table>`; }).join('');
}
function showBreak() { W.moodT = 1; Dir.voice.say('break', { p: .9 }); const a = G.m.inns[0]; G.phase = 'idle'; G.brk = true; const you = G.m.ai === a.bat; sheet(`<h2>${CK.TEAMS[a.bat].name} make ${a.runs}/${a.wk}</h2><p>${you ? 'You need' : CK.TEAMS[a.bowl].name + ' need'} ${a.runs + 1} to win from ${G.m.overs * 6} balls.</p><button class="btn pri" data-go="second">${you ? 'Start the chase' : 'Defend it'}</button><button class="btn" data-go="bcard">Scorecard</button>`); }
function showResult() {
  if (PV.on) return pvResult();
  const d = G.m.done, ssn = G.m.season && Lg.owns(G.m); G.phase = 'idle'; store.set('save', null); if (ssn) Lg.record(G.m); const won = d.w === G.m.you; let best = null; W.moodT = 1; $('vig').classList.add('hid'); Dir.voice.say(d.w ? (won ? 'win' : 'lose') : 'tie', { pri: 3 }); G.m.inns.forEach(i => { i.b.forEach((b, k) => { const s = b.r + b.s * 2 + b.f + (b.b && b.r / b.b > 1.8 ? 4 : 0); if (b.r && (!best || s > best.s)) best = { s, n: CK.TEAMS[i.bat].players[k].n, t: `${b.r} off ${b.b}` }; }); Object.entries(i.bw).forEach(([k, b]) => { const s = b.w * 14 - b.r * .5 + 4; if (b.w && (!best || s > best.s)) best = { s, n: CK.TEAMS[i.bowl].players[k].n, t: `${b.w}/${b.r}` }; }); });
  if (won) { W.cheer = 1.2; W.burst(0, 8, 0, 1.4); snd.roar(true); } sheet(`<h2 style="font-size:46px">${d.w ? (won ? 'You win!' : `${d.w} win`) : 'Match tied'}</h2><p>${d.w ? `${CK.TEAMS[d.w].name} won by ${d.by}.` : 'Nothing between the two sides.'}${best ? ` Player of the match: ${best.n}, ${best.t}.` : ''}</p>${card()}${ssn ? '<button class="btn pri" data-go="lhub">Back to the tournament</button>' : '<button class="btn pri" data-go="again">Play again</button><button class="btn" data-go="menu">Menu</button>'}`);
}
const acts = {
  play() { startMatch({ you: set.team, opp: set.opp, overs: set.overs }); }, again() { startMatch({ you: G.m.you, opp: G.m.ai, overs: G.m.overs }); },
  call() { const c = $('coin'); sh.querySelectorAll('.btn').forEach(b => b.disabled = true); c.classList.add('sp'); Dir.voice.warm(['start', 'toss', 'six', 'four', 'caught', 'bowled']); const won = Math.random() < .5; if (set.scenes !== 'off') { closeSheet(); menuA = []; Dir.play([Dir.S.toss()], () => afterToss(won)); } else setTimeout(() => afterToss(won), 1050); },
  first(b) { G.first = b.dataset.b === '1' ? G.m.you : G.m.ai; showPowers(); }, start() { beginInnings(G.first); }, second() { beginInnings(G.m.inns[0].bowl); }, bowler(b) { CK.setBowler(G.m, +b.dataset.k); if (PV.on) Net.send({ t: 'bowler', s: PV.seq, k: +b.dataset.k }); closeSheet(); prep(); },
  resume() { G.m = store.get('save', null); CK.restore(G.m); applyLight(); clearField(); purge(); Dir.newTeams(); G.st = null; G.F = []; W.setCrowd(G.m.you, G.m.ai); G.nets = null; closeSheet(); menuA = []; const i = I(); G.aiFld = 'normal'; if (i.wk >= 10 || i.balls >= G.m.overs * 6) showBreak(); else if (i.bowler < 0 || (i.balls && i.balls % 6 === 0 && i.prev === i.bowler)) newOver(); else prep(); },
  nets() { G.m = null; clearField(); purge(); G.st = null; G.F = []; for (const t of [set.team, set.opp]) CK.setXI(t, CK.TEAMS[t].first); closeSheet(); menuA = []; G.nets = { n: 0, k: 0, perf: 0, best: 0, kind: 'fast', st: 0, bowler: 0 }; G.nets.bowler = pickNetBowler(); W.ads(); prep(); },
  nkind() { G.nets.kind = G.nets.kind === 'spin' ? 'fast' : 'spin'; G.nets.bowler = pickNetBowler(); acts.unpause(); prep(); }, nbat() { G.nets.st = (G.nets.st + 1) % 11; acts.unpause(); prep(); },
  settings() { settings('menu'); }, psettings() { settings('back'); }, back() { pause(); }, menu, unpause() { closeSheet(); G.paused = false; last = performance.now(); }, card() { sheet(`<h2>Scorecard</h2>${card()}<button class="btn pri" data-go="back">Back</button>`); }, bcard() { sheet(`<h2>Scorecard</h2>${card()}<button class="btn pri" data-go="brk">Back</button>`); }, brk() { showBreak(); }, quit() { clearField(); menu(); },
  auto(b) { set.auto = !set.auto; saveSet(); b.setAttribute('aria-pressed', set.auto); },
  upd(b) { doUpd(b); },
  light(b) { set.light = b.dataset.v; saveSet(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (G.m) applyLight(); },
  pvmenu() { pvMenu(); }, pvrename() { pvName(pvMenu); }, pvname() { const v = ($('pvn').value || '').trim().slice(0, 14); if (!v) return toast('Type a name'); store.set('name', v); (PV.after || pvMenu)(); },
  pvcreate() { pvCreate(); }, pvcomp(b) { const pool = CK.SETS[b.dataset.c]; if (CK.poolOf(PV.team) !== pool) PV.team = pool.includes(set.team) ? set.team : pool[0]; PV.mode === 'coop' ? pvCoop() : pvCreate(); }, pvcoop() { pvCoop(); }, pvai(b) { PV.aiTeam = b.dataset.t; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, pvteam(b) { PV.team = b.dataset.t; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, pvfmt(b) { PV.fmt = b.dataset.v; PV.mode === 'coop' ? pvCoop() : pvCreate(); }, pvn(b) { PV.n = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, pvtnext() { pvTourNext(); }, pvthub() { pvTour(); },
  pvovers(b) { PV.overs = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  pvhost() { if (PV.mode === 'coop' && PV.aiTeam === PV.team) return toast('Pick a different AI team'); pvHost(); }, pvjoinq() { pvJoinQ(); }, pvjoin() { pvJoin($('pvc').value); }, pvquit() { pvLeave(); menu(); },
  pvshare() { const url = location.origin + location.pathname + '?join=' + PV.code, txt = `Play me at Voop Cricket 27! Code ${PV.code}`; if (navigator.share) navigator.share({ title: 'Voop Cricket 27', text: txt, url }).catch(() => { }); else { try { navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { toast(url); } } },
  pvgteam() { if (PV.mode !== 'coop' && (!PV.team || PV.team === PV.oppTeam)) return toast('Pick a different team'); Net.send({ t: 'team', team: PV.team }); sheet(`<h2>You're ${PV.team}</h2><p>Waiting for ${pvEsc(PV.opp)} to start the match…</p><button class="btn" data-go="pvquit">Leave</button>`); },
  pvgo() { if (PV.fmt && PV.fmt !== 'one') { PV.tour = Lg.mp.create({ type: PV.fmt, mode: PV.mode, you: PV.team, you2: PV.mode === 'coop' ? null : PV.oppTeam, overs: PV.overs, n: PV.n }); Net.send({ t: 'tour', M: PV.tour }); return pvTour(); } const b = PV.mode === 'coop' ? PV.aiTeam : PV.oppTeam, c = { mode: PV.mode, a: PV.team, b, overs: PV.overs, toss: Math.random() < .5 ? PV.team : b }; Net.send({ t: 'start', c }); pvBegin(c); },
  pvfirst(b) { const bat = b.dataset.b === '1' ? G.m.you : G.m.ai; Net.send({ t: 'first', bat }); beginInnings(bat); },
  scenes(b) { set.scenes = b.dataset.v; saveSet(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, subs(b) { set.subs = set.subs === false; saveSet(); b.setAttribute('aria-pressed', set.subs); if (!set.subs) $('cap').className = ''; }, voice(b) { set.voice = !set.voice; if (!set.voice) Dir.voice.stop(); saveSet(); b.setAttribute('aria-pressed', set.voice); },
  blur(b) { set.blur = !set.blur; saveSet(); b.setAttribute('aria-pressed', set.blur); },
  sim() { G.simBack = 'pause'; simSheet(); }, simb() { G.simBack = 'bowler'; simSheet(); }, simgo() { runSim('n'); }, siminn() { runSim('inn'); }, simall() { runSim('all'); },
  simback() { if (G.simBack === 'bowler') pickBowler(CK.bowlerOptions(G.m)); else pause(); },
  simcont() { G.paused = false; if (G.m.done) return showResult(); if (CK.inningsOver(G.m)) return showBreak(); closeSheet(); if (I().balls % 6 === 0 && (I().bowler < 0 || I().prev === I().bowler)) newOver(); else if (I().bowler < 0) newOver(); else prep(); },
  ring(b) { set.ring = !set.ring; saveSet(); b.setAttribute('aria-pressed', set.ring); }, sound(b) { set.sound = !set.sound; saveSet(); b.setAttribute('aria-pressed', set.sound); }, sprev() { snd.skip(-1); }, snext() { snd.skip(1); }
};

// ---------- motion blur ----------
// Smears the picture along the camera's own movement and leaves the ball sharp, like a TV panning shot. Costs nothing on a still camera.
MB.mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, v: { value: new T.Vector2() }, z: { value: 0 }, b: { value: new T.Vector2(.5, .5) }, asp: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform vec2 v;uniform float z;uniform vec2 b;uniform float asp;varying vec2 u;void main(){float k=smoothstep(.02,.16,length((u-b)*vec2(asp,1.)));vec2 d=(v+(u-b)*z)*k;vec3 c=vec3(0.);for(int i=0;i<9;i++)c+=texture2D(t,clamp(u+d*(float(i)/8.-.5),.001,.999)).rgb;gl_FragColor=vec4(c/9.,1.);}' });
MB.scene = new T.Scene(); { const q = new T.Mesh(new T.PlaneGeometry(2, 2), MB.mat); q.frustumCulled = false; MB.scene.add(q); } MB.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); MB.o = new T.Vector2();
const _a = new V3(), _s = new T.Vector2();
function present(dt) {
  Dir.pre(); R.render(scene, cam); cam.updateMatrixWorld(); let vx = 0, vy = 0; MB.zoom *= Math.exp(-dt * 7); if (MB.zoom < .004) MB.zoom = 0;
  if (set.blur && !MB.cut && !G.paused && G.phase === 'after') { _a.set(0, 0, -45).applyQuaternion(MB.pq).add(MB.pp).project(cam); if (_a.z < 1) { const k = .42 / Math.max(.6, dt * 60); vx = clamp(_a.x * k, -.07, .07); vy = clamp(_a.y * k, -.05, .05); } }
  MB.cut = false; cam.getWorldQuaternion(MB.pq); cam.getWorldPosition(MB.pp); const mag = Math.hypot(vx, vy); if (!set.blur || G.paused || (mag < .0035 && !MB.zoom)) return;
  R.getDrawingBufferSize(_s); if (!MB.tex || MB.w !== _s.x || MB.h !== _s.y) { MB.tex && MB.tex.dispose(); MB.w = _s.x; MB.h = _s.y; MB.tex = new T.FramebufferTexture(_s.x, _s.y); MB.tex.minFilter = MB.tex.magFilter = T.LinearFilter; MB.mat.uniforms.t.value = MB.tex; }
  R.copyFramebufferToTexture(MB.o, MB.tex); _a.copy(W.ball.position).project(cam); const U = MB.mat.uniforms; U.v.value.set(vx, vy); U.z.value = MB.zoom; U.asp.value = cam.aspect; if (_a.z < 1) U.b.value.set(clamp(_a.x * .5 + .5, 0, 1), clamp(_a.y * .5 + .5, 0, 1));
  R.autoClear = false; R.render(MB.scene, MB.cam); R.autoClear = true; MB.n = (MB.n || 0) + 1;
}
// streak behind a fast bat
const SK = 9, skP = new Float32Array(SK * 6), skC = new Float32Array(SK * 6), skG = new T.BufferGeometry(), skL = []; skG.setAttribute('position', new T.BufferAttribute(skP, 3)); skG.setAttribute('color', new T.BufferAttribute(skC, 3)); { const ix = []; for (let i = 0; i < SK - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); skG.setIndex(ix); }
const skM = new T.Mesh(skG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); skM.frustumCulled = false; skM.visible = false; scene.add(skM);
function streak() {
  const st = G.st, on = set.blur && st && st.bat && st.name === 'swing' && st.t > st.sw.T * .4 && st.t < st.sw.T + (st.sw.heli ? 1.1 : .24) && ['flight', 'after'].includes(G.phase);
  if (!on) { skL.length = 0; skM.visible = false; return; } st.root.updateMatrixWorld(true); skL.unshift([st.bat.localToWorld(new V3(0, -.42, 0)), st.bat.localToWorld(new V3(0, -.87, 0))]); if (skL.length > SK) skL.pop(); if (skL.length < 3) return;
  for (let i = 0; i < SK; i++) { const q = skL[Math.min(i, skL.length - 1)], k = Math.max(0, 1 - i / (SK - 1)) * .34, hot = st.sw.heli || G.pwH; q[0].toArray(skP, i * 6); q[1].toArray(skP, i * 6 + 3); for (const o of [0, 3]) { skC[i * 6 + o] = k; skC[i * 6 + o + 1] = k * (hot ? .6 : .97); skC[i * 6 + o + 2] = k * (hot ? .15 : .85); } } skG.attributes.position.needsUpdate = skG.attributes.color.needsUpdate = true; skM.visible = true;
}

const Lg = makeLeague({ sheet, acts, set, saveSet, store, BADGE, BOLT, G, snd, say: (...x) => Dir.voice.say(...x), startMatch });
// ---------- main loop ----------
let last = performance.now(), acc = 0, fc = 0;
function step(rdt) {
  if (held.size) keyAim(rdt); if (fine) keysUI();
  { const plain = G.phase === 'menu' && !G.m; if (plain !== frame.plain) { frame.plain = plain; document.body.classList.toggle('plain', plain); } }
  const slow = G.slow > 0 && !G.paused; if (slow) G.slow -= rdt; const dt = G.phase === 'scene' ? rdt * Dir.ts : slow ? rdt * .36 : rdt;
  if (!G.paused) { tick(dt); if (G.phase === 'scene') Dir.tick(rdt); if (['wait', 'aim', 'runup', 'flight', 'after', 'remote', 'review'].includes(G.phase)) radar(); }
  W.update(dt);
  { const p = G.phase, want = G.paused ? 0 : p === 'runup' ? .75 * Math.pow(clamp(G.t / (G.run || 2), 0, 1), 2) : p === 'flight' ? .8 : 0; G.tens = (G.tens || 0) + (want - (G.tens || 0)) * Math.min(1, rdt * (want > (G.tens || 0) ? 5 : 2)); snd.crowd(W.cheer + G.tens * (clutch() ? 1.4 : 1)); snd.music(); }
  // the commentators fill any quiet moment during a match
  if (G.m && !G.m.done && !G.nets && !G.paused && set.voice && !(Dir.cur && Dir.cur.id === 'drs') && (['wait', 'aim', 'scene', 'idle', 'after', 'flight', 'remote'].includes(G.phase) || (G.phase === 'runup' && G.t < G.run * .3))) { if (Dir.voice.talking()) G.quiet = 0; else if (G.predQ && G.predQ.length && (G.quiet = (G.quiet || 0) + rdt) > .35) { G.quiet = 0; Dir.voice.line(G.predQ.shift(), { pri: .6 }); } else if ((G.quiet = (G.quiet || 0) + rdt) > (Dir.voice.last() === 'chat' ? 3 : 1.5) + (G.phase === 'flight' ? .6 : 0)) { G.quiet = 0; const ci = I(); Dir.voice.chat({ tags: chatTags(), calm: !!(ci && ci.over && ci.over.length === 0) }); } }
  if (!G.paused && ['wait', 'aim', 'runup'].includes(G.phase) && clutch()) { G.hb = (G.hb || 0) + rdt; if (G.hb > .88) { G.hb = 0; snd.heart(); } }
  aura.visible = !!G.st && ['wait', 'aim', 'runup', 'flight'].includes(G.phase) && formOf() > 0; if (aura.visible) { aura.position.copy(G.st.root.position); aura.position.y = 1.05; aura.material.opacity = .45 + Math.sin(W.t * 6) * .12; }
  if (!G.paused) { for (const k in pool) if (pool[k].live) pool[k].update(dt); if (ump.root.visible && G.phase !== 'remote') ump.update(dt); if (G.phase === 'flight' || G.phase === 'after' || G.phase === 'remote' || (G.phase === 'runup' && G.bwl.u > -.6)) Dir.rec.grab(rdt); if (PV.on && PV.str && (PV.co ? ['wait', 'aim', 'runup', 'flight', 'after', 'review'] : ['flight', 'after', 'review']).includes(G.phase)) pvSend(rdt); }
  pvTick();
  streak(); const a = 1 - Math.exp(-rdt * camS.kp), b = 1 - Math.exp(-rdt * camS.kl); camS.p.lerp(camS.wp, a); camS.l.lerp(camS.wl, b); camS.f += (camS.wf - camS.f) * a; cam.position.copy(camS.p); if (cam.fov !== camS.f) { cam.fov = camS.f; cam.updateProjectionMatrix(); } cam.lookAt(camS.l);
  W.crowdMat.uniforms.sc.value = R.domElement.height / (2 * Math.tan(cam.fov * PI / 360));
}
function frame(now) {
  if (!window.__manual) requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05); step(dt); if (typeof Hall !== 'undefined' && Hall.on()) Hall.render(R, dt); else if (!frame.plain) present(dt);
  // drop resolution if the phone can't hold 60
  if (raw < .2) { acc += raw; if (++fc === 90) { const ms = acc / 90 * 1000; if (ms > 19.5 && dpr > 1) { dpr = Math.max(1, dpr - .25); R.setPixelRatio(dpr); resize(); } acc = 0; fc = 0; } }
}
setMode('drive'); G.aiFld = 'normal'; menu(); setCam([0, 1.75, 9.6], [0, 1.22, 2.6], 31, true); $('ld').remove();
document.fonts && document.fonts.load('800 40px "Saira Condensed"').then(() => { W._b = ''; W.ads(); purge(); menuA = []; }).catch(() => { });
document.addEventListener('visibilitychange', () => { if (document.hidden && !['menu', 'idle'].includes(G.phase) && !G.paused && sh.className === 'hid') pause(); });
// updates: the GitHub build ships version.json next to the game
const checkUpd = () => fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
checkUpd().then(r => { if (!r || !(r.v > BUILD.v)) return; G.upd = r; const b = document.querySelector('#sh [data-go=settings]'); if (b && !b.querySelector('.badge')) b.insertAdjacentHTML('beforeend', '<i class="badge">New</i>'); });
async function doUpd(b) {
  const msg = $('updmsg');
  if (b.dataset.ready) { b.textContent = 'Updating…'; b.disabled = true; try { await fetch('./', { cache: 'reload' }); await fetch('index.html', { cache: 'reload' }); } catch (e) { } location.replace(location.pathname + '?u=' + Date.now()); return; }
  b.textContent = 'Checking…'; b.disabled = true; const r = await checkUpd(); b.disabled = false;
  if (!r) { b.textContent = 'Check for updates'; msg.textContent = "Couldn't check. Are you online?"; return; }
  if (r.v > BUILD.v) { G.upd = r; b.dataset.ready = 1; b.textContent = `Update to ${r.v} · ${r.name}`; msg.textContent = 'A new version is ready. Your saved match and season stay.'; }
  else { b.textContent = 'Check for updates'; msg.textContent = `You're on the latest version.`; }
}
// ---------- two phones, head to head ----------
// The batting phone runs each ball for real, so your swipe never waits on the network, and streams it to the bowler's phone.
// Every message carries the delivery number (seq) so a fast phone can't mix up balls.
const myName = () => store.get('name', '');
const pvEsc = s => String(s || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pvGot = k => PV.inbox[k] && PV.inbox[k].s === PV.seq;
const PVP = () => PV.on && !PV.co;
// a team-up phone can fall a ball behind (its cut scenes ran longer); keep the other phone's later balls until it catches up
const pvFut = q => (PV.fut = PV.fut || {})[q] || (PV.fut[q] = { buf: [], res: null, end: null });
// plain-data copy for the other phone (drops 3D objects, actors and loops)
const pvClone = v => { const seen = new WeakSet(); return JSON.parse(JSON.stringify(v, (k, x) => { if (x && typeof x === 'object') { const c = x.constructor; if (c !== Object && c !== Array || seen.has(x)) return undefined; seen.add(x); } return typeof x === 'function' ? undefined : x; })); };
// team-up vs the AI: each of you owns one batter at the crease (a new batter belongs to whoever lost theirs); overs alternate when bowling
const coMe = () => PV.host ? 'h' : 'g', coOver = () => Math.floor(I().balls / 6) % 2 ? 'g' : 'h';
function coOwners() { const i = I(), o = G.m.own || (G.m.own = {}), a = i.bat + i.st, b = i.bat + i.ns; if (!o[a] && !o[b]) { o[a] = 'h'; o[b] = 'g'; } else if (!o[a]) o[a] = o[b] === 'h' ? 'g' : 'h'; else if (!o[b]) o[b] = o[a] === 'h' ? 'g' : 'h'; }
const coActive = () => PV.solo ? PV.solo === coMe() : G.ub ? (G.m.own || {})[I().bat + I().st] === coMe() : coOver() === coMe();
function pvPassive() { G.phase = 'remote'; G.t = 0; G.hold = false; $('hint').classList.add('hid'); Object.assign(PV, { pt: null, hitT: null, ann: false }); W.ball.visible = false; W.trailOn = false; for (const k in pool) pool[k].live = false; for (const id of ['bat', 'bowl', 'mt']) $(id).classList.add('hid'); }
let pvLast = null;
function pvStatus(t) { if (t === pvLast) return; pvLast = t; const e = $('net'); e.textContent = t || ''; e.classList.toggle('hid', !t); }
function pvName(next) { PV.after = next; sheet(`<h2>Your name</h2><p>Your friend will see this.</p><input id="pvn" class="inp" maxlength="14" value="${pvEsc(myName())}" placeholder="Your name" autocomplete="off" autocapitalize="words"><button class="btn pri" data-go="pvname">Save</button><button class="btn" data-go="menu">Back</button>`); }
function pvMenu() { if (!myName()) return pvName(pvMenu); sheet(`<h2>Play a friend</h2><p>Playing as <b>${pvEsc(myName())}</b>. <a data-go="pvrename">Change</a></p><div class="mlist"><button class="mi" data-go="pvcreate"><b>Head to head</b><span>Your team against your friend's</span></button><button class="mi" data-go="pvcoop"><b>Team up vs the AI</b><span>Same team, you each bat and bowl</span></button><button class="mi" data-go="pvjoinq"><b>Join a game</b><span>Type the code your friend sent you</span></button></div><button class="btn" data-go="menu">Back</button>`); }
const pvComp = t => `<div class="seg comp">${[['ipl', 'IPL'], ['nat', 'National'], ['leg', 'Legends']].map(([c, n]) => `<button data-go="pvcomp" data-c="${c}" class="${CK.setOf(t) === c ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const pvTeams = (taken, mine) => `<div class="pvt">${CK.poolOf(mine || taken).map(t => `<button data-go="pvteam" data-t="${t}" ${t === taken ? 'disabled' : ''} aria-pressed="${mine === t}">${BADGE[t] || ''}<span>${t}</span></button>`).join('')}</div>`;
function pvCoop() { PV.mode = 'coop'; PV.fmt = PV.fmt || 'one'; PV.n = PV.n || 6; if (!PV.team || !CK.TEAMS[PV.team]) PV.team = set.team; if (!PV.aiTeam || PV.aiTeam === PV.team || CK.poolOf(PV.aiTeam) !== CK.poolOf(PV.team)) PV.aiTeam = CK.poolOf(PV.team).find(x => x !== PV.team && x === set.opp) || CK.poolOf(PV.team).find(x => x !== PV.team); PV.overs = PV.overs || 5; PV.host = true; sheet(`${pvComp(PV.team)}<h2>Your team</h2>${pvTeams(null, PV.team)}<h2 style="margin-top:6px">The AI plays as</h2>${pvTeams(null, PV.aiTeam).replace(/data-go="pvteam"/g, 'data-go="pvai"')}<div class="seg3"><span>Overs</span><div>${[3, 5, 10, 20].map(n => `<button data-go="pvovers" data-v="${n}" aria-pressed="${PV.overs === n}">${n}</button>`).join('')}</div></div><div class="seg3"><span>Format</span><div>${[['one', 'One match'], ['rr', 'Round robin'], ['league', 'League']].map(([k, n]) => `<button data-go="pvfmt" data-v="${k}" aria-pressed="${PV.fmt === k}">${n}</button>`).join('')}</div></div>${PV.fmt === 'one' ? '' : `<div class="seg3"><span>Teams</span><div>${[4, 6, 8].map(n => `<button data-go="pvn" data-v="${n}" aria-pressed="${PV.n === n}">${n}</button>`).join('')}</div></div><p class="pvf">${PV.fmt === 'rr' ? 'Everyone plays everyone once, the top two meet in the final.' : 'Everyone plays everyone twice, then the top four go to the playoffs.'} The AI fills the other teams.</p>`}<button class="btn pri" data-go="pvhost">Create game</button><button class="btn" data-go="pvmenu">Back</button>`); }
function pvCreate() { PV.mode = 'pvp'; PV.fmt = PV.fmt || 'one'; PV.n = PV.n || 6; if (!PV.team || !CK.TEAMS[PV.team]) PV.team = set.team; PV.overs = PV.overs || 5; PV.host = true; sheet(`${pvComp(PV.team)}<h2>Pick your team</h2>${pvTeams(null, PV.team)}<div class="seg3"><span>Overs</span><div>${[3, 5, 10, 20].map(n => `<button data-go="pvovers" data-v="${n}" aria-pressed="${PV.overs === n}">${n}</button>`).join('')}</div></div><div class="seg3"><span>Format</span><div>${[['one', 'One match'], ['rr', 'Round robin'], ['league', 'League']].map(([k, n]) => `<button data-go="pvfmt" data-v="${k}" aria-pressed="${PV.fmt === k}">${n}</button>`).join('')}</div></div>${PV.fmt === 'one' ? '' : `<div class="seg3"><span>Teams</span><div>${[4, 6, 8].map(n => `<button data-go="pvn" data-v="${n}" aria-pressed="${PV.n === n}">${n}</button>`).join('')}</div></div><p class="pvf">${PV.fmt === 'rr' ? 'Everyone plays everyone once, the top two meet in the final.' : 'Everyone plays everyone twice, then the top four go to the playoffs.'} The AI fills the other teams.</p>`}<button class="btn pri" data-go="pvhost">Create game</button><button class="btn" data-go="pvmenu">Back</button>`); }
function pvHost() {
  sheet('<h2>Setting up…</h2><p>Getting a code for your game.</p>');
  Net.host((e, code) => {
    if (e) return pvFail(e); PV.code = code;
    sheet(`<h2>Send this code</h2><div class="pvcode">${code}</div><button class="btn pri" data-go="pvshare">Share link</button><p id="pvw">Waiting for your friend to join…</p><button class="btn" data-go="pvquit">Cancel</button>`);
  });
}
function pvJoinQ() { if (!myName()) return pvName(pvJoinQ); sheet(`<h2>Join a game</h2><p>Type the 4-letter code your friend sent.</p><input id="pvc" class="inp pvci" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters"><button class="btn pri" data-go="pvjoin">Join</button><button class="btn" data-go="pvmenu">Back</button>`); }
function pvJoin(code) {
  if (!myName()) return pvName(() => pvJoin(code)); code = (code || '').toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) return toast('Codes are 4 letters');
  PV.host = false; sheet(`<h2>Joining ${code}…</h2><p>Connecting to your friend's phone.</p><button class="btn" data-go="pvquit">Cancel</button>`);
  Net.join(code, e => { if (e) return pvFail(e); PV.code = code; Net.send({ t: 'hi', name: myName(), v: BUILD.v }); });
}
function pvFail(e) { Net.close(); PV.code = null; sheet(`<h2>Couldn't connect</h2><p>${{ nogame: 'No game with that code. Check the letters, and that your friend is still on the code screen.', timeout: 'It took too long. Some Wi-Fi networks block this. Try mobile data on one phone.', lib: 'Couldn\'t load the connection code. Are you online?' }[e] || 'Something went wrong. Try again, or switch one phone to mobile data.'}</p><button class="btn pri" data-go="pvmenu">Try again</button><button class="btn" data-go="menu">Menu</button>`); }
function pvGone() { if (!PV.on && !PV.code) return; const n = PV.opp || 'Your friend', over = G.m && G.m.done; pvLeave(true); if (over) return toast(`${n} left`); Dir.abort(); G.phase = 'idle'; $('hud').classList.add('hid'); sheet(`<h2>${pvEsc(n)} left</h2><p>The connection to their phone dropped.</p><button class="btn pri" data-go="menu">Menu</button>`); }
function pvLeave(quiet) { PV.inHub = false; PV.tourSeen = false; PV.tour = null; PV.tourI = null; PV.solo = null; if (!quiet) Net.send({ t: 'bye' }); Net.close(); PV.on = false; PV.co = false; PV.code = null; PV.str = null; PV.inbox = {}; PV.waitBowler = false; PV.rvq = null; pvStatus(''); }
function pvBegin(c) {
  PV.inHub = false; PV.on = true; PV.co = c.mode === 'coop'; PV.solo = c.solo || null; PV.tourI = c.tour != null ? c.tour : null; PV.seq = 0; PV.inbox = {}; PV.fut = {}; PV.str = null; PV.cfg = c; closeSheet(); const you = PV.co || PV.host ? c.a : c.b, opp = you === c.a ? c.b : c.a;
  for (const t of [c.a, c.b]) CK.setXI(t, CK.TEAMS[t].first); Dir.abort(); clearField(); purge(); G.st = null; G.F = []; Dir.newTeams(); menuA = []; G.nets = null; G.aiFld = 'normal';
  applyLight(); G.m = CK.newMatch({ you, a: c.a, b: c.b, overs: c.overs }); G.m.pw = []; G.m.pvp = 1; W.setCrowd(you, opp); W.screen({ big: `${c.a} v ${c.b}` }); G.tossW = c.toss;
  if (PV.co) { const chooser = PV.solo || 'h', who = PV.solo ? (PV.solo === coMe() ? `You against ${opp}` : `${pvEsc(PV.opp)} plays ${opp}. You're watching`) : `You and ${pvEsc(PV.opp)} against ${opp}`; if (c.toss === you) { if (chooser === coMe()) sheet(`<div class="coin">₹</div><h2>You won the toss</h2><p>${who}. Bat or bowl?</p><div class="two"><button class="btn pri" data-go="pvfirst" data-b="1">Bat</button><button class="btn pri" data-go="pvfirst" data-b="0">Bowl</button></div>`); else sheet(`<div class="coin">₹</div><h2>${CK.TEAMS[you].short} won the toss</h2><p>${who}. ${pvEsc(PV.opp)} is choosing to bat or bowl…</p>`); } else if (PV.host) { const bat = Math.random() < .5 ? opp : you; setTimeout(() => { Net.send({ t: 'first', bat }); beginInnings(bat); toast(`${opp} chose to ${bat === opp ? 'bat' : 'bowl'}`); }, 1600); sheet(`<div class="coin">₹</div><h2>${opp} won the toss</h2><p>The AI is choosing…</p>`); } else sheet(`<div class="coin">₹</div><h2>${opp} won the toss</h2><p>The AI is choosing…</p>`); return; }
  if (c.toss === you) sheet(`<div class="coin">₹</div><h2>You won the toss</h2><p>${pvEsc(PV.opp)} (${opp}) is waiting for your call.</p><div class="two"><button class="btn pri" data-go="pvfirst" data-b="1">Bat</button><button class="btn pri" data-go="pvfirst" data-b="0">Bowl</button></div>`);
  else sheet(`<div class="coin">₹</div><h2>${pvEsc(PV.opp)} won the toss</h2><p>Waiting for them to choose to bat or bowl…</p>`);
}
function pvMsg(d) {
  if (!d || !d.t) return; const t = d.t;
  if (t === 'hi') { if (PV.on) return; PV.opp = d.name || 'Friend'; if (d.v !== BUILD.v) toast('You\'re on different versions. Update both phones'); Net.send({ t: 'lobby', name: myName(), team: PV.team, ai: PV.mode === 'coop' ? PV.aiTeam : null, overs: PV.overs, fmt: PV.fmt, n: PV.n, v: BUILD.v }); const w = $('pvw'); if (w) w.innerHTML = `<b>${pvEsc(PV.opp)}</b> joined. Waiting for them to pick a team…`; return; }
  if (t === 'lobby') { PV.opp = d.name || 'Friend'; PV.oppTeam = d.team; PV.overs = d.overs; PV.fmt = d.fmt || 'one'; PV.n = d.n || 6; if (d.v !== BUILD.v) toast('You\'re on different versions. Update both phones'); if (d.ai) { PV.mode = 'coop'; PV.team = d.team; PV.aiTeam = d.ai; return sheet(`<h2>Team up</h2><p>You and <b>${pvEsc(PV.opp)}</b> are <b>${d.team}</b>${PV.fmt === 'one' ? ` against the AI's <b>${d.ai}</b>` : ` in a ${PV.n}-team ${PV.fmt === 'rr' ? 'round robin' : 'league'} against the AI`}, ${d.overs} overs. You'll each own a batter, and take turns to bowl overs.</p><button class="btn pri" data-go="pvgteam">Ready</button><button class="btn" data-go="pvquit">Leave</button>`); } PV.mode = 'pvp'; if (!PV.team || PV.team === d.team || CK.poolOf(PV.team) !== CK.poolOf(d.team)) PV.team = CK.poolOf(d.team).find(x => x !== d.team && x === set.team) || CK.poolOf(d.team).find(x => x !== d.team); return pvGuestPick(); }
  if (t === 'team') { PV.oppTeam = d.team; return sheet(`<h2>Ready to play</h2><p>${PV.mode === 'coop' ? `<b>${pvEsc(myName())}</b> and <b>${pvEsc(PV.opp)}</b> (${PV.team}) v the AI (${PV.aiTeam})` : `<b>${pvEsc(myName())}</b> (${PV.team}) v <b>${pvEsc(PV.opp)}</b> (${d.team})`}, ${PV.overs} overs.</p><button class="btn pri" data-go="pvgo">${PV.fmt && PV.fmt !== 'one' ? 'Start the tournament' : 'Start match'}</button><button class="btn" data-go="pvquit">Cancel</button>`); }
  if (t === 'tour') { PV.tour = d.M; if (!PV.tourSeen || PV.inHub) { PV.tourSeen = true; pvTour(); } return; }
  if (t === 'start') return pvBegin(d.c);
  if (t === 'first') { if (PV.co && !PV.host) toast(d.bat === G.m.you ? 'Batting first' : 'Bowling first'); return beginInnings(d.bat); }
  if (t === 'bye') return pvGone();
  if (d.s !== undefined && d.s < PV.seq) return;   // something from a ball we've finished with
  if (t === 'f') { const fr = { T: d.T, k: d.k, h: d.h, d: new Int16Array(d.d) }; if (d.s === PV.seq) PV.buf.push(fr); else if (PV.co && d.s > PV.seq) pvFut(d.s).buf.push(fr); return; }
  if (t === 'res') { if (d.s === PV.seq) PV.res = d; else if (PV.co && d.s > PV.seq) pvFut(d.s).res = d; return; }
  if (t === 'end') { if (d.s === PV.seq) PV.end = d; else if (PV.co && d.s > PV.seq) pvFut(d.s).end = d; return; }
  if (t === 'rvq') { PV.rvq = { t: 0 }; const r = $('rev'); r.querySelector('b').textContent = d.out ? `${PV.opp} given OUT · LBW` : 'Not out'; r.querySelector('span').textContent = `${d.left} review${d.left > 1 ? 's' : ''} left`; $('revN').textContent = d.out ? 'Accept' : 'Carry on'; r.classList.remove('hid'); return; }
  if (t === 'drs') { if (G.phase === 'remote' && d.s === PV.seq) { if (PV.co && d.mk) G.ball = CK.makeBall(d.mk.r, d.mk.t, d.mk.k, d.mk.d, d.mk.s); if (G.ball && G.ball.timeAt) Dir.play([Dir.S.drs(d.L, G.ball)], () => { G.phase = 'remote'; }); } return; }
  PV.inbox[t] = d;
  if (t === 'bowler' && PV.waitBowler) pvWaitBowler();
}
function pvGuestPick() { sheet(`<h2>${pvEsc(PV.opp)} is ${PV.oppTeam}</h2><p>Pick your team for ${PV.fmt === 'one' ? `a ${PV.overs}-over match` : `a ${PV.n}-team ${PV.fmt === 'rr' ? 'round robin' : 'league'}, ${PV.overs} overs a game`}.</p>${pvTeams(PV.oppTeam, PV.team)}<button class="btn pri" data-go="pvgteam">Ready</button><button class="btn" data-go="pvquit">Leave</button>`); }
function pvWaitBowler() {
  G.phase = 'idle'; if (pvGot('bowler')) { const k = PV.inbox.bowler.k; PV.inbox.bowler = null; PV.waitBowler = false; CK.setBowler(G.m, k); G.aiFld = 'normal'; $('hud').classList.remove('hid'); return prep(); }
  PV.waitBowler = true;
}
// what to show at the top while one phone waits on the other
function pvTick() {
  if (!PV.on || !G.m || G.m.done) return pvStatus(''); const o = pvEsc(PV.opp), ph = G.phase;
  if (PV.co) return pvStatus(PV.waitBowler ? (I().bowl === G.m.you ? `${PV.opp} is picking a bowler` : 'The AI is picking a bowler') : ph === 'remote' ? `${PV.opp} is ${G.ub ? 'batting' : 'bowling'}` : ph === 'wait' && !G.ready ? 'Your batter is on strike' : ph === 'aim' ? 'Your over' : '');
  pvStatus(PV.waitBowler ? `${PV.opp} is picking a bowler` : ph === 'aim' && !pvGot('nod') ? `Waiting for ${PV.opp} to get ready` : ph === 'wait' && G.ready && !pvGot('run') ? `Waiting for ${PV.opp} to bowl` : ph === 'review' && G.rvNet ? `${PV.opp} is deciding whether to review` : ph === 'remote' && !PV.buf.length && G.t > .6 ? 'Waiting for the ball…' : '');
}
// batting phone: send a picture of the field 20 times a second
function pvSend(dt) {
  const S = PV.str; S.T += dt; S.ac += dt; if (S.ac < .05) return; S.ac = 0;
  const ks = Object.keys(pool).filter(k => pool[k].live && pool[k].root.visible); if (ump.root.visible) ks.push('ump');
  const nb = ump.b.length, BL = 8 + nb * 4 + 7, D = new Int16Array(5 + ks.length * BL), q = (v, s) => Math.max(-32767, Math.min(32767, Math.round(v * s))), b = W.ball.position;
  D[0] = q(b.x, 100); D[1] = q(b.y, 100); D[2] = q(b.z, 100); D[3] = W.ball.visible ? 1 : 0; D[4] = (W.stumps[0].v ? 1 : 0) | (W.stumps[1].v ? 2 : 0);
  ks.forEach((key, i) => { const a = key === 'ump' ? ump : pool[key], r = a.root, h = a.b[0].position; let o = 5 + i * BL;
    D[o++] = q(r.position.x, 100); D[o++] = q(r.position.y, 100); D[o++] = q(r.position.z, 100); D[o++] = q(Math.atan2(Math.sin(r.rotation.y), Math.cos(r.rotation.y)), 10000); D[o++] = q(r.scale.x, 1000); D[o++] = q(h.x, 1000); D[o++] = q(h.y, 1000); D[o++] = q(h.z, 1000);
    for (const bn of a.b) { const Q = bn.quaternion; D[o++] = q(Q.x, 32000); D[o++] = q(Q.y, 32000); D[o++] = q(Q.z, 32000); D[o++] = q(Q.w, 32000); }
    if (a.bat) { const p = a.bat.position, Q = a.bat.quaternion; D[o++] = q(p.x, 1000); D[o++] = q(p.y, 1000); D[o++] = q(p.z, 1000); D[o++] = q(Q.x, 32000); D[o++] = q(Q.y, 32000); D[o++] = q(Q.z, 32000); D[o++] = q(Q.w, 32000); } });
  Net.send({ t: 'f', s: PV.seq, T: S.T, k: ks, h: G.segs ? 1 : 0, d: D.buffer });
}
// bowling phone: after letting go, watch the ball as it happened on their phone
function pvRemote() {
  const n = G.next; Net.send({ t: 'rel', s: PV.seq, del: G.del, target: n.target, kmh: n.kmh, nb: G.nb });
  G.phase = 'remote'; G.t = 0; Object.assign(PV, { buf: [], pt: null, hitT: null, res: null, end: null, ann: false }); W.ball.visible = false; W.trailOn = false; for (const k in pool) pool[k].live = false; $('mt').classList.add('hid');
}
const PQ0 = new T.Quaternion(), PQ1 = new T.Quaternion();
function pvActor(key) { if (key === 'ump') return ump; if (pool[key]) return pool[key]; const m = /^([A-Z]+)(\d+)([a-z]+)$/.exec(key); if (!m || !CK.TEAMS[m[1]]) return null; const a = actor(m[1], +m[2], m[3]); a.live = false; return a; }
function pvApply(f, g, k) {
  const nb = ump.b.length, BL = 8 + nb * 4 + 7, A = f.d, B = g.d, seen = new Set(), L = (x, y) => x + (y - x) * k;
  f.k.forEach((key, i) => { const a = pvActor(key); if (!a) return; seen.add(a); a.live = false; a.root.visible = true; const j = g.k.indexOf(key), o = 5 + i * BL, D = j < 0 ? A : B, p = j < 0 ? o : 5 + j * BL;
    a.root.position.set(L(A[o], D[p]) / 100, L(A[o + 1], D[p + 1]) / 100, L(A[o + 2], D[p + 2]) / 100); const r0 = A[o + 3] / 10000, r1 = D[p + 3] / 10000; a.root.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * k; a.root.scale.x = A[o + 4] / 1000;
    a.b[0].position.set(L(A[o + 5], D[p + 5]) / 1000, L(A[o + 6], D[p + 6]) / 1000, L(A[o + 7], D[p + 7]) / 1000);
    a.b.forEach((bn, n) => { const x = o + 8 + n * 4, y = p + 8 + n * 4; PQ0.set(A[x], A[x + 1], A[x + 2], A[x + 3]).normalize(); PQ1.set(D[y], D[y + 1], D[y + 2], D[y + 3]).normalize(); bn.quaternion.copy(PQ0).slerp(PQ1, k); });
    if (a.bat) { const x = o + 8 + nb * 4, y = p + 8 + nb * 4; a.bat.position.set(L(A[x], D[y]) / 1000, L(A[x + 1], D[y + 1]) / 1000, L(A[x + 2], D[y + 2]) / 1000); PQ0.set(A[x + 3], A[x + 4], A[x + 5], A[x + 6]).normalize(); PQ1.set(D[y + 3], D[y + 4], D[y + 5], D[y + 6]).normalize(); a.bat.quaternion.copy(PQ0).slerp(PQ1, k); } });
  for (const key in pool) if (!seen.has(pool[key])) pool[key].root.visible = false; ump.root.visible = seen.has(ump);
  W.ball.position.set(L(A[0], B[0]) / 100, L(A[1], B[1]) / 100, L(A[2], B[2]) / 100); W.ball.visible = B[3] > 0; for (const s of [0, 1]) if (B[4] & (1 << s) && !W.stumps[s].v) W.breakStumps(s, 1, 1);
}
function pvPlay(dt) {
  const P = PV, B = P.buf;
  if (P.rvq) { P.rvq.t += dt; $('rev').querySelector('u').style.width = Math.max(0, 100 - P.rvq.t / 8 * 100) + '%'; if (P.rvq.t > 8) review(false); }
  if (!B.length) return batCam(false);
  if (P.pt == null) P.pt = B[0].T; const lead = B[B.length - 1].T - P.pt; P.pt += dt * (lead > 3 ? 2.5 : lead > .45 ? 1.35 : lead < .06 ? .55 : 1);
  while (B.length > 2 && B[1].T <= P.pt) B.shift(); const f = B[0], g = B[1] || f; pvApply(f, g, g === f ? 0 : clamp((P.pt - f.T) / Math.max(.001, g.T - f.T), 0, 1));
  if (g.h && P.hitT == null) { P.hitT = P.pt; G.cam = { base: [0, 6.5, -24], cut: true }; Dir.rec.mark('hit'); }
  if (P.hitT != null) followCam(dt, P.pt - P.hitT); else batCam(false);
  if (P.res && !P.ann && P.pt >= P.res.T) { P.ann = true; if (P.res.b) { const b = P.res.b, k = b.mk; if (PV.co && k) { G.ball = CK.makeBall(k.r, k.t, k.k, k.d, k.s); if (k.bonus != null) G.ball.bonus = k.bonus; } G.fin = b.fin || null; G.throw = b.throw || null; G.kind = b.kind || null; G.pwDone = b.pwDone || null; } G.out = Object.assign({}, P.res.o); announce(); }
  if (P.end && P.ann && P.pt >= P.end.T) pvEndBall();
}
function pvEndBall() {
  const e = PV.end; Object.assign(PV, { end: null, res: null, buf: [], pt: null, hitT: null, ann: false, rvq: null }); $('rev').classList.add('hid');
  if (e.m) { const m = e.m; m.you = G.m.you; m.ai = G.m.ai; if (!PV.co) m.pw = []; m.pvp = 1; G.m = m; CK.restore(G.m); }
  nextBall();
}
// friend tournaments: both phones show the same table; the host starts each match
function pvTour() {
  const M = PV.tour; if (!M) return menu(); PV.inHub = true; PV.tourSeen = true; G.m = null; G.phase = 'idle'; $('hud').classList.add('hid'); pvStatus('');
  const me = PV.host ? M.you : (M.you2 || M.you), mine = t => t === me, them = t => M.you2 ? t === (PV.host ? M.you2 : M.you) : false;
  const tb = Lg.mp.stand(M), i = M.fx.findIndex(f => !f.r), f = M.fx[i], hs = f ? Lg.mp.humans(M, f) : [];
  const who = t => mine(t) ? (M.you2 ? 'You' : 'You two') : them(t) ? pvEsc(PV.opp) : 'AI';
  let top;
  if (M.done) top = `<div class="lotc" style="background:${CK.TEAMS[M.done].main};color:${CK.TEAMS[M.done].ink}"><span class="big">${BADGE[M.done]}</span><div><b>${mine(M.done) ? 'You are the champions!' : them(M.done) ? pvEsc(PV.opp) + ' won it with ' + CK.TEAMS[M.done].short : CK.TEAMS[M.done].name + ' are champions'}</b></div></div>`;
  else if (f && hs.length) top = `<div class="vs"><div>${BADGE[f.a]}<b>${f.a}</b><small>${who(f.a)}</small></div><em>${f.st || 'Next match'}</em><div>${BADGE[f.b]}<b>${f.b}</b><small>${who(f.b)}</small></div></div>${hs.length === 1 && !hs.some(mine) && M.you2 ? `<p class="pvf">${pvEsc(PV.opp)} plays this one. You can watch it live.</p>` : ''}${PV.host ? '<button class="btn pri" data-go="pvtnext">Play next match</button>' : `<p class="pvf">Waiting for ${pvEsc(PV.opp)} to start the next match…</p>`}`;
  else top = PV.host ? '<button class="btn pri" data-go="pvtnext">Play the remaining matches</button>' : `<p class="pvf">Waiting for ${pvEsc(PV.opp)}…</p>`;
  const pos = tb.findIndex(x => x.t === me) + 1;
  sheet(`<div class="hubh"><span>${BADGE[me]}</span><div><h2>Friends ${Lg.mp.name(M).toLowerCase()}</h2><p>${M.you2 ? `You (${me}) v ${pvEsc(PV.opp)} (${PV.host ? M.you2 : M.you})` : `You and ${pvEsc(PV.opp)} as ${M.you}`} · ${pos ? `${pos} of ${M.teams.length}` : ''}</p></div></div>${top}<h4>Table</h4>${Lg.mp.table(M)}${Lg.mp.fx(M)}<button class="btn" data-go="pvquit">Leave the tournament</button>`);
}
function pvTourNext() {
  const M = PV.tour; if (!M || !PV.host) return; const i = Lg.mp.next(M); Net.send({ t: 'tour', M });
  if (i < 0) return pvTour(); const f = M.fx[i], hs = Lg.mp.humans(M, f), toss = Math.random() < .5 ? f.a : f.b; let c;
  if (M.mode === 'coop') { const ai = f.a === M.you ? f.b : f.a; c = { mode: 'coop', a: M.you, b: ai, overs: M.overs, toss, tour: i }; }
  else if (hs.length === 2) c = { mode: 'pvp', a: M.you, b: M.you2, overs: M.overs, toss, tour: i };
  else { const h = hs[0], ai = f.a === h ? f.b : f.a; c = { mode: 'coop', solo: h === M.you ? 'h' : 'g', a: h, b: ai, overs: M.overs, toss, tour: i }; }
  Net.send({ t: 'start', c }); pvBegin(c);
}
function pvResult() {
  const d = G.m.done, won = d.w === G.m.you; G.phase = 'idle'; W.moodT = 1; $('vig').classList.add('hid'); Dir.voice.say(d.w ? (won ? 'win' : 'lose') : 'tie', { pri: 3 }); if (won) { W.cheer = 1.2; W.burst(0, 8, 0, 1.4); snd.roar(true); }
  const watch = PV.solo && PV.solo !== coMe(); sheet(`<h2 style="font-size:42px">${d.w ? (watch ? `${pvEsc(PV.opp)} ${won ? 'won' : 'lost'}` : PV.solo ? (won ? 'You won!' : CK.TEAMS[d.w].name + ' won') : PV.co ? (won ? 'You two won!' : CK.TEAMS[d.w].name + ' won') : won ? 'You beat ' + pvEsc(PV.opp) + '!' : pvEsc(PV.opp) + ' wins') : 'Match tied'}</h2><p>${d.w ? `${CK.TEAMS[d.w].name} won by ${d.by}.` : 'Nothing between you.'}</p>${PV.tour && PV.tourI != null ? '<button class="btn pri" data-go="pvthub">Back to the tournament</button>' : '<button class="btn pri" data-go="menu">Back to menu</button>'}`);
  if (PV.tour && PV.tourI != null && PV.host) { Lg.mp.record(PV.tour, PV.tourI, G.m); Net.send({ t: 'tour', M: PV.tour }); }
}
Net.on('msg', pvMsg); Net.on('close', pvGone);
{ const jq = new URLSearchParams(location.search).get('join'); if (jq) { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]join=[^&]*/, '').replace(/^&/, '?')); setTimeout(() => pvJoin(jq), 400); } }
Dir.tags = () => G.m ? chatTags() : [];
window.__g = { BADGE, aiField, adjustField, zoneBias, fieldNote, showOut, snd, W, cam, Dir, G, step, powerUI, nod, review, prepAgain: () => prep(), render: () => present(1 / 60), MB, R, scene, userSwipe, pressBowl, tapRelease, acts, setMode, set, cam };
requestAnimationFrame(frame);
})();
