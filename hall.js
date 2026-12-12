// The auction hall: franchise tables in front of a stage, an auctioneer with a gavel, a big screen with the lot,
// and purse boards on the sides. League.js drives it: show, lot, bid, sold, unsold, purses, hide.
const Hall = (() => {
  const T = THREE, V3 = T.Vector3, PI = Math.PI, C = Actors.CLIPS;
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // seated bidder: paddle arm up and a little wave; gavel: lift and bring it down
  C.paddle = (a, t) => { C.sit(a, t); const k = sm(t / .22); a.E('ra', -2.75 * k, 0, -.18 + Math.sin(t * 9) * .06 * k); a.E('rf', -.2 * k); a.E('spine', .02); a.E('head', -.12 * k, (a.look || 0) * .3, 0); };
  C.chat2 = (a, t) => { C.sit(a, t); a.E('head', .05, (a.look || 0) * .5 + Math.sin(t * 1.3 + a.ph) * .25, 0); a.E('la', -.9, .2, .25); a.E('lf', -1.2 + Math.sin(t * 5 + a.ph) * .2); };
  C.gavel = (a, t) => { C.stand(a, t); const up = sm(t / .3), dn = sm((t - .42) / .08); a.E('ra', -1.05 - .95 * up + 1.0 * dn, 0, -.2); a.E('rf', -.9 + .5 * dn); a.E('head', .12, 0, 0); };
  C.auct = (a, t) => { C.stand(a, t); a.E('ra', -.95 + Math.sin(t * 2.2) * .12, 0, -.25); a.E('rf', -1.1 + Math.sin(t * 3.1) * .15); a.E('la', -.5 + Math.sin(t * 1.7 + 1) * .25, 0, .25); a.E('lf', -.9); a.E('head', 0, Math.sin(t * .6) * .45, 0); };

  let shotT = 0, scene = null, cam, on = false, tabs = {}, auct, scr, sx, stex, pb, px, ptex, t = 0, shot = { k: 'wide', t: 0 }, info = null, fontOK = false, purse = {}, squadN = {}, lead = null;
  const imgs = {};
  const lam = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const glow = c => new T.MeshBasicMaterial({ color: c });
  const badgeImg = (t, BADGE, cb) => { if (imgs[t]) return imgs[t].ok ? imgs[t] : null; const i = new Image(); imgs[t] = i; i.onload = () => { i.ok = true; cb && cb(); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(BADGE[t].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ')); return null; };
  let TM = null, BG = null;
  const box = (g, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const font = (px, w = 400) => `${w} ${px}px ${fontOK ? 'AB' : 'system-ui'},sans-serif`;
  const cr = v => '₹' + (v >= 1 ? +v.toFixed(2) + ' cr' : Math.round(v * 100) + ' lakh');

  function build(teams) {
    scene = new T.Scene(); scene.background = new T.Color(0x0b0926); scene.fog = new T.Fog(0x0b0926, 26, 52);
    cam = new T.PerspectiveCamera(50, 1, .1, 120);
    scene.add(new T.HemisphereLight(0xcfd4ff, 0x2a1d5c, 1.15)); const d = new T.DirectionalLight(0xffffff, 1.1); d.position.set(4, 12, 8); scene.add(d);
    const sp = new T.PointLight(0x7f8cff, 1.2, 30); sp.position.set(0, 6, -8); scene.add(sp);
    // carpet with a small diamond pattern
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#17134a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#211b63'; x.beginPath(); x.moveTo(64, 34); x.lineTo(94, 64); x.lineTo(64, 94); x.lineTo(34, 64); x.fill(); x.fillStyle = '#2d2690'; x.fillRect(62, 62, 4, 4);
    const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(18, 15); tx.colorSpace = T.SRGBColorSpace;
    const fl = new T.Mesh(new T.PlaneGeometry(40, 34), lam(0xffffff, { map: tx })); fl.rotation.x = -PI / 2; fl.position.z = -2; scene.add(fl);
    const g = new T.Group(); scene.add(g);
    // walls with light strips
    const wall = lam(0x110d36); box(g, 40, 13, .2, 0, 6.5, -14.4, wall); for (const s of [-1, 1]) { const w = box(g, .2, 13, 34, s * 19, 6.5, -2, wall); for (let k = 0; k < 7; k++) box(g, .08, 8, .14, s * 18.85, 5, -12 + k * 4.4, glow(k % 2 ? 0x6b3df0 : 0x4a52ff)); }
    // stage, podium and screens
    box(g, 17, .6, 5, 0, .3, -11.6, lam(0x221b5a)); box(g, 17, .07, .06, 0, .62, -9.1, glow(0x4a52ff)); box(g, 17, .06, .06, 0, .05, -9.08, glow(0xffe14d));
    const pod = box(g, 1.7, 1.15, .8, 0, .6 + .575, -10.3, lam(0x0b0a14));
    const pc = document.createElement('canvas'); pc.width = 512; pc.height = 340; const pcx = pc.getContext('2d');
    const drawPod = () => { pcx.fillStyle = '#4a52ff'; pcx.fillRect(0, 0, 512, 340); pcx.fillStyle = '#0b0a14'; pcx.fillRect(0, 0, 512, 92); pcx.fillStyle = '#ffe14d'; pcx.font = font(62); pcx.textAlign = 'center'; pcx.textBaseline = 'middle'; pcx.fillText('VOOP 27', 256, 48); pcx.fillStyle = '#fff'; pcx.font = font(92); pcx.fillText('AUCTION', 256, 200); pcx.fillStyle = '#ffe14d'; pcx.fillRect(40, 280, 432, 14); };
    drawPod(); const ptx = new T.CanvasTexture(pc); ptx.colorSpace = T.SRGBColorSpace; const pf = new T.Mesh(new T.PlaneGeometry(1.6, 1.06), new T.MeshBasicMaterial({ map: ptx })); pf.position.set(0, 1.18, -9.89); g.add(pf); pod.userData.redraw = () => { drawPod(); ptx.needsUpdate = true; };
    box(g, .34, .06, .24, .45, 1.8, -10.35, lam(0x6b3a1e));
    scr = document.createElement('canvas'); scr.width = 1024; scr.height = 448; sx = scr.getContext('2d'); stex = new T.CanvasTexture(scr); stex.colorSpace = T.SRGBColorSpace;
    box(g, 14.6, 6.6, .2, 0, 5.4, -14.15, lam(0x05040f)); const sm1 = new T.Mesh(new T.PlaneGeometry(14, 6.125), new T.MeshBasicMaterial({ map: stex, toneMapped: false })); sm1.position.set(0, 5.4, -14.03); g.add(sm1);
    pb = document.createElement('canvas'); pb.width = 512; pb.height = 640; px = pb.getContext('2d'); ptex = new T.CanvasTexture(pb); ptex.colorSpace = T.SRGBColorSpace;
    for (const s of [-1, 1]) { const f = box(g, 4.4, 5.4, .14, s * 12.4, 4.6, -12.6, lam(0x05040f)); f.rotation.y = -s * .55; const m = new T.Mesh(new T.PlaneGeometry(4.1, 5.12), new T.MeshBasicMaterial({ map: ptex, toneMapped: false })); m.position.set(s * 12.4 + s * -.06 * Math.sin(.55), 4.6, -12.6 + .08); m.rotation.y = -s * .55; m.position.z += .02; g.add(m); }
    // the auctioneer in a dark suit
    const kitA = { id: 'AUC', main: '#1a1d2b', accent: '#1a1d2b', trim: '#c9a227', pants: '#14161f', dark: '#101218', style: 'plain' };
    auct = new Actors.Actor({ n: '', s: '', num: '', look: { skin: 2, beard: 0, hair: 0, grey: 1 } }, kitA, 'coach'); auct.at(0, -10.95, 0); auct.root.position.y = .6; auct.sh.forEach(q => q.visible = false); g.add(auct.root); auct.play('auct', {});
    const gv = new T.Group(); { const h = new T.Mesh(new T.CylinderGeometry(.018, .018, .3, 8), lam(0x5a3418)); h.position.y = -.42; gv.add(h); const hd = new T.Mesh(new T.CylinderGeometry(.05, .05, .16, 12), lam(0x6b3a1e)); hd.rotation.z = PI / 2; hd.position.y = -.56; gv.add(hd); } auct.b[6].add(gv);
    // tables: front row nearest the stage
    const xs = [-8.6, -4.3, 0, 4.3, 8.6], white = lam(0xf4f1ea), chairM = lam(0x2b2950);
    teams.forEach((tm, i) => {
      const k = TM[tm], tx0 = xs[i % 5] + (i >= 5 ? 0 : 0), tz = i < 5 ? -4.6 : .6, grp = new T.Group(); grp.position.set(tx0, 0, tz); g.add(grp);
      const top = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, .06, 32), white); top.position.y = .76; grp.add(top);
      const skirt = new T.Mesh(new T.CylinderGeometry(1.18, 1.26, .74, 32, 1, true), lam(k.main, { side: T.DoubleSide })); skirt.position.y = .37; grp.add(skirt);
      const hem = new T.Mesh(new T.TorusGeometry(1.2, .025, 6, 40), glow(k.accent || '#ffffff')); hem.rotation.x = PI / 2; hem.position.y = .5; grp.add(hem);
      // lit team sign on a pole, readable from every side
      const pole = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.5, 8), lam(0x0b0a14)); pole.position.set(0, 2.0, -.2); grp.add(pole);
      const sc = document.createElement('canvas'); sc.width = 256; sc.height = 192; const scx = sc.getContext('2d'), stx = new T.CanvasTexture(sc); stx.colorSpace = T.SRGBColorSpace;
      const sign = new T.Mesh(new T.BoxGeometry(1.0, .72, 1.0), new T.MeshBasicMaterial({ map: stx, toneMapped: false })); sign.position.set(0, 3.4, -.2); grp.add(sign);
      const drawSign = hot => { scx.fillStyle = hot ? '#ffe14d' : k.main; scx.fillRect(0, 0, 256, 192); scx.strokeStyle = '#0b0a14'; scx.lineWidth = 12; scx.strokeRect(6, 6, 244, 180); const im = badgeImg(tm, BG, () => { drawSign(false); stx.needsUpdate = true; }); if (im) scx.drawImage(im, 20, 34, 124, 124); scx.fillStyle = hot ? '#0b0a14' : k.ink; scx.font = font(tm.length > 3 ? 48 : 60); scx.textAlign = 'center'; scx.textBaseline = 'middle'; scx.fillText(tm, 198, 100); stx.needsUpdate = true; };
      drawSign(false);
      // three reps in team shirts behind the table, facing the stage
      const reps = [-.62, 0, .62].map((th, j) => {
        const cx = Math.sin(th) * 1.5, cz = Math.cos(th) * 1.5;
        const ch = box(grp, .52, .07, .5, cx, .45, cz, chairM); ch.rotation.y = th; const bk = box(grp, .52, .62, .06, cx + Math.sin(th) * .27, .78, cz + Math.cos(th) * .27, chairM); bk.rotation.y = th;
        const look = { skin: Math.floor(Math.random() * 6), beard: Math.random() < .4 ? 1 : 0, hair: Math.random() < .12 ? 1 : 0, grey: Math.random() < .15 ? 1 : 0 };
        const a = new Actors.Actor({ n: '', s: '', num: '', look }, k, j === 1 && i % 3 === 0 ? 'coach' : undefined); a.at(tx0 + cx, tz + cz - .05, th + PI); a.sh.forEach(q => q.visible = false); a.root.position.y = 0; g.add(a.root); a.look = (Math.random() - .5) * .6; a.play(Math.random() < .3 ? 'chat2' : 'sit', {}); a.t = Math.random() * 5;
        return a;
      });
      const pad = new T.Group(); { const s = new T.Mesh(new T.CylinderGeometry(.014, .014, .34, 6), lam(0xdedede)); s.position.y = -.45; pad.add(s); const pc2 = document.createElement('canvas'); pc2.width = pc2.height = 128; const c2 = pc2.getContext('2d'); c2.fillStyle = k.main; c2.beginPath(); c2.arc(64, 64, 62, 0, 7); c2.fill(); c2.lineWidth = 10; c2.strokeStyle = '#fff'; c2.stroke(); c2.fillStyle = k.ink; c2.font = font(tm.length > 3 ? 36 : 44); c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(tm, 64, 68); const pt = new T.CanvasTexture(pc2); pt.colorSpace = T.SRGBColorSpace; const dsk = new T.Mesh(new T.CircleGeometry(.15, 24), new T.MeshBasicMaterial({ map: pt, side: T.DoubleSide, toneMapped: false })); dsk.position.y = -.7; pad.add(dsk); }
      pad.visible = false; reps[1].b[6].add(pad);
      tabs[tm] = { x: tx0, z: tz, reps, pad, drawSign, hot: 0 };
    });
  }
  // ---------- drawing the screens ----------
  function drawScreen() {
    const c = sx, W = 1024, H = 448; c.fillStyle = '#0c0a2a'; c.fillRect(0, 0, W, H); if (!info) return; const k = TM[info.team] || TM[Object.keys(TM)[0]];
    c.fillStyle = k.main; c.fillRect(0, 0, 300, H); c.fillStyle = '#0b0a14'; c.fillRect(300, 0, 8, H);
    const im = badgeImg(info.team, BG, () => { drawScreen(); stex.needsUpdate = true; }); if (im) c.drawImage(im, 45, 70, 210, 210);
    c.fillStyle = k.ink; c.font = font(30); c.textAlign = 'center'; c.fillText(info.from || '', 150, 330); c.font = font(26); c.fillText(info.ro, 150, 372);
    c.textAlign = 'left'; c.fillStyle = '#b9b0ff'; c.font = font(28); c.fillText(`${info.set.toUpperCase()}  ·  LOT ${info.k}/${info.n}`, 340, 58);
    c.fillStyle = '#ffffff'; let fs = 70; c.font = font(fs); while (c.measureText(info.name).width > 500 && fs > 36) { fs -= 4; c.font = font(fs); } c.fillText(info.name, 340, 130);
    c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(930, 104, 62, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = '#0b0a14'; c.stroke(); c.fillStyle = '#0b0a14'; c.textAlign = 'center'; c.font = font(54); c.fillText(info.ovr, 930, 122); c.font = font(16); c.fillText('RATING', 930, 150);
    c.textAlign = 'left'; c.fillStyle = '#dfe2ff'; c.font = font(26); c.fillText(`Bat ${info.batR}${info.bowlR ? '   ·   Bowl ' + info.bowlR : ''}${info.os ? '   ·   Overseas' : ''}`, 340, 186);
    c.fillStyle = '#1d1866'; c.fillRect(340, 230, 650, 170); c.strokeStyle = info.sold ? '#ffe14d' : '#4a52ff'; c.lineWidth = 6; c.strokeRect(340, 230, 650, 170);
    c.fillStyle = '#b9b0ff'; c.font = font(24); c.fillText(info.by ? (info.sold ? 'SOLD FOR' : 'CURRENT BID') : 'BASE PRICE', 366, 272);
    c.fillStyle = '#ffffff'; c.font = font(64); c.fillText(cr(info.bid), 366, 344);
    if (info.by) { const bi = badgeImg(info.by, BG, () => { drawScreen(); stex.needsUpdate = true; }); if (bi) c.drawImage(bi, 840, 262, 110, 110); c.fillStyle = '#dfe2ff'; c.font = font(26); c.textAlign = 'right'; c.fillText(TM[info.by].short, 826, 382); c.textAlign = 'left'; }
    if (info.sold || info.unsold) { c.save(); c.translate(690, 150); c.rotate(-.12); c.fillStyle = info.unsold ? '#8a8aa8' : '#ff3d5a'; c.strokeStyle = '#0b0a14'; c.lineWidth = 8; c.fillRect(-150, -48, 300, 96); c.strokeRect(-150, -48, 300, 96); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = font(62); c.fillText(info.unsold ? 'UNSOLD' : 'SOLD', 0, 22); c.restore(); }
    stex.needsUpdate = true;
  }
  function drawPurse() {
    const c = px; c.fillStyle = '#0c0a2a'; c.fillRect(0, 0, 512, 640); c.fillStyle = '#ffe14d'; c.font = font(40); c.textAlign = 'center'; c.fillText('PURSE LEFT', 256, 58);
    const ids = Object.keys(tabs); ids.forEach((t, i) => { const y = 92 + i * 54; c.fillStyle = t === lead ? '#ffe14d33' : i % 2 ? '#151245' : '#100d38'; c.fillRect(16, y, 480, 50); const im = badgeImg(t, BG, () => drawPurse()); if (im) c.drawImage(im, 26, y + 5, 40, 40); c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = font(28); c.fillText(t, 80, y + 36); c.textAlign = 'right'; c.fillStyle = '#dfe2ff'; c.font = font(26); c.fillText(purse[t] != null ? cr(purse[t]) : '', 400, y + 36); c.fillStyle = '#b9b0ff'; c.font = font(22); c.fillText(squadN[t] != null ? squadN[t] + 'p' : '', 484, y + 35); });
    ptex.needsUpdate = true;
  }
  // ---------- camera ----------
  const port = () => cam.aspect < 1;
  function setShot(k, tm) { shot = { k, t: 0, tm }; }
  function camera(dt) {
    shot.t += dt; const s = shot, P = port(); let p, l, f;
    if (s.k === 'table' && tabs[s.tm]) { const b = tabs[s.tm], side = b.x > 0 ? -1 : 1; p = [b.x + side * (1.5 + s.t * .08), 1.85, b.z - 3.2 + s.t * .1]; l = [b.x + side * .2, 1.25, b.z + 1.0]; f = P ? 58 : 40; }
    else if (s.k === 'auct') { p = [1.5 - s.t * .1, 2.5, -5.7]; l = [0, 1.9, -10.6]; f = P ? 50 : 32; }
    else if (s.k === 'screen') { p = [Math.sin(t * .2) * .4, 4.6, -2.2 + s.t * .15]; l = [0, 5.3, -14]; f = P ? 62 : 46; }
    else { p = [Math.sin(t * .09) * 3.2, P ? 8.2 : 6.4, P ? 14.5 : 12.5]; l = [0, 2.2, -8.5]; f = P ? 64 : 48; }
    cam.position.set(...p); cam.lookAt(...l); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  }
  // ---------- the API ----------
  return {
    on: () => on,
    show(teams, TEAMS, BADGE) { TM = TEAMS; BG = BADGE; if (!scene || Object.keys(tabs).join() !== teams.join()) { tabs = {}; build(teams); } on = true; document.body.classList.add('hall'); setShot('wide');
      if (!fontOK && document.fonts) document.fonts.load('40px AB').then(() => { fontOK = true; Object.values(tabs).forEach(b => b.drawSign(b.hot > 0)); drawScreen(); drawPurse(); }).catch(() => { }); drawPurse(); },
    hide() { on = false; document.body.classList.remove('hall'); },
    lot(o) { info = Object.assign({ bid: o.base, by: null, sold: false, unsold: false }, o); lead = null; drawScreen(); drawPurse(); setShot('screen'); clearTimeout(shotT); shotT = setTimeout(() => on && setShot('wide'), 1600); },
    bid(tm, amt) { if (!info) return; info.bid = amt; info.by = tm; lead = tm; drawScreen(); drawPurse(); const b = tabs[tm]; if (!b) return; b.reps[1].play('paddle', {}); b.pad.visible = true; b.hot = 1.2; b.drawSign(true); clearTimeout(b.tm); b.tm = setTimeout(() => { b.reps[1].play('sit', {}); b.pad.visible = false; }, 1300);
      if (Math.random() < .42 || shot.k === 'screen') { setShot('table', tm); clearTimeout(shotT); shotT = setTimeout(() => on && setShot(Math.random() < .3 ? 'auct' : 'wide'), 1400); }
      auct.play('auct', {}); },
    sold(tm, amt) { if (!info) return; info.bid = amt; info.by = tm; info.sold = true; lead = tm; drawScreen(); drawPurse(); auct.play('gavel', {}); setShot('auct'); clearTimeout(shotT); shotT = setTimeout(() => { if (!on) return; setShot('table', tm); const b = tabs[tm]; if (b) b.reps.forEach((a, j) => a.play(j === 1 ? 'paddle' : 'chat2', {})); setTimeout(() => b && b.reps.forEach(a => a.play('sit', {})), 1500); }, 900); },
    unsold() { if (!info) return; info.unsold = true; drawScreen(); auct.play('gavel', {}); setShot('auct'); },
    purses(p, n) { purse = Object.assign({}, p); squadN = n || {}; drawPurse(); },
    render(R, dt) {
      t += dt; const w = R.domElement.width, h = R.domElement.height; if (cam.aspect !== w / h) { cam.aspect = w / h; cam.updateProjectionMatrix(); }
      auct.update(dt); for (const k in tabs) { const b = tabs[k]; b.reps.forEach(a => a.update(dt)); if (b.hot > 0) { b.hot -= dt; if (b.hot <= 0) b.drawSign(false); } }
      camera(dt); R.render(scene, cam);
    }
  };
})();
