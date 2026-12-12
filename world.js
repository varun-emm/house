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
  const skyU = { hor: { value: new T.Color(.20, .16, .34) }, mid: { value: new T.Color(.045, .055, .15) }, top: { value: new T.Color(.012, .016, .05) }, sun: { value: new T.Vector3(0, 1, 0) }, sunC: { value: new T.Color(0, 0, 0) }, cl: { value: 0 }, clC: { value: new T.Color(.3, .32, .36) }, t: { value: 0 }, fl: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(420, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 hor,mid,top,sun,sunC,clC;uniform float cl,t,fl;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float h=d.y;vec3 k=mix(hor,mid,smoothstep(.0,.22,h));k=mix(k,top,smoothstep(.2,.75,h));
float s=max(dot(d,normalize(sun)),0.);k+=sunC*(pow(s,900.)*6.+pow(s,24.)*.35+pow(s,4.)*.12);
if(cl>0.&&h>-.05){vec2 p=d.xz/(h+.25)*2.2+vec2(t*.02,t*.008);float n=vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;float c=smoothstep(.62-cl*.5,.9,n)*cl*smoothstep(-.05,.12,h);k=mix(k,clC*(.75+.35*n),c);}
k+=vec3(.75,.8,1.)*fl*(.4+.6*smoothstep(0.,.5,h));gl_FragColor=vec4(k,1.);}` }));
  sky.renderOrder = -10; scene.add(sky);
  // lights
  const hemi = new T.HemisphereLight(0xeef2ff, 0x5d8450, 1.9); scene.add(hemi); w.hemiI = 1.9;
  const d1 = new T.DirectionalLight(0xfff4e0, 1.9); d1.position.set(40, 50, 30); scene.add(d1); w.d1 = d1;
  const d2 = new T.DirectionalLight(0xcfe0ff, 1.1); d2.position.set(-40, 45, -25); scene.add(d2); w.d2 = d2;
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
    const paint = (t, X, Z, rot, size, col) => { x.save(); x.translate(px(X), px(Z)); x.rotate(rot); x.font = `800 ${size}px "Saira Condensed",Arial Narrow,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = .62; x.fillStyle = col; x.fillText(t, 0, 0); x.restore(); };
    paint('SIXR', 0, -37, 0, 120, '#f4ffd0'); paint('YORKA', 0, 37, Math.PI, 110, '#ffffff'); paint('GOOGLY', 41, 0, -Math.PI / 2, 104, '#ffffff'); paint('DUGOUT DOSA', -41, 0, Math.PI / 2, 84, '#fff0c0');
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
  const LW = 4096, LH = 66, ledC = document.createElement('canvas'); ledC.width = LW; ledC.height = LH; const ledT = new T.CanvasTexture(ledC); ledT.colorSpace = T.SRGBColorSpace; ledT.wrapS = T.RepeatWrapping; ledT.repeat.set(-4, 1); ledT.anisotropy = 4;
  const FN = '"Saira Condensed",Arial Narrow,sans-serif';
  // invented sponsors: name, line, background, name colour, line colour, logo (drawn around 0,0, about 46px tall)
  const BR = [
    ['SIXR', 'ENERGY  CLEAR THE ROPE', '#101418', '#c8ff2e', '#ffffff', x => { x.fillStyle = '#c8ff2e'; x.beginPath(); x.moveTo(6, -25); x.lineTo(-16, 5); x.lineTo(-2, 5); x.lineTo(-8, 25); x.lineTo(16, -6); x.lineTo(2, -6); x.closePath(); x.fill(); }],
    ['YORKA', 'SHOES  RIGHT ON THE TOES', '#f6f3ee', '#d7263d', '#22252b', x => { x.fillStyle = '#d7263d'; x.beginPath(); x.moveTo(-24, -14); x.lineTo(-8, -14); x.lineTo(4, 0); x.quadraticCurveTo(26, 2, 26, 16); x.lineTo(-24, 16); x.closePath(); x.fill(); x.fillStyle = '#22252b'; x.fillRect(-24, 16, 50, 6); }],
    ['GOOGLY', 'MOBILE  UNLIMITED SPIN', '#5b2bd6', '#ffffff', '#ffd9f3', x => { x.strokeStyle = '#ff9be0'; x.lineWidth = 6; x.beginPath(); for (let a = 0; a < 15; a += .2) x.lineTo(Math.cos(a) * a * 1.55, Math.sin(a) * a * 1.55); x.stroke(); }],
    ['DUGOUT DOSA', 'CRISP SINCE OVER ONE', '#ff9a1f', '#4a1c00', '#4a1c00', x => { x.fillStyle = '#4a1c00'; x.beginPath(); x.arc(0, 14, 25, Math.PI, 0); x.fill(); x.fillStyle = '#ffe9b8'; x.beginPath(); x.arc(0, 14, 16, Math.PI, 0); x.fill(); }],
    ['SILLY POINT', 'PAINTS  CLOSEST TO THE WALL', '#e6348a', '#ffffff', '#ffffff', x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -25); x.quadraticCurveTo(20, 4, 14, 14); x.arc(0, 10, 15, .3, Math.PI - .3); x.quadraticCurveTo(-20, 4, 0, -25); x.fill(); }],
    ['THIRD UMPIRE', 'EYEWEAR  LOOK AGAIN', '#0e7c86', '#ffffff', '#c9fbff', x => { x.strokeStyle = '#fff'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 15, 2, 11, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(-4, 0); x.lineTo(4, 0); x.stroke(); }],
  ];
  w.board = (txt, bg = '#0a1f4d', fg = '#ffffff') => { if (w._b === txt + bg) return; w._b = txt + bg; const x = ledC.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, LW, LH); x.fillStyle = fg; x.font = `800 54px ${FN}`; x.textBaseline = 'middle'; x.textAlign = 'left'; const g = x.measureText(txt).width + 70, n = Math.max(1, Math.floor(LW / g)); for (let i = 0; i < n; i++) x.fillText(txt, i * LW / n + 30, 36); ledT.needsUpdate = true; if (w.ribbon) w.ribbon.material.map.needsUpdate = true; };
  w.brands = BR;
  w.ads = () => { if (w._b === 'ads') return; w._b = 'ads'; const x = ledC.getContext('2d'), W1 = LW / BR.length; x.textBaseline = 'middle'; x.textAlign = 'left'; BR.forEach(([n, l, bg, c1, c2, logo], i) => { const X = i * W1; x.fillStyle = bg; x.fillRect(X, 0, W1 + 1, LH); x.save(); x.translate(X + 52, 33); logo(x); x.restore(); x.fillStyle = c1; x.font = `800 56px ${FN}`; x.fillText(n, X + 96, 37); const o = X + 112 + x.measureText(n).width; x.fillStyle = c2; let fs = 30; x.font = `600 ${fs}px ${FN}`; while (fs > 12 && x.measureText(l).width > X + W1 - 24 - o) x.font = `600 ${--fs}px ${FN}`; x.fillText(l, o, 37); }); ledT.needsUpdate = true; if (w.ribbon) w.ribbon.material.map.needsUpdate = true; };
  w.ads();
  const led = new T.Mesh(new T.CylinderGeometry(67, 67, 1.7, 72, 1, true), new T.MeshBasicMaterial({ map: ledT, side: T.BackSide })); led.position.y = .95; scene.add(led);

  // fans' homemade banners on the stand ribbon: marker pens, brush paint, kids' handwriting and stickers
  const FW = 4096, FH = 146, fanC = document.createElement('canvas'); fanC.width = FW; fanC.height = FH; const fanT = new T.CanvasTexture(fanC); fanT.colorSpace = T.SRGBColorSpace; fanT.wrapS = T.RepeatWrapping; fanT.repeat.set(-6, 1); fanT.anisotropy = 4;
  const HW = [['VC Marker', 'hw1.woff2', 400, 1], ['VC Brush', 'hw2.woff2', 400, 1.18], ['VC Gochi', 'hw3.woff2', 400, 1.1], ['VC Kalam', 'hw4.woff2', 700, 1]];
  HW.forEach(([n, f, wt]) => { try { new FontFace(n, `url(${f})`, { weight: String(wt) }).load().then(x => { document.fonts.add(x); w.fans(); }).catch(() => { }); } catch (e) { } });
  const STK = {
    heart(x, s) { x.beginPath(); x.moveTo(0, s * .35); x.bezierCurveTo(-s * .9, -s * .2, -s * .45, -s * .85, 0, -s * .35); x.bezierCurveTo(s * .45, -s * .85, s * .9, -s * .2, 0, s * .35); x.closePath(); return ['#ff3d5a']; },
    smile(x, s) { x.beginPath(); x.arc(0, 0, s * .5, 0, 7); return ['#ffd23a', y => { y.fillStyle = '#2a1a00'; y.beginPath(); y.arc(-s * .17, -s * .1, s * .06, 0, 7); y.arc(s * .17, -s * .1, s * .06, 0, 7); y.fill(); y.lineWidth = s * .06; y.strokeStyle = '#2a1a00'; y.beginPath(); y.arc(0, s * .02, s * .25, .3, Math.PI - .3); y.stroke(); }]; },
    ball(x, s) { x.beginPath(); x.arc(0, 0, s * .45, 0, 7); return ['#d4202f', y => { y.strokeStyle = '#fff3e0'; y.lineWidth = s * .05; for (const o of [-.08, .08]) { y.beginPath(); y.arc(s * (o * 9), 0, s * .42, Math.PI * .62, Math.PI * 1.38); y.stroke(); } }]; },
    bat(x, s) { x.beginPath(); x.roundRect(-s * .14, -s * .2, s * .28, s * .7, s * .08); x.rect(-s * .05, -s * .52, s * .1, s * .34); return ['#e8c07a']; },
    flame(x, s) { x.beginPath(); x.moveTo(0, -s * .55); x.quadraticCurveTo(s * .5, -s * .1, s * .3, s * .3); x.quadraticCurveTo(0, s * .55, -s * .3, s * .3); x.quadraticCurveTo(-s * .45, -s * .05, -s * .1, -s * .2); x.quadraticCurveTo(-s * .05, -s * .4, 0, -s * .55); return ['#ff7a1a', y => { y.fillStyle = '#ffd23a'; y.beginPath(); y.ellipse(0, s * .22, s * .14, s * .2, 0, 0, 7); y.fill(); }]; },
    six(x, s) { x.beginPath(); x.arc(0, 0, s * .48, 0, 7); return ['#4a52ff', y => { y.fillStyle = '#fff'; y.font = `400 ${s * .7}px "VC Marker",sans-serif`; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('6', 0, s * .04); }]; },
    crown(x, s) { x.beginPath(); x.moveTo(-s * .45, s * .3); x.lineTo(-s * .45, -s * .25); x.lineTo(-s * .2, 0); x.lineTo(0, -s * .38); x.lineTo(s * .2, 0); x.lineTo(s * .45, -s * .25); x.lineTo(s * .45, s * .3); x.closePath(); return ['#ffc83d']; },
    shades(x, s) { x.beginPath(); x.ellipse(-s * .24, 0, s * .2, s * .15, 0, 0, 7); x.ellipse(s * .24, 0, s * .2, s * .15, 0, 0, 7); x.rect(-s * .1, -s * .05, s * .2, s * .05); return ['#15151c'] ; },
    bolt(x, s) { x.beginPath(); x.moveTo(s * .1, -s * .55); x.lineTo(-s * .3, s * .08); x.lineTo(-s * .02, s * .08); x.lineTo(-s * .14, s * .55); x.lineTo(s * .32, -s * .1); x.lineTo(s * .04, -s * .1); x.closePath(); return ['#c8ff2e']; }
  };
  const sticker = (x, k, cx, cy, s, rot) => { x.save(); x.translate(cx, cy); x.rotate(rot); const [fill, extra] = STK[k](x, s); x.shadowColor = '#0006'; x.shadowBlur = 4; x.shadowOffsetY = 2; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = s * .16; x.stroke(); x.shadowColor = 'transparent'; x.fillStyle = fill; x.fill(); extra && extra(x); x.restore(); };
  let fanTeams = null;
  w.fans = (a, b) => {
    if (a) fanTeams = [a, b]; const x = fanC.getContext('2d'); let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, pk = l => l[Math.floor(r() * l.length)];
    const TA = fanTeams && CK.TEAMS[fanTeams[0]], TB = fanTeams && CK.TEAMS[fanTeams[1]];
    const lines = [TA ? `GO ${TA.short.toUpperCase()}!` : 'GO GO GO!', 'SIXER PLEASE!!', "Mummy I'm on TV", TB ? `${TB.id} ARMY` : 'BLUE ARMY', 'Hit it to the MOON', 'Bunked office for this', 'YORKER KING', 'Catch = free dosa', TA ? `${TA.id} till I die` : 'Till I die', 'WE WANT 6!', 'Duck? NOT TODAY', 'Is it lunch yet?', 'Super Over pls', 'Hi Amma!!', 'Ball. Bat. Biryani.', 'BOWL HIM!'];
    const papers = ['#fffdf3', '#ffe14d', '#ff9ad5', '#b9ecff', '#d4ff8a', '#ffffff', '#ffc78a'], inks = ['#16141c', '#e2262e', '#1f4fd6', '#6b2bd6', '#0a7a3a', '#16141c'];
    x.fillStyle = '#121a36'; x.fillRect(0, 0, FW, FH); let X = 18, i = 0, kinds = Object.keys(STK);
    while (X < FW - 120) {
      const txt = lines[i++ % lines.length], [fn, , wt, sc] = HW[Math.floor(r() * HW.length)], team = r() < .25 && TA ? (r() < .5 ? TA : TB) : null, bg = team ? team.main : pk(papers), ink = team ? team.ink : pk(inks.filter(c => c !== bg));
      const fs = Math.round((58 + r() * 16) * sc); x.font = `${wt} ${fs}px "${fn}",cursive`; const tw = x.measureText(txt).width, bw = Math.min(tw + 60, FW - X - 12); if (bw < tw * .6) break;
      const rot = (r() - .5) * .05, cx = X + bw / 2; x.save(); x.translate(cx, FH / 2); x.rotate(rot);
      x.fillStyle = '#0005'; x.fillRect(-bw / 2 + 4, -FH * .41 + 5, bw, FH * .82); x.fillStyle = bg; x.fillRect(-bw / 2, -FH * .41, bw, FH * .82);
      if (r() < .5) { x.fillStyle = '#ffffffaa'; x.fillRect(-bw / 2 + 8, -FH * .41 - 6, 46, 16); x.fillRect(bw / 2 - 54, -FH * .41 - 6, 46, 16); }
      x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 6, bw - 24);
      if (r() < .45) { x.strokeStyle = ink; x.lineWidth = 4; x.beginPath(); const u = Math.min(tw, bw - 40) / 2; x.moveTo(-u, FH * .27); for (let k = -u; k <= u; k += 12) x.lineTo(k, FH * .27 + Math.sin(k * .15) * 3); x.stroke(); }
      x.restore();
      const n = 1 + Math.floor(r() * 2.4); for (let k = 0; k < n; k++) sticker(x, pk(kinds), X + (k ? bw - 16 - r() * 30 : 10 + r() * 30), 22 + r() * (FH - 44), 34 + r() * 18, (r() - .5) * .8);
      X += bw + 20 + r() * 24;
    }
    fanT.needsUpdate = true;
  };
  w.fans();
  const rib = new T.Mesh(new T.CylinderGeometry(93.4, 93.4, 3.5, 72, 1, true), new T.MeshBasicMaterial({ map: fanT, side: T.BackSide })); rib.position.y = 14.4; scene.add(rib);
  w.ribbon = rib; w.flick = 0; w.cracks = [];
  // stands
  const lathe = (pts, col) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 60), new T.MeshLambertMaterial({ color: col, side: T.DoubleSide, flatShading: true })); scene.add(m); return m; };
  lathe([[72, 0], [72, 2], [94, 12]], 0x27345c); lathe([[94, 12], [94, 16.5]], 0x141c38); lathe([[92, 17.2], [92, 19], [112, 31]], 0x2a3966); lathe([[92, 19.05], [91.6, 17.2], [94, 16.6]], 0xdfe6f5); lathe([[112, 31], [114, 41]], 0x10172e);
  lathe([[93, 39.5], [117, 43.5]], 0xe6ebf6); lathe([[93, 39.5], [93, 40.6], [117, 44.6]], 0x8b97b8);
  // aisles
  { const g = new T.BoxGeometry(.9, .12, 24), im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0x93a0c4 }), 24), o = new T.Object3D(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.position.set(Math.sin(a) * 83, 7.15, Math.cos(a) * 83); o.rotation.set(0, a, 0); o.rotateX(-Math.atan2(10, 22)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } scene.add(im); }
  // crowd, one point sprite per person
  { const pos = [], col = [], skin = [], sd = [], sec = []; const sk = ['#8a5a3c', '#a06b48', '#6f452c', '#b98159'];
    const tier = (r0, y0, r1, y1, rows, gap) => { for (let j = 0; j < rows; j++) { const k = (j + .4) / rows, r = r0 + (r1 - r0) * k, y = y0 + (y1 - y0) * k, n = Math.floor(Math.PI * 2 * r / gap); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .5 + (j % 2) * .5) / n * Math.PI * 2; if (Math.random() < .07) continue; const am = ((a / (Math.PI * 2) * 24) % 1 + 1) % 1; if (y0 < 10 && (am < .05 || am > .95)) continue; if (Math.abs(Math.sin(a)) * r < 7 && y < 6.5) continue; pos.push(Math.sin(a) * r, y + .75, Math.cos(a) * r); const s = C(sk[Math.floor(Math.random() * 4)]); const sc = ((Math.floor(a / (Math.PI * 2) * 24) % 24) + 24) % 24; sec.push([0, 1, 11, 12, 13].includes(sc) ? .22 : sc % 5 === 3 ? .9 : .13); col.push(0, 0, 0); skin.push(s.r, s.g, s.b); sd.push(Math.random()); } } };
    tier(72.8, 2.4, 93.5, 11.8, 13, 1.35); tier(93, 19.6, 111.5, 30.7, 11, 1.5);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('col', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skn', new T.Float32BufferAttribute(skin, 3)); g.setAttribute('sd', new T.Float32BufferAttribute(sd, 1));
    const roll = sd.map(() => [Math.random(), Math.random()]);
    w.setCrowd = (home, aw) => { w.fans(home, aw); const cols = { [home]: C(CK.TEAMS[home].fan), [aw]: C(CK.TEAMS[aw].fan) }, A = g.attributes.col; roll.forEach(([p, l], i) => { const c = cols[p < sec[i] ? aw : home], k = .72 + .28 * l; A.setXYZ(i, c.r * k, c.g * k, c.b * k); }); A.needsUpdate = true; };
    w.setCrowd('CSK', 'MI');
    w.crowdMat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, ch: { value: 0 }, sc: { value: 900 }, wv: { value: 0 }, wk: { value: 0 }, ph: { value: 0 }, dim: { value: 1 }, tn: { value: new T.Color(1, 1, 1) } },
      vertexShader: 'attribute vec3 col;attribute vec3 skn;attribute float sd;varying vec3 vc;varying vec3 vs;varying float up;varying float vp;uniform float t;uniform float ch;uniform float sc;uniform float wv;uniform float wk;uniform float ph;void main(){vc=col;vs=skn;vec3 p=position;float w=abs(sin(t*(5.+sd*4.)+sd*40.));up=ch*w;float da=abs(mod(atan(position.x,position.z)-wv+9.42478,6.28319)-3.14159);float wu=wk*smoothstep(.42,.0,da);up=max(up,wu);p.y+=max(ch*w*.8,wu*1.1)+sin(t*1.5+sd*30.)*.04;vp=ph*step(.35,sd)*(.65+.35*sin(t*2.5+sd*60.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=1.75*sc/max(1.,-m.z);}',
      fragmentShader: 'varying vec3 vc;varying vec3 vs;varying float up;varying float vp;uniform float dim;uniform vec3 tn;void main(){vec2 p=gl_PointCoord*2.-1.;if(vp>.05){float q=length(p-vec2(.45,-.5));if(q<.3){gl_FragColor=vec4(vec3(1.,.98,.9)*(.35+.65*smoothstep(.3,.1,q))*max(vp,.5),1.);return;}}float head=length((p-vec2(0.,-.42))/vec2(.3,.36));vec2 b=(p-vec2(0.,.55))/vec2(.62,.62);float body=max(abs(b.x),abs(b.y));vec3 c;if(head<1.){c=p.y<-.55?vs*.25:vs;}else if(body<1.){c=vc;}else if(up>.25&&abs(abs(p.x)-.6)<.13&&p.y<.2&&p.y>-.9){c=vs;}else discard;gl_FragColor=vec4(pow(c,vec3(.4545))*.92*dim*tn,1.);}' });
    const pts = new T.Points(g, w.crowdMat); pts.frustumCulled = false; scene.add(pts); }
  // sight screens
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(13, 6, .5), new T.MeshBasicMaterial({ color: 0x1a2650 })); m.position.set(0, 3.1, s * 69.5); scene.add(m); const e = new T.Mesh(new T.BoxGeometry(13.6, 6.5, .3), new T.MeshBasicMaterial({ color: 0xd9e1f2 })); e.position.set(0, 3.1, s * 69.9); scene.add(e); }
  // floodlights
  const lt = tex(128, 96, (x) => { x.fillStyle = '#1b2442'; x.fillRect(0, 0, 128, 96); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const g = x.createRadialGradient(13 + i * 20.5, 14 + j * 23, 1, 13 + i * 20.5, 14 + j * 23, 11); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#fff9e2'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(i * 20.5 + 2, j * 23 + 3, 22, 22); } });
  const gl = tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,248,224,.55)'); g.addColorStop(.5, 'rgba(190,205,255,.13)'); g.addColorStop(1, 'rgba(160,180,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  w.glowTex = gl;
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2, r = 124; const grp = new T.Group(); grp.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); grp.lookAt(0, 0, 0);
    const pole = new T.Mesh(new T.CylinderGeometry(.9, 1.8, 62, 6), new T.MeshLambertMaterial({ color: 0x59678f })); pole.position.y = 31; grp.add(pole);
    const pan = new T.Mesh(new T.PlaneGeometry(17, 12), new T.MeshBasicMaterial({ map: lt })); (w.floods = w.floods || []).push(pan); pan.position.set(0, 63, 1.4); pan.rotation.x = .42; grp.add(pan);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: gl, blending: T.AdditiveBlending, depthWrite: false, opacity: .8 })); sp.scale.set(62, 62, 1); sp.position.set(0, 63, 3); grp.add(sp); w.floods.push(sp); scene.add(grp); }
  w.moodT = 1; w.mood = 1; w.wave = null; w.phones = 0;
  // soft shade on the grass where the stands meet it (a cheap stand-in for ambient occlusion)
  { const g = tex(256, 8, x => { const k = x.createLinearGradient(0, 0, 256, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = k; x.fillRect(0, 0, 256, 8); }); const r = new T.Mesh(new T.RingGeometry(68, 74.9, 96, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .38, color: 0x000000, alphaMap: g })); const uv = r.geometry.attributes.uv, pos = r.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 68) / 6.9, .5); r.rotation.x = -Math.PI / 2; r.position.y = .02; scene.add(r); w.edge = r; }
  // rain: a few hundred streaks around the camera
  { const n = 700, g = new T.BufferGeometry(), p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 80, y = Math.random() * 40, z = (Math.random() - .5) * 80; p.set([x, y, z, x + .05, y - .9, z + .02], i * 6); } g.setAttribute('position', new T.BufferAttribute(p, 3)); w.rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xaabbd0, transparent: true, opacity: .45 })); w.rain.frustumCulled = false; w.rain.visible = false; scene.add(w.rain); }
  const LIGHT = {
    night: { hor: [.20, .16, .34], mid: [.045, .055, .15], top: [.012, .016, .05], sun: [0, 1, 0], sunC: [0, 0, 0], cl: 0, hs: 0xeef2ff, hg: 0x5d8450, hi: 1.9, d1: [0xfff4e0, 1.9, 40, 50, 30], d2: [0xcfe0ff, 1.1], gr: [1, 1, 1], tn: [1, 1, 1], crowd: 1, flood: 1, fog: null, sh: [[-.75, -.5, .3], [.6, .42, .22]] },
    morning: { hor: [.86, .87, .88], mid: [.52, .68, .88], top: [.24, .45, .78], sun: [-.62, .34, .55], sunC: [1, .9, .74], cl: .25, clC: [.95, .95, .97], hs: 0xd6e6ff, hg: 0x6b8a55, hi: 1.0, d1: [0xffe2c0, 2.7], d2: [0x9fb8ff, .45], gr: [.97, 1.03, 1.06], tn: [1, 1.02, 1.08], crowd: 1.05, flood: 0, fog: [0xcad6e6, 55, 380], sh: [[1.65, -1.45, .42], null] },
    noon: { hor: [.74, .85, .96], mid: [.36, .6, .95], top: [.1, .32, .78], sun: [.18, .95, .14], sunC: [1, 1, .95], cl: .15, clC: [1, 1, 1], hs: 0xe4efff, hg: 0x7a9a50, hi: 1.25, d1: [0xffffff, 3.6], d2: [0xbfd4ff, .3], gr: [1.17, 1.17, 1.05], tn: [1.12, 1.12, 1.05], crowd: 1.12, flood: 0, fog: null, sh: [[-.19, -.15, .58], null] },
    golden: { hor: [1, .6, .32], mid: [.78, .55, .52], top: [.28, .33, .6], sun: [.72, .17, -.4], sunC: [1, .62, .28], cl: .35, clC: [1, .72, .55], hs: 0xffc890, hg: 0x4f5a30, hi: .72, d1: [0xff9a48, 3.0], d2: [0x6f7fc8, .5], gr: [1.16, .86, .6], tn: [1.18, .88, .66], crowd: 1.0, flood: 0, fog: [0xf0a060, 45, 360], sh: [[-2.6, 1.5, .4], null] },
    storm: { hor: [.42, .45, .5], mid: [.28, .31, .36], top: [.16, .18, .22], sun: [0, 1, 0], sunC: [0, 0, 0], cl: 1, clC: [.36, .38, .43], hs: 0xb8c2d0, hg: 0x404c40, hi: 1.05, d1: [0xd4dce8, .75, 10, 60, 8], d2: [0x98a8bc, .5], gr: [.62, .68, .67], tn: [.72, .77, .84], crowd: .9, flood: .55, fog: [0x59606b, 22, 230], sh: [[0, 0, .3], null], rain: 1 },
  };
  w.lights = Object.keys(LIGHT); w.L = LIGHT.night; w.flash = 0; let bolt = 8;
  w.light = k => { const L = w.L = LIGHT[k] || LIGHT.night; w.lightName = LIGHT[k] ? k : 'night'; const C = (u, a) => u.value.setRGB(...a);
    C(skyU.hor, L.hor); C(skyU.mid, L.mid); C(skyU.top, L.top); skyU.sun.value.set(...L.sun); C(skyU.sunC, L.sunC); skyU.cl.value = L.cl; if (L.clC) C(skyU.clC, L.clC);
    hemi.color.setHex(L.hs); hemi.groundColor.setHex(L.hg); w.hemiI = L.hi; d1.color.setHex(L.d1[0]); d1.intensity = L.d1[1]; if (L.d1.length > 2) d1.position.set(L.d1[2], L.d1[3], L.d1[4]); else d1.position.set(L.sun[0] * 80, L.sun[1] * 80, L.sun[2] * 80); d2.color.setHex(L.d2[0]); d2.intensity = L.d2[1];
    for (const f of w.floods) { if (f.isSprite) { f.visible = L.flood > 0; f.material.opacity = .8 * L.flood; } else f.material.color.setScalar(L.flood > 0 ? 1 : .32); }
    scene.fog = L.fog ? new T.Fog(L.fog[0], L.fog[1], L.fog[2]) : null; w.rain.visible = !!L.rain; w.crowdMat.uniforms.tn.value.setRGB(...L.tn); return L.sh; };
  // giant screens above both sight screens
  const scC = document.createElement('canvas'); scC.width = 512; scC.height = 256; const scT = new T.CanvasTexture(scC); scT.colorSpace = T.SRGBColorSpace; const scM = new T.MeshBasicMaterial({ map: scT }); w.screens = [-1, 1].map(s => { const g = new T.Group(); g.position.set(0, 13.6, s * 76); if (s > 0) g.rotation.y = Math.PI; const fr = new T.Mesh(new T.BoxGeometry(17.4, 9, .6), new T.MeshLambertMaterial({ color: 0x1a2138 })); fr.position.z = -.35; const pl = new T.Mesh(new T.PlaneGeometry(16.6, 8.3), scM); pl.position.z = .02; g.add(fr, pl); for (const x of [-6, 6]) { const p = new T.Mesh(new T.BoxGeometry(.6, 11, .6), fr.material); p.position.set(x, -8, -.5); g.add(p); } scene.add(g); return g; });
  let scK = ''; w.screen = d => { const k = JSON.stringify(d); if (k === scK) return; scK = k; const x = scC.getContext('2d'), f = (s, wt = 800) => x.font = `${wt} ${s}px "Saira Condensed",Arial Narrow,sans-serif`; x.textBaseline = 'middle'; x.fillStyle = d.bg || '#0a1030'; x.fillRect(0, 0, 512, 256);
    if (d.big) { x.fillStyle = d.fg || '#fff'; x.textAlign = 'center'; let s = 150; f(s); while (s > 40 && x.measureText(d.big).width > 480) f(s -= 4); x.fillText(d.big, 256, d.sub ? 108 : 134); if (d.sub) { s = 46; f(s, 700); while (s > 18 && x.measureText(d.sub).width > 480) f(s -= 2, 700); x.fillText(d.sub, 256, 212); } }
    else { x.fillStyle = d.col; x.fillRect(0, 0, 150, 256); x.textAlign = 'center'; x.fillStyle = d.ink; f(82); x.fillText(d.team, 75, 92); f(44, 700); x.fillText(d.ov, 75, 178); x.textAlign = 'left'; x.fillStyle = '#fff'; f(128); x.fillText(d.score, 176, 92); f(46, 700); x.fillStyle = '#ffd91f'; x.fillText(d.line || '', 178, 196); if (d.kmh) { x.textAlign = 'right'; x.fillStyle = '#9fb4ff'; f(40, 700); x.fillText(d.kmh, 500, 196); } }
    x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 256; i += 4) x.fillRect(0, i, 512, 1); scT.needsUpdate = true; };
  w.screen({ big: 'FIVE OVERS' }); w.screenFeed = t => { scM.map = t || scT; };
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
  w.ghost = new T.Mesh(w.ball.geometry, w.ball.material); w.ghost.visible = false; { const q = w.glow.clone(); w.ghost.add(q); } scene.add(w.ghost);
  const starG = new T.OctahedronGeometry(.075), starM = new T.MeshBasicMaterial({ color: 0xffe234 }); w.starG = new T.Group(); for (let i = 0; i < 6; i++) { const m = new T.Mesh(starG, starM); w.starG.add(m); } w.starG.visible = false; scene.add(w.starG);
  w.stars = p => { w.starG.visible = !!p; if (p) w.starG.position.copy(p); };
  // colour the ball and its trail while a power is live
  w.power = c => { const k = c ? 1 : 0; w.ball.material.color.set(c || 0xffffff); w.glow.material.color.set(c || 0xffffff); w.trail.material.color.set(c || 0xffffff); w.glow.scale.set(.55 + k * .75, .55 + k * .75, 1); w.trail.material.opacity = c ? .7 : .35; };
  // smash a hole in the upper ad board
  { const pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? .75 + Math.random() * .5 : 1.7 + Math.random() * .9; pts.push(new T.Vector2(Math.cos(a) * r * 1.5, Math.sin(a) * r * .85)); } const sg = new T.ShapeGeometry(new T.Shape(pts)), sm1 = new T.MeshBasicMaterial({ color: 0x04060d, side: T.DoubleSide }), sm2 = new T.MeshBasicMaterial({ color: 0xbfd0ff, side: T.DoubleSide });
    w.smash = (x, y, z) => { const a = Math.atan2(x, z), grp = new T.Group(); const o = new T.Mesh(sg, sm2); o.scale.set(1.14, 1.14, 1); const n = new T.Mesh(sg, sm1); n.position.z = .05; grp.add(o, n); grp.position.set(Math.sin(a) * 92.7, y, Math.cos(a) * 92.7); grp.lookAt(0, y, 0); scene.add(grp); w.cracks.push(grp); w.flick = 2.2; w.burst(x * .985, y, z * .985, .9); };
    w.clearCracks = () => { w.cracks.forEach(c => scene.remove(c)); w.cracks.length = 0; }; }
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
    w.t += dt; w.cheer = Math.max(w.idle || .05, w.cheer - dt * .32); w.crowdMat.uniforms.t.value = w.t; w.crowdMat.uniforms.ch.value = w.cheer; w.mood += (w.moodT - w.mood) * Math.min(1, dt * 3); { const u = w.crowdMat.uniforms, m = w.mood; u.dim.value = m; u.ph.value += (w.phones - u.ph.value) * Math.min(1, dt * 4); u.wk.value += ((w.wave === null ? 0 : 1) - u.wk.value) * Math.min(1, dt * 6); if (w.wave !== null) u.wv.value = w.wave; const L = w.L, gm = .25 + .75 * m; ground.material.color.setRGB(L.gr[0] * gm, L.gr[1] * gm, L.gr[2] * gm); pitch.material.color.setRGB(L.gr[0] * gm, L.gr[1] * gm, L.gr[2] * gm); u.dim.value = m * L.crowd; hemi.intensity = w.hemiI * (.32 + .68 * m) + w.flash * 2.2; }
    skyU.t.value = w.t; skyU.fl.value = w.flash; w.flash = Math.max(0, w.flash - dt * 3.2);
    if (w.L.rain) { bolt -= dt; if (bolt < 0) { bolt = 7 + Math.random() * 16; w.flash = .9; setTimeout(() => { w.flash = Math.max(w.flash, .6); }, 140); } const cp = w.camPos; if (cp) w.rain.position.set(cp.x, 0, cp.z); w.rain.position.y = -((w.t * 26) % 40) + 20; } ledT.offset.x -= dt * .03 * (1 + w.cheer * 2); if (w.flick > 0) { w.flick -= dt; rib.visible = w.flick <= 0 || Math.sin(w.t * 60) > -.2; } if (w.starG.visible) w.starG.children.forEach((m, i) => { const a = w.t * 4.5 + i * 1.047; m.position.set(Math.cos(a) * .36, .12 + Math.sin(a * 2) * .06, Math.sin(a) * .36); m.rotation.y = a * 2; });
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
