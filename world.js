// Stadium: ground, pitch, stands, crowd, lights. All shapes are generated here.
const World = (() => {
const T = THREE, C = h => new T.Color(h);
function tex(w, h, draw, opt = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = opt.an || 4; if (opt.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...opt.repeat); } t.userData = { c }; return t;
}
function build(scene) {
  const w = { t: 0, cheer: 0, fx: [] };
  // sky
  const sky = new T.Mesh(new T.SphereGeometry(420, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float h;void main(){vec3 a=vec3(.20,.16,.34),b=vec3(.045,.055,.15),c=vec3(.012,.016,.05);vec3 k=mix(a,b,smoothstep(.0,.22,h));k=mix(k,c,smoothstep(.2,.7,h));gl_FragColor=vec4(k,1.);}' }));
  sky.renderOrder = -10; scene.add(sky);
  // lights
  scene.add(new T.HemisphereLight(0xeef2ff, 0x5d8450, 1.9));
  const d1 = new T.DirectionalLight(0xfff4e0, 1.9); d1.position.set(40, 50, 30); scene.add(d1);
  const d2 = new T.DirectionalLight(0xcfe0ff, 1.1); d2.position.set(-40, 45, -25); scene.add(d2);
  // ground
  const S = 2048, M = 150, px = v => (v / M + .5) * S;
  const gt = tex(S, S, (x) => {
    x.fillStyle = '#2c7a35'; x.fillRect(0, 0, S, S);
    for (let i = -12; i < 12; i++) { x.fillStyle = i % 2 ? '#3b9440' : '#328639'; x.fillRect(px(i * 5.6), 0, 5.6 / M * S + 1, S); }
    x.globalAlpha = .1; for (let i = -12; i < 12; i++) if (i % 2) { x.fillStyle = '#bff0a0'; x.fillRect(0, px(i * 5.6), S, 5.6 / M * S); }
    x.globalAlpha = .05; for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? '#0c3a12' : '#c8f5a0'; x.fillRect(Math.random() * S, Math.random() * S, 3, 3); }
    x.globalAlpha = 1;
    // square
    x.fillStyle = 'rgba(150,170,90,.28)'; x.fillRect(px(-13), px(-12), 26 / M * S, 24 / M * S);
    for (const o of [-9, -6, 6, 9]) { x.fillStyle = 'rgba(196,178,120,.28)'; x.fillRect(px(o - 1.4), px(-11), 2.8 / M * S, 22 / M * S); }
    // ring
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 4; x.setLineDash([16, 34]); x.beginPath();
    x.arc(px(0), px(10), 27.4 / M * S, 0, Math.PI); x.arc(px(0), px(-10), 27.4 / M * S, Math.PI, Math.PI * 2); x.closePath(); x.stroke(); x.setLineDash([]);
    const r = x.createRadialGradient(S / 2, S / 2, S * .12, S / 2, S / 2, S * .5); r.addColorStop(0, 'rgba(240,255,200,.13)'); r.addColorStop(.6, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,15,10,.45)'); x.fillStyle = r; x.fillRect(0, 0, S, S);
  }, { an: 8 });
  const ground = new T.Mesh(new T.CircleGeometry(74.9, 64), new T.MeshBasicMaterial({ map: gt })); ground.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = .5 + (ground.geometry.attributes.position.array[Math.floor(i / 2) * 3 + i % 2] / M));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const pt = tex(256, 1536, (x, W, H) => {
    x.fillStyle = '#c9ab74'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { x.globalAlpha = .12; x.fillStyle = Math.random() < .5 ? '#8f7444' : '#ecd7a2'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 4, 4 + Math.random() * 16); }
    x.globalAlpha = .3; x.fillStyle = '#9a7c49'; for (const z of [.27, .73]) { x.beginPath(); x.ellipse(W * .5, H * z, 46, 130, 0, 0, 7); x.fill(); }
    x.globalAlpha = 1; const L = 23, X = v => (v / 3.05 + .5) * W, Z = v => (v / L + .5) * H; x.fillStyle = '#fff';
    for (const s of [-1, 1]) { x.fillRect(X(-1.32), Z(10.06 * s) - 2, X(1.32) - X(-1.32), 4); x.fillRect(0, Z(8.84 * s) - 3, W, 6); for (const e of [-1.32, 1.32]) x.fillRect(X(e) - 2, Math.min(Z(8.84 * s), Z(11.2 * s)), 4, Z(11.2) - Z(8.84)); }
  }, { an: 8 });
  const pitch = new T.Mesh(new T.PlaneGeometry(3.05, 23), new T.MeshBasicMaterial({ map: pt })); pitch.rotation.x = -Math.PI / 2; pitch.position.y = .008; scene.add(pitch);
  // rope
  const ropeT = tex(512, 16, (x) => { ['#ffffff', '#ffd21f', '#ffffff', '#2d7bf0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 128, 0, 128, 16); }); }, { repeat: [24, 1] });
  const rope = new T.Mesh(new T.CylinderGeometry(62, 62.25, .42, 96, 1, true), new T.MeshBasicMaterial({ map: ropeT, side: T.DoubleSide })); rope.position.y = .2; scene.add(rope);
  // LED boards
  const ledC = document.createElement('canvas'); ledC.width = 2048; ledC.height = 64; const ledT = new T.CanvasTexture(ledC); ledT.colorSpace = T.SRGBColorSpace; ledT.wrapS = T.RepeatWrapping; ledT.repeat.set(-4, 1);
  w.board = (txt, bg = '#0a1f4d', fg = '#ffffff') => { if (w._b === txt + bg) return; w._b = txt + bg; const x = ledC.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 2048, 64); x.fillStyle = fg; x.font = '800 46px "Saira Condensed",Arial Narrow,sans-serif'; x.textBaseline = 'middle'; const g = x.measureText(txt).width + 90, n = Math.max(1, Math.round(2048 / g)); for (let i = 0; i < n; i++) { x.fillText(txt, i * 2048 / n + 30, 35); x.globalAlpha = .6; x.fillRect((i + 1) * 2048 / n - 26, 26, 14, 14); x.globalAlpha = 1; } ledT.needsUpdate = true; };
  w.board('FIVE OVERS   CSK v MI');
  const led = new T.Mesh(new T.CylinderGeometry(67, 67, 1.3, 72, 1, true), new T.MeshBasicMaterial({ map: ledT, side: T.BackSide })); led.position.y = .75; scene.add(led);
  // stands
  const lathe = (pts, col) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 60), new T.MeshLambertMaterial({ color: col, side: T.DoubleSide, flatShading: true })); scene.add(m); return m; };
  lathe([[72, 0], [72, 2], [94, 12]], 0x27345c); lathe([[94, 12], [94, 16.5]], 0x141c38); lathe([[92, 17.2], [92, 19], [112, 31]], 0x2a3966); lathe([[92, 19.05], [91.6, 17.2], [94, 16.6]], 0xdfe6f5); lathe([[112, 31], [114, 41]], 0x10172e);
  lathe([[93, 39.5], [117, 43.5]], 0xe6ebf6); lathe([[93, 39.5], [93, 40.6], [117, 44.6]], 0x8b97b8);
  // aisles
  { const g = new T.BoxGeometry(.9, .12, 24), im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0x93a0c4 }), 24), o = new T.Object3D(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.position.set(Math.sin(a) * 83, 7.15, Math.cos(a) * 83); o.rotation.set(0, a, 0); o.rotateX(-Math.atan2(10, 22)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } scene.add(im); }
  // crowd, one point sprite per person
  { const pos = [], col = [], skin = [], sd = []; const shirts = ['#ffd21f', '#ffd21f', '#ffcf10', '#f7e06a', '#1d63c8', '#2d7bf0', '#f4f4f4', '#e2483a', '#1b2340', '#ff9a3d'], sk = ['#8a5a3c', '#a06b48', '#6f452c', '#b98159'];
    const tier = (r0, y0, r1, y1, rows, gap) => { for (let j = 0; j < rows; j++) { const k = (j + .4) / rows, r = r0 + (r1 - r0) * k, y = y0 + (y1 - y0) * k, n = Math.floor(Math.PI * 2 * r / gap); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .5 + (j % 2) * .5) / n * Math.PI * 2; if (Math.random() < .07) continue; const am = ((a / (Math.PI * 2) * 24) % 1 + 1) % 1; if (y0 < 10 && (am < .05 || am > .95)) continue; if (Math.abs(Math.sin(a)) * r < 7 && y < 6.5) continue; pos.push(Math.sin(a) * r, y + .75, Math.cos(a) * r); const c = C(shirts[Math.floor(Math.random() * shirts.length)]), s = C(sk[Math.floor(Math.random() * 4)]), l = .6 + .4 * Math.random(); col.push(c.r * l, c.g * l, c.b * l); skin.push(s.r, s.g, s.b); sd.push(Math.random()); } } };
    tier(72.8, 2.4, 93.5, 11.8, 13, 1.35); tier(93, 19.6, 111.5, 30.7, 11, 1.5);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('col', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skn', new T.Float32BufferAttribute(skin, 3)); g.setAttribute('sd', new T.Float32BufferAttribute(sd, 1));
    w.crowdMat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, ch: { value: 0 }, sc: { value: 900 } },
      vertexShader: 'attribute vec3 col;attribute vec3 skn;attribute float sd;varying vec3 vc;varying vec3 vs;varying float up;uniform float t;uniform float ch;uniform float sc;void main(){vc=col;vs=skn;vec3 p=position;float w=abs(sin(t*(5.+sd*4.)+sd*40.));up=ch*w;p.y+=ch*w*.8+sin(t*1.5+sd*30.)*.04;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=1.75*sc/max(1.,-m.z);}',
      fragmentShader: 'varying vec3 vc;varying vec3 vs;varying float up;void main(){vec2 p=gl_PointCoord*2.-1.;float head=length((p-vec2(0.,-.42))/vec2(.3,.36));vec2 b=(p-vec2(0.,.55))/vec2(.62,.62);float body=max(abs(b.x),abs(b.y));vec3 c;if(head<1.){c=p.y<-.55?vs*.25:vs;}else if(body<1.){c=vc;}else if(up>.25&&abs(abs(p.x)-.6)<.13&&p.y<.2&&p.y>-.9){c=vs;}else discard;gl_FragColor=vec4(pow(c,vec3(.4545))*.92,1.);}' });
    const pts = new T.Points(g, w.crowdMat); pts.frustumCulled = false; scene.add(pts); }
  // sight screens
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(13, 6, .5), new T.MeshBasicMaterial({ color: 0x1a2650 })); m.position.set(0, 3.1, s * 69.5); scene.add(m); const e = new T.Mesh(new T.BoxGeometry(13.6, 6.5, .3), new T.MeshBasicMaterial({ color: 0xd9e1f2 })); e.position.set(0, 3.1, s * 69.9); scene.add(e); }
  // floodlights
  const lt = tex(128, 96, (x) => { x.fillStyle = '#1b2442'; x.fillRect(0, 0, 128, 96); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const g = x.createRadialGradient(13 + i * 20.5, 14 + j * 23, 1, 13 + i * 20.5, 14 + j * 23, 11); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#fff9e2'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(i * 20.5 + 2, j * 23 + 3, 22, 22); } });
  const gl = tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,248,224,.55)'); g.addColorStop(.5, 'rgba(190,205,255,.13)'); g.addColorStop(1, 'rgba(160,180,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  w.glowTex = gl;
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2, r = 124; const grp = new T.Group(); grp.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); grp.lookAt(0, 0, 0);
    const pole = new T.Mesh(new T.CylinderGeometry(.9, 1.8, 62, 6), new T.MeshLambertMaterial({ color: 0x59678f })); pole.position.y = 31; grp.add(pole);
    const pan = new T.Mesh(new T.PlaneGeometry(17, 12), new T.MeshBasicMaterial({ map: lt })); pan.position.set(0, 63, 1.4); pan.rotation.x = .42; grp.add(pan);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: gl, blending: T.AdditiveBlending, depthWrite: false, opacity: .8 })); sp.scale.set(62, 62, 1); sp.position.set(0, 63, 3); grp.add(sp); scene.add(grp); }
  // stumps
  const stumpM = new T.MeshLambertMaterial({ color: 0xf2d27c, emissive: 0x3a2500 }), bailM = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x111111 });
  w.stumps = [-1, 1].map(s => { const g = new T.Group(); g.position.set(0, 0, s * 10.06); const parts = []; for (let i = -1; i <= 1; i++) { const m = new T.Mesh(new T.CylinderGeometry(.027, .027, .72, 7), stumpM); m.position.set(i * .105, .36, 0); g.add(m); parts.push(m); } for (const b of [-.052, .052]) { const m = new T.Mesh(new T.CylinderGeometry(.018, .018, .11, 6), bailM.clone()); m.rotation.z = Math.PI / 2; m.position.set(b, .735, 0); g.add(m); parts.push(m); } scene.add(g); return { g, parts, home: parts.map(p => ({ p: p.position.clone(), r: p.rotation.clone() })), v: null }; });
  w.resetStumps = () => w.stumps.forEach(s => { s.v = null; s.parts.forEach((p, i) => { p.position.copy(s.home[i].p); p.rotation.copy(s.home[i].r); if (p.material.emissive) p.material !== stumpM && p.material.emissive.setHex(0x111111); }); });
  w.breakStumps = (end, hard = 1, dir = 1) => { const s = w.stumps[end]; if (s.v) return; s.v = s.parts.map((p, i) => ({ x: CK.gauss(.8), y: i > 2 ? 2.5 + Math.random() * 2.4 : hard ? .4 + Math.random() * 1.6 : 0, z: dir * (i > 2 ? 1 + Math.random() * 3 : hard ? 1 + Math.random() * 4 : 0), rx: CK.gauss(7) + dir * 3, rz: CK.gauss(6), still: i <= 2 && (!hard || (i === 1 ? false : Math.random() < .5)) })); s.parts.forEach((p, i) => i > 2 && p.material.emissive.setHex(0xff3b1f)); };
  // ball
  w.ball = new T.Mesh(new T.IcosahedronGeometry(.062, 2), new T.MeshBasicMaterial({ color: 0xffffff })); scene.add(w.ball);
  w.glow = new T.Sprite(new T.SpriteMaterial({ map: gl, blending: T.AdditiveBlending, depthWrite: false, opacity: .75 })); w.glow.scale.set(.55, .55, 1); w.ball.add(w.glow);
  const shadowT = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  w.ballShadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadowT, transparent: true, depthWrite: false })); w.ballShadow.rotation.x = -Math.PI / 2; w.ballShadow.position.y = .03; scene.add(w.ballShadow);
  const TN = 16; w.trail = new T.InstancedMesh(new T.IcosahedronGeometry(.055, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending }), TN); w.trail.frustumCulled = false; scene.add(w.trail); w.tp = []; w.trailOn = false;
  // pitch marker and timing ring
  const ringT = tex(128, 128, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 11; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 13, 0, 7); x.fill(); });
  w.mark = new T.Mesh(new T.PlaneGeometry(.62, .62), new T.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, depthTest: false, color: 0xff5a3c })); w.mark.rotation.x = -Math.PI / 2; w.mark.position.y = .03; w.mark.renderOrder = 3; w.mark.visible = false; scene.add(w.mark);
  w.line = new T.Mesh(new T.PlaneGeometry(.09, 1), new T.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: .55, depthWrite: false, depthTest: false })); w.line.rotation.order = 'YXZ'; w.line.visible = false; w.line.renderOrder = 2; scene.add(w.line);
  const ring2 = tex(128, 128, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 57, 0, 7); x.stroke(); });
  w.ring = new T.Sprite(new T.SpriteMaterial({ map: ring2, transparent: true, depthWrite: false, depthTest: false })); w.ring.renderOrder = 5; w.ring.visible = false; scene.add(w.ring);
  // confetti
  const CN = 220, cp = new Float32Array(CN * 3), cc = new Float32Array(CN * 3); for (let i = 0; i < CN; i++) { const c = C(CK.pick(['#ffd21f', '#ff5a3c', '#ffffff', '#49a7ff', '#7be07a'])); cc.set([c.r, c.g, c.b], i * 3); cp[i * 3 + 1] = -50; }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('color', new T.BufferAttribute(cc, 3)); const conf = new T.Points(cg, new T.PointsMaterial({ size: .55, vertexColors: true })); conf.frustumCulled = false; conf.visible = false; scene.add(conf); const cv = []; let cl = 0;
  w.burst = (x, y, z, n = 1) => { cl = 2.6; conf.visible = true; for (let i = 0; i < CN; i++) { cp.set([x, y, z], i * 3); const a = Math.random() * 6.28, e = Math.random() * 1.4, v = (6 + Math.random() * 13) * n; cv[i] = [Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v + 4, Math.sin(a) * Math.cos(e) * v]; } };
  const o = new T.Object3D(); let last = new T.Vector3();
  w.update = dt => {
    w.t += dt; w.cheer = Math.max(w.idle || .05, w.cheer - dt * .32); w.crowdMat.uniforms.t.value = w.t; w.crowdMat.uniforms.ch.value = w.cheer; ledT.offset.x -= dt * .035 * (1 + w.cheer * 2);
    for (const s of w.stumps) if (s.v) s.parts.forEach((p, i) => { const v = s.v[i]; if (v.still) return; v.y -= 9.8 * dt; p.position.x += v.x * dt; p.position.y += v.y * dt; p.position.z += v.z * dt; p.rotation.x += v.rx * dt; p.rotation.z += v.rz * dt; if (p.position.y < .04) { p.position.y = .04; v.y *= -.3; v.x *= .5; v.z *= .5; v.rx *= .4; v.rz *= .4; } });
    const b = w.ball.position; w.ballShadow.position.set(b.x, .03, b.z); const k = .22 + Math.min(1.2, b.y * .09); w.ballShadow.scale.set(k, k, 1); w.ballShadow.material.opacity = Math.max(.15, .8 - b.y * .06); w.ballShadow.visible = w.ball.visible;
    if (w.trailOn && w.ball.visible) { const step = last.distanceTo(b); if (step > .02) { w.tp.unshift(b.clone()); last.copy(b); if (w.tp.length > TN) w.tp.pop(); } } else if (w.tp.length) w.tp.pop();
    for (let i = 0; i < TN; i++) { const p = w.tp[i]; if (p) { o.position.copy(p); const q = (1 - i / TN) * (w.trailScale || 1); o.scale.set(q, q, q); } else { o.position.set(0, -20, 0); o.scale.set(.01, .01, .01); } o.updateMatrix(); w.trail.setMatrixAt(i, o.matrix); } w.trail.instanceMatrix.needsUpdate = true;
    if (cl > 0) { cl -= dt; for (let i = 0; i < CN; i++) { const v = cv[i]; v[1] -= 9 * dt; v[0] *= .985; v[2] *= .985; cp[i * 3] += v[0] * dt; cp[i * 3 + 1] += v[1] * dt; cp[i * 3 + 2] += v[2] * dt; } cg.attributes.position.needsUpdate = true; if (cl <= 0) conf.visible = false; }
  };
  return w;
}
return { build, tex };
})();
