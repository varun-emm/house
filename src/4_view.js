// ───────────── View: Three.js world ─────────────
const mob = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const OPT = { low: false, sound: true };
const cv = document.getElementById('c');
const rdr = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
rdr.shadowMap.enabled = true; rdr.shadowMap.type = THREE.PCFShadowMap; rdr.shadowMap.autoUpdate = false;
let DPR = Math.min(devicePixelRatio || 1, 2);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 1, 420);
const FOG = new THREE.Fog(0xcfe3d8, 95, 260); scene.fog = FOG;
const sun = new THREE.DirectionalLight(0xfff0cf, 2.6), hemi = new THREE.HemisphereLight(0xd8eef2, 0x8a7a52, 1.35);
sun.position.set(-42, 62, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 170 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
scene.add(sun, hemi, sun.target);
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

// ── terrain ──
const XS = []; for (let x = -112; x < -48; x += 5.333) XS.push(x); for (let x = -48; x <= 48; x++) XS.push(x); for (let x = 53.333; x < 113; x += 5.333) XS.push(x);
const HN = 97, HM = new Float32Array(HN * HN);
for (let b = 0; b < HN; b++) for (let a = 0; a < HN; a++) HM[b * HN + a] = hAt(a - 48, b - 48);
function ground(x, z) { const a = clamp(x + 48, 0, 95.99), b = clamp(z + 48, 0, 95.99), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * HN + i; return lerp(lerp(HM[k], HM[k + 1], u), lerp(HM[k + HN], HM[k + HN + 1], u), v); }
const U = { flood: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, fore: { value: 0 }, time: { value: 0 } };
const terrain = (() => {
  const n = XS.length, P = [], K = [], A = [], I = [], c = new THREE.Color(), d = new THREE.Color();
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const x = XS[a], z = XS[b], out = Math.max(Math.abs(x), Math.abs(z)) > 49; let h = hAt(x, z); const e = Math.abs(x - rivX(z)) - rivW(z);
    if (out && z > 49 && e < 9) h = Math.min(h, -1.2); P.push(x, h, z);
    const n1 = vn(x * .35, z * .35), sl = Math.abs(hAt(x + .6, z) - h) + Math.abs(hAt(x, z + .6) - h); let g = 1;
    if (h < -.1) { c.set(0x9c8a5c).lerp(d.set(0x3f6a60), clamp(-h / 1.2, 0, 1)); g = 0; }
    else if (h < .24 && e < 3.2) { c.set(0xdcc58a); g = .2; }
    else if (h < .85) c.set(0x6fae4a).lerp(d.set(0x8cc257), n1);
    else if (h < 1.6) c.set(0x90b552).lerp(d.set(0xa9ba58), n1);
    else if (h < 3) c.set(0xb4b45c).lerp(d.set(0xc8b866), n1);
    else c.set(0xb99b5c).lerp(d.set(0x9a7a58), clamp((h - 3) / 6 + n1 * .3, 0, 1));
    if (sl > 1.1 && h > .3) { c.lerp(d.set(0xa8744f), clamp((sl - 1.1) * 1.4, 0, .85)); g *= .4; }
    if (vn(x * .075 + 20, z * .075 + 33) > .54 && h > .3) c.lerp(d.set(0x4d7f38), .45);
    const j = .96 + .08 * hsh(a, b); K.push(c.r * j, c.g * j, c.b * j); A.push(g);
  }
  for (let b = 0; b < n - 1; b++) for (let a = 0; a < n - 1; a++) { const i = b * n + a; if ((a + b) & 1) I.push(i, i + n, i + 1, i + 1, i + n, i + n + 1); else I.push(i, i + n, i + n + 1, i, i + n + 1, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uFlood: U.flood, uTint: U.tint, uFore: U.fore });
    s.vertexShader = 'attribute float aG;varying float vG;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG;vW=position;');
    s.fragmentShader = 'uniform float uFlood;uniform vec3 uTint;uniform float uFore;varying float vG;varying vec3 vW;float hN(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float nN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=mix(vec3(1.),uTint,vG);float q1=nN(vW.xz*.85),q2=nN(vW.xz*4.3);diffuseColor.rgb*=.93+.1*step(.52,q1)+.07*q2;
      if(uFlood>.01&&vW.y>.0&&abs(vW.x)<48.&&abs(vW.z)<48.){float h=vW.y;vec3 k=diffuseColor.rgb;float st=step(.5,fract((vW.x+vW.z)*.7));
        if(h<${RED.toFixed(2)})k=mix(k,vec3(.10,.36,.62),.5+.16*st);else if(h<${AMB.toFixed(2)})k=mix(k,vec3(.93,.60,.10),.34+.14*st);else k=mix(k,vec3(.95,.92,.80),.12);
        float w=fwidth(h)*1.3;k=mix(k,vec3(1.),.85*(1.-smoothstep(0.,w,abs(h-${RED.toFixed(2)}))));k=mix(k,vec3(1.,.95,.8),.7*(1.-smoothstep(0.,w,abs(h-${AMB.toFixed(2)}))));
        if(uFore>0.)k=mix(k,vec3(.95,.2,.1),1.-smoothstep(w,w*2.2,abs(h-uFore)));
        diffuseColor.rgb=mix(diffuseColor.rgb,k,uFlood);}`);
  };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; scene.add(t); return t;
})();

// ── water ──
const wU = { t: U.time, deep: { value: new THREE.Color(0x1d6f77) }, shal: { value: new THREE.Color(0x58b3a4) }, foam: { value: new THREE.Color(0xf4f6e6) }, fogC: { value: FOG.color }, fogN: { value: FOG.near }, fogF: { value: FOG.far }, lev: { value: 0 } };
const wMat = new THREE.ShaderMaterial({
  uniforms: wU, transparent: true, depthWrite: false,
  vertexShader: `attribute float aH;uniform float t,lev;varying float vD,vF;varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vD=w.y-aH;vP=w.xz;w.y+=sin(w.x*.7+t*1.1)*.018+sin(w.z*.9+t*1.4)*.018;vec4 m=viewMatrix*w;vF=-m.z;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform vec3 deep,shal,foam,fogC;uniform float t,fogN,fogF;varying float vD,vF;varying vec2 vP;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float d=max(vD,0.);vec3 c=mix(shal,deep,smoothstep(.05,1.1,d));float q=n(vP*.9+vec2(t*.12,-t*.5));float r=n(vP*2.2+vec2(-t*.2,-t*.8));
  float rip=smoothstep(.62,.66,q*.6+r*.4);c+=rip*.09;float fo=1.-smoothstep(.0,.06+.07*q+.02*sin(t*1.3+vP.x*.6),d);c=mix(c,foam,fo*.8);
  float a=mix(.7,.94,smoothstep(0.,.6,d));a=max(a,fo*.8);c=mix(c,fogC,smoothstep(fogN,fogF,vF));gl_FragColor=vec4(c,a);
  #include <colorspace_fragment>
  }`,
});
const water3 = (() => {
  const P = [], A = []; for (let b = 0; b < HN; b++) for (let a = 0; a < HN; a++) { P.push(a - 48, 0, b - 48); A.push(HM[b * HN + a]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(A, 1)); const ix = new THREE.BufferAttribute(new Uint32Array(NN * 24), 1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix);
  const m = new THREE.Mesh(g, wMat); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m;
})();
function waterTiles() {
  const g = water3.geometry, a = g.index.array, L = G.water; let k = 0; const on = new Uint8Array(NN);
  for (let i = 0; i < NN; i++) if (water[i] || fl[i]) on[i] = 1;
  for (let i = 0; i < NN; i++) {
    let o = on[i]; if (!o) { const x = i % N, z = i / N | 0; let touch = 0; for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const X = x + c, Z = z + b; if (X >= 0 && Z >= 0 && X < N && Z < N && on[Z * N + X]) touch = 1; } if (touch && (th[i] >= L || G.lay[i] === 3)) o = 1; }
    if (!o) continue; const X = (i % N) * 2, Z = (i / N | 0) * 2; for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { const p = (Z + b) * HN + X + c; a[k++] = p; a[k++] = p + HN; a[k++] = p + 1; a[k++] = p + 1; a[k++] = p + HN; a[k++] = p + HN + 1; }
  }
  g.index.needsUpdate = true; g.setDrawRange(0, k);
}
const plane = (x0, x1, z0, z1, y, dep) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); g.setAttribute('aH', new THREE.Float32BufferAttribute(new Array(4).fill(y - dep), 1)); const m = new THREE.Mesh(g, wMat); m.position.y = y; m.renderOrder = 1; scene.add(m); return m; };
const wSouth = plane(-70, 60, 48, 112, 0, 1.1), wNorth = plane(-46, 26, -112, -47.4, 3.1, 2);

// ── pools ──
function pool(geo, max, mat = MAT, cast = true) { const m = new THREE.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; scene.add(m); return m; }
const GEO = {}; for (const k in M) GEO[k] = M[k]().build();
const BT = ['manor', 'hut', 'house', 'shrine', 'farm', 'fish', 'wood', 'quarry', 'gran', 'market', 'tower', 'stable'];
const PB = {}; for (const k of BT) PB[k] = pool(GEO[k], k === 'manor' ? 2 : 70);
const cropMat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x7fb84a }); const PX = { crop: pool(GEO.crop, 60, cropMat, false), scaf: pool(GEO.scaf, 60, MAT, false), post: pool(GEO.post, 400), arm: pool(GEO.arm, 1600), gate: pool(GEO.gate, 60), lpost: pool(GEO.lpost, 500), larm: pool(GEO.larm, 2000), bridge: pool(GEO.bridge, 90), rock: pool(GEO.rock, 200), boat: pool(GEO.boatR, 4), log: pool(GEO.log, 4, MAT, false) };
const leafMat = new THREE.MeshLambertMaterial({ vertexColors: true }), PT = [pool(GEO.tree, 700, leafMat), pool(GEO.palm, 500, leafMat)];
const tuftMat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x7fae48 }), TUFT = pool(GEO.tuft, 900, tuftMat, false);
function rebuildTufts() { let n = 0; if (!OPT.low) for (let i = 0; i < NN && n < 900; i++) { if (hsh(i, 41) > .55 || water[i] || rock[i] || occ[i] || G.lay[i] || th[i] < .2 || tsl[i] > 2) continue; const x = tx(i) + (hsh(i, 42) - .5) * 1.7, z = tz(i) + (hsh(i, 43) - .5) * 1.7, s = .7 + hsh(i, 44) * .7; put3(TUFT, n++, x, ground(x, z), z, hsh(i, 45) * 6, s); } done3(TUFT, n); }
const pm = (cnt, g, mat) => { const p = pool(g, cnt, mat || MAT, false); p.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return p; };
const PF = { body: pm(220, GEO.body), head: pm(220, GEO.head), hat: pm(220, GEO.hat), guard: pm(60, GEO.guard), raider: pm(60, GEO.raider), ebody: pm(4, GEO.ebody), eleg: pm(16, GEO.eleg), etrunk: pm(4, GEO.etrunk) };
const blobMat = new THREE.MeshBasicMaterial({ color: 0x1c2a18, transparent: true, opacity: .26, depthWrite: false }); const blobG = new THREE.CircleGeometry(.24, 10); blobG.rotateX(-Math.PI / 2); PF.blob = pm(340, blobG, blobMat); PF.blob.renderOrder = 1;
const CLOTH = [0x312b85, 0xc2512f, 0xe2a83a, 0xf1e6cf, 0x1f8a84, 0x8f3b5c].map(c => new THREE.Color(c)), SKIN = [0xc98d60, 0xa8693f, 0x8a5433, 0xd8a67a].map(c => new THREE.Color(c));
const o3 = new THREE.Object3D(); o3.rotation.order = 'YXZ';
const put3 = (p, k, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => { o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); o3.scale.set(sx, sy, sz); o3.updateMatrix(); p.setMatrixAt(k, o3.matrix); };
const done3 = (p, n) => { p.count = n; p.instanceMatrix.needsUpdate = true; };

// rocks, ruins, dam: fixed scenery
(() => { let k = 0; for (let i = 0; i < NN; i++) if (rock[i] && k < 200) put3(PX.rock, k++, tx(i), th[i], tz(i), hsh(i, 2) * 6, .85 + hsh(i, 4) * .5, .7 + hsh(i, 6) * .9, .85 + hsh(i, 4) * .5); done3(PX.rock, k);
  const m = new MB(), z = -47.6, x = rivX(-47.6); // Vesk's dam
  for (let s = -1; s < 2; s += 2) { m.box(5, 7.5, 4.4, C.stone2, x + s * 8.2, -1.5, z).box(5.6, .6, 5, C.stone, x + s * 8.2, 6, z); m.hip(6, 5.6, 2.6, 0x4a6676, x + s * 8.2, 7.4, z); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(.5, 1, .5, C.stone, x + s * 8.2 + a * 2.2, 6.5, z + b * 2); m.box(1.8, 3.6, .1, C.vesk, x + s * 8.2, 2, z + 2.3).box(.9, .9, .12, C.white, x + s * 8.2, 3.6, z + 2.32, { rz: .785 }); }
  m.box(12, 5.2, 2.6, C.stone, x, -1.4, z).box(12, .4, 3, C.stone2, x, 3.8, z); for (let i = -2; i < 3; i++) { m.box(1, 3.4, .5, C.dark, x + i * 2.1, -1, z + 1.25); m.box(1.3, .3, .8, C.wood, x + i * 2.1, 2.2, z + 1.4); } for (let i = 0; i < 8; i++) m.box(.7, .6, .5, C.stone2, x - 5 + i * 1.43, 4.2, z + 1.2);
  for (const s of [-1, 1]) m.box(16, 9, 6, 0x8a7a60, x + s * 18, -2, z - 2); const d = new THREE.Mesh(m.build(), MAT); d.castShadow = d.receiveShadow = true; scene.add(d);
  const r = new MB(); for (const [X, Z, h, rr, lean] of [[-13, 33, 4.2, 1.3, .12], [-9, 39, 2.6, 1.1, -.2], [-5.5, 35.5, 5.6, 1.2, -.05], [-14, 43, 6.4, 1.7, .06], [-3, 44, 1.8, 1, .3], [-9, 52, 7.5, 2, -.06], [-18, 58, 5, 1.6, .1], [2, 60, 8.5, 2.2, .04]]) { r.cyl(rr * .86, rr, h + 2, 0xb5ab98, X, -2, Z, 9, { rz: lean }); r.cyl(rr * 1.02, rr * .95, .4, C.stone2, X - lean * h * .4, h * .55, Z, 9, { rz: lean }); r.cyl(rr * 1.05, rr * 1.05, .5, C.moss, X, -.3, Z, 9, { rz: lean }); for (let i = 0; i < 3; i++) r.box(.5, .5 + hsh(i, h) * 1.2, .6, 0xc4baa6, X - lean * h + Math.sin(i * 2.1) * rr * .6, h - .3, Z + Math.cos(i * 2.1) * rr * .6); r.box(.3, .9, .2, C.dark, X, h * .4, Z + rr * .84); } const R3 = new THREE.Mesh(r.build(), MAT); R3.castShadow = true; scene.add(R3);
})();
const SPILL = (() => { const x = rivX(-46), out = []; for (let i = -2; i < 3; i++) { const g = new THREE.PlaneGeometry(.9, 3.2, 1, 4); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xdff3ee, transparent: true, opacity: .75 })); m.position.set(x + i * 2.1, .6, -45.95); m.rotation.x = -.12; scene.add(m); out.push(m); } return out; })();

// shrine sphere glow, banner, ghost, rings
const glow = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 2), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: .0, depthWrite: false })); scene.add(glow);
const ban3 = new THREE.Mesh((() => { const m = new MB(); m.cyl(.05, .06, 2.8, C.wood, 0, 0, 0, 5).box(1, 1.3, .05, C.ind, .55, 1.4, 0).ball(.26, C.gold, .55, 2.25, 0, 1, { sz: .2 }).ball(.13, C.gold, 0, 2.85, 0, 1).box(.5, .14, .06, C.white, .55, 1.75, 0); return m.build(); })(), MAT); ban3.visible = false; scene.add(ban3);
const ghostMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .82, depthTest: true }); const ghost = new THREE.Mesh(GEO.hut, ghostMat); ghost.visible = false; scene.add(ghost);
const padMat = new THREE.MeshBasicMaterial({ color: 0x2ea66a, transparent: true, opacity: .5, depthWrite: false, depthTest: false }); const pad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), padMat); pad.visible = false; pad.renderOrder = 3; scene.add(pad);
const ringG = new THREE.RingGeometry(.97, 1, 64); ringG.rotateX(-Math.PI / 2); const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: .8, depthWrite: false, depthTest: false })); ring.visible = false; ring.renderOrder = 3; scene.add(ring);
const selG = new THREE.RingGeometry(.92, 1, 4, 1, Math.PI / 4); selG.rotateX(-Math.PI / 2); const selR = new THREE.Mesh(selG, new THREE.MeshBasicMaterial({ color: 0xf2b632, depthTest: false, transparent: true, opacity: .95 })); selR.visible = false; selR.renderOrder = 4; scene.add(selR);
const roadM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); roadM.receiveShadow = true; roadM.frustumCulled = false; scene.add(roadM);
// puffs (dust, smoke, fire), arrows, rain
const puffG = new THREE.IcosahedronGeometry(.3, 0), puffs = pool(puffG, 140, new THREE.MeshLambertMaterial({ transparent: true, opacity: .85 }), false); puffs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const PUF = [];
const cDust = new THREE.Color(0xd9c49a), cFire = new THREE.Color(0xff8a2b), cSmoke = new THREE.Color(0x55504c);
const arrows = []; const arrowP = pool(new THREE.BoxGeometry(.05, .05, .7), 30, new THREE.MeshBasicMaterial({ color: 0x3a2a24 }), false);
const rain = (() => { const n = 700, P = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = R() * 70 - 35, y = R() * 40, z = R() * 70 - 35; P.set([x, y, z, x + .12, y - 1.2, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd8ecf2, transparent: true, opacity: .38, fog: false })); l.frustumCulled = false; l.visible = false; scene.add(l); return l; })();
const skyM = (() => { const g = new THREE.SphereGeometry(300, 20, 10), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(0x6fb0c4) }, b: { value: FOG.color } }, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float y;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.0,.45,y)),1.);\n#include <colorspace_fragment>\n}' })); m.renderOrder = -1; scene.add(m); return m; })();

// ── rebuilds ──
function rebuildTrees() { const n = [0, 0]; for (const t of TREES) if (t.up) { const s = (t.k ? 1 : .95) + t.r * .5; put3(PT[t.k], n[t.k]++, tx(t.i) + (hsh(t.i, 11) - .5) * .9, ground(tx(t.i), tz(t.i)), tz(t.i) + (hsh(t.i, 12) - .5) * .9, t.r * 6, s, s * (.9 + hsh(t.i, 13) * .3), s); } PT.forEach((p, i) => done3(p, n[i])); rdr.shadowMap.needsUpdate = true; }
function rebuildB() {
  const n = {}; for (const k of BT) n[k] = 0; let sc = 0, cr = 0; let busy = 0;
  for (const b of G.blds) { const k = b.t === 'hut' && b.l > 1 ? 'house' : b.t, p = b.p, y = by(b), s = DEF[b.t].s; if (p < 1) busy = 1; const sy = p >= 1 ? 1 : .12 + .88 * p; put3(PB[k], n[k]++, bx(b), y, bz(b), b.r * Math.PI / 2, 1, sy, 1); if (p < 1 && sc < 60) put3(PX.scaf, sc++, bx(b), y, bz(b), 0, s); if (b.t === 'farm' && p >= 1 && cr < 60) { const g = G.season === 0 ? .25 + .6 * G.sday / 30 : G.season === 1 ? 1.05 : G.season === 2 ? .35 : .15; put3(PX.crop, cr++, bx(b), y, bz(b), b.r * Math.PI / 2, 1, b.has ? g : g * .5, 1); } }
  for (const k of BT) done3(PB[k], n[k]); done3(PX.scaf, sc); done3(PX.crop, cr); const sh = G.blds.find(b => b.t === 'shrine'); if (sh) glow.position.set(bx(sh), by(sh) + .98, bz(sh)); return busy;
}
function rebuildLay() {
  let a = 0, p = 0, gt = 0, lp = 0, la = 0, br = 0; const P = [], K = [], c = new THREE.Color();
  for (let i = 0; i < NN; i++) {
    const L = G.lay[i]; if (!L) continue; const x = i % N, z = i / N | 0, X = tx(i), Z = tz(i);
    const jn = D4.map(([u, v]) => { const q = G.lay[(z + v) * N + x + u]; return q; });
    if (L === 1 && water[i]) { const ew = jn[0] === 1 || jn[2] === 1; put3(PX.bridge, br++, X, .02, Z, ew ? 0 : Math.PI / 2, 1.04, 1, 1); continue; }
    if (L === 1 || L === 4) {
      for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) {
        const mu = u === 1 || u === 2, mv = v === 1 || v === 2, rd = q => q === 1 || q === 4; const oc = D4.map(([e, f]) => { const o = occ[(z + f) * N + x + e]; return o && DEF[B(o) ? B(o).t : 'farm'].s && B(o) && B(o).t !== 'farm'; });
        let on = mu && mv || (mv && u === 3 && (rd(jn[0]) || oc[0])) || (mu && v === 3 && (rd(jn[1]) || oc[1])) || (mv && u === 0 && (rd(jn[2]) || oc[2])) || (mu && v === 0 && (rd(jn[3]) || oc[3])); if (!on) continue;
        const x0 = X - 1 + u * .5, z0 = Z - 1 + v * .5, q = (s, t) => [s, ground(s, t) + .06, t], A = q(x0, z0), D = q(x0 + .5, z0), E = q(x0, z0 + .5), F = q(x0 + .5, z0 + .5); P.push(...A, ...E, ...D, ...D, ...E, ...F); const j = .9 + .18 * hsh(x * 4 + u, z * 4 + v); c.set(0xd2b07a); for (let k = 0; k < 6; k++) K.push(c.r * j, c.g * j, c.b * j);
      }
      if (L === 4) { const ew = (jn[0] & 3) === 2 || jn[0] === 2 || jn[2] === 2; put3(PX.gate, gt++, X, th[i], Z, ew ? 0 : Math.PI / 2); }
    }
    if (L === 2) { put3(PX.post, p++, X, th[i], Z); let k = 0; jn.forEach((q, d) => { const o = occ[(z + D4[d][1]) * N + x + D4[d][0]]; if (q === 2 || q === 4 || o) { put3(PX.arm, a++, X, th[i], Z, -d * Math.PI / 2); k++; } }); if (!k) { put3(PX.arm, a++, X, th[i], Z, 0); put3(PX.arm, a++, X, th[i], Z, Math.PI); } }
    if (L === 3) { put3(PX.lpost, lp++, X, th[i], Z); jn.forEach((q, d) => { if (q === 3) put3(PX.larm, la++, X, th[i], Z, -d * Math.PI / 2); }); }
  }
  done3(PX.arm, a); done3(PX.post, p); done3(PX.gate, gt); done3(PX.lpost, lp); done3(PX.larm, la); done3(PX.bridge, br);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); roadM.geometry.dispose(); roadM.geometry = g; rdr.shadowMap.needsUpdate = true;
}
const puff = (x, y, z, c, v = 1, s = 1, l = 1.2) => { if (PUF.length < 140) PUF.push({ x, y, z, vx: (R() - .5) * v, vy: .5 + R() * .8, vz: (R() - .5) * v, c, s: s * (.6 + R() * .6), t: 0, l }); };

// ── seasons ──
const LOOK = [
  { sun: 0xfff0cc, si: 2.5, hs: 0xd4eef0, hg: 0x8c8a55, hi: 1.35, fog: 0xc9e4d6, sky: 0x5fa9c2, tint: [.98, 1.06, .92], leaf: 0x6ea844, crop: 0x8fca52 },
  { sun: 0xffdc9a, si: 2.8, hs: 0xf2e6c6, hg: 0x9a7f48, hi: 1.3, fog: 0xf0dfb4, sky: 0x7fb6bd, tint: [1.1, 1.02, .8], leaf: 0x8fa83c, crop: 0xf0bd3f },
  { sun: 0xffe8bd, si: 3, hs: 0xf4ecd8, hg: 0xa8885c, hi: 1.4, fog: 0xf0dcb8, sky: 0x93bfc4, tint: [1.16, 1.0, .78], leaf: 0x9aa14a, crop: 0xc9a650 },
  { sun: 0xd6e0da, si: 1.45, hs: 0xa9c4c8, hg: 0x55665a, hi: 1.4, fog: 0x8fa9a6, sky: 0x62808a, tint: [.78, .96, .84], leaf: 0x4f8a48, crop: 0x6f9a52 },
];
const look = { cur: null }; const _a = new THREE.Color();
function blendLook(k) { const s = LOOK[G.season], f = (c, h) => c.lerp(_a.set(h), k); f(sun.color, s.sun); f(hemi.color, s.hs); f(hemi.groundColor, s.hg); f(FOG.color, s.fog); f(skyM.material.uniforms.a.value, s.sky); f(leafMat.color, s.leaf); f(tuftMat.color, s.leaf); f(cropMat.color, s.crop); sun.intensity = lerp(sun.intensity, s.si, k); hemi.intensity = lerp(hemi.intensity, s.hi, k); U.tint.value.r = lerp(U.tint.value.r, s.tint[0], k); U.tint.value.g = lerp(U.tint.value.g, s.tint[1], k); U.tint.value.b = lerp(U.tint.value.b, s.tint[2], k); const wet = G.season === 3; f(wU.deep.value, wet ? 0x2f6468 : 0x1d6f77); f(wU.shal.value, wet ? 0x6f9a82 : 0x58b3a4); }

// ── camera ──
const V = { x: 13, z: 4, d: 54, yaw: .62, pit: .86, show: 0 };
function size() { const w = innerWidth, h = innerHeight; rdr.setPixelRatio(DPR); rdr.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size);
function setCam() { V.x = clamp(V.x, -42, 42); V.z = clamp(V.z, -42, 42); V.d = clamp(V.d, 20, 105); const y = 1.2, c = Math.cos(V.pit); cam.position.set(V.x + Math.sin(V.yaw) * c * V.d, y + Math.sin(V.pit) * V.d, V.z + Math.cos(V.yaw) * c * V.d); cam.lookAt(V.x, y, V.z); cam.updateMatrixWorld(); }
const _ray = new THREE.Raycaster(), _nd = new THREE.Vector2();
function at(px, py, flat) { _nd.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); _ray.setFromCamera(_nd, cam); const o = _ray.ray.origin, d = _ray.ray.direction; if (d.y > -.05) return null; let y = 1, x, z; for (let k = 0; k < (flat ? 1 : 5); k++) { const t = (y - o.y) / d.y; x = o.x + d.x * t; z = o.z + d.z * t; if (!flat) y = ground(x, z); } return { x, z }; }
function toScreen(x, y, z) { _v.set(x, y, z).project(cam); return { x: (_v.x + 1) / 2 * innerWidth, y: (1 - _v.y) / 2 * innerHeight, ok: _v.z < 1 }; }

// ── per frame ──
let tNow = 0, cropT = 0;
function drawFolk(dt) {
  let n = 0, hn = 0, bl = 0; const low = OPT.low;
  const gy = (x, z) => { const i = ti(x, z); if (i >= 0) { if (water[i] && G.lay[i] === 1) return .38; if (fl[i]) return Math.max(ground(x, z), G.water - .2); } return Math.max(ground(x, z), -.1); };
  for (const a of G.folk) {
    if (a.st === 'in' || n >= 220) continue; const mv = a.st === 'walk', y = gy(a.x, a.z) + (mv ? Math.abs(Math.sin(tNow * 9 + a.id)) * .07 : 0), k = (a.ad ? 1.15 : .85), wk = a.st === 'work' || a.st === 'build' ? Math.sin(tNow * 6 + a.id) * .22 : 0;
    put3(PF.body, n, a.x, y, a.z, a.dir, k, k, k, wk); PF.body.setColorAt(n, CLOTH[a.c]); put3(PF.head, n, a.x, y, a.z, a.dir, k, k, k, wk); PF.head.setColorAt(n, SKIN[a.k]); const jb = B(a.job); if (jb && (jb.t === 'farm' || jb.t === 'fish')) put3(PF.hat, hn++, a.x, y, a.z, a.dir, k, k, k, wk); if (bl < 340) put3(PF.blob, bl++, a.x, y + .06, a.z, 0, k); n++;
  }
  done3(PF.body, n); done3(PF.head, n); done3(PF.hat, hn); if (n) { PF.body.instanceColor.needsUpdate = true; PF.head.instanceColor.needsUpdate = true; }
  let g = 0; for (const q of G.guards) { if (g >= 60) break; const y = gy(q.x, q.z) + (q.mv ? Math.abs(Math.sin(tNow * 10 + g)) * .07 : 0); put3(PF.guard, g++, q.x, y, q.z, q.dir, 1.25, 1.25, 1.25, q.hit ? Math.max(0, Math.sin(tNow * 11 + g)) * .45 : 0); if (bl < 340) put3(PF.blob, bl++, q.x, y + .06, q.z, 0, 1.2); } done3(PF.guard, g);
  let r = 0; if (G.raid) for (const q of G.raid.list) { if (r >= 60) break; const y = gy(q.x, q.z) + (q.mv ? Math.abs(Math.sin(tNow * 10 + r)) * .07 : 0); put3(PF.raider, r++, q.x, y, q.z, q.dir, 1.3, 1.3, 1.3, q.hit ? Math.max(0, Math.sin(tNow * 12 + r)) * .5 : 0); if (bl < 340) put3(PF.blob, bl++, q.x, y + .06, q.z, 0, 1.2); } done3(PF.raider, r);
  let e = 0, lg = 0, log = 0; const put4 = new THREE.Vector3(); for (const q of G.eles) {
    const y = gy(q.x, q.z), w = q.mv ? Math.sin(tNow * 6) : 0, s = 1.1, c = Math.cos(q.dir), sn = Math.sin(q.dir), loc = (a, b, d) => put4.set(q.x + (a * c + d * sn) * s, y + b * s, q.z + (-a * sn + d * c) * s);
    put3(PF.ebody, e, q.x, y + Math.abs(w) * .05, q.z, q.dir, s, s, s, 0, w * .03); [[-.3, .42, 1], [.3, .42, -1], [-.3, -.55, -1], [.3, -.55, 1]].forEach(([a, d, f]) => { const v = loc(a, .74, d); put3(PF.eleg, lg++, v.x, v.y, v.z, q.dir, s, s, s, w * f * .42); }); const v = loc(0, 1.35, 1.1); put3(PF.etrunk, e, v.x, v.y, v.z, q.dir, s, s, s, q.war ? -1.2 + Math.sin(tNow * 8) * .5 : Math.sin(tNow * 1.4 + e) * .18 - (q.load ? .5 : 0)); if (q.load === 'timber') { const l = loc(0, .72, 1.5); put3(PX.log, log++, l.x, l.y, l.z, q.dir, 1.1); } else if (q.load) { const l = loc(0, .72, 1.5); put3(PX.log, log++, l.x, l.y, l.z, q.dir, .35, 1.6, 1.8); } if (bl < 339) put3(PF.blob, bl++, q.x, ground(q.x, q.z) + .07, q.z, 0, 3.2); e++;
  } done3(PF.ebody, e); done3(PF.eleg, lg); done3(PF.etrunk, e); done3(PX.log, log); done3(PF.blob, bl);
}
function drawFX(dt) {
  for (const f of FX.splice(0)) { if (f.k === 'dust') for (let i = 0; i < f.n; i++) puff(f.x + (R() - .5) * 1.6, ground(f.x, f.z) + .4, f.z + (R() - .5) * 1.6, cDust, 1.6, 1); if (f.k === 'arrow') arrows.push({ ...f, p: 0 }); }
  for (const b of G.blds) { if (b.fire && R() < dt * 14) { puff(bx(b) + (R() - .5), by(b) + .8 + R(), bz(b) + (R() - .5), R() < .6 ? cFire : cSmoke, .5, 1.2, 1); if (!(G.raid && G.raid.on)) b.fire = 0; } else if (!OPT.low && (b.t === 'hut' || b.t === 'manor') && b.p >= 1 && (b.id * 7 + (tNow | 0)) % 9 === 0 && R() < dt * 1.5) puff(bx(b), by(b) + 2, bz(b), _smk, .3, .5, 2.2); }
  let n = 0; for (let i = PUF.length - 1; i >= 0; i--) { const p = PUF[i]; p.t += dt; if (p.t > p.l) { PUF.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = p.t / p.l, s = p.s * Math.sin(Math.min(1, u * 1.15) * Math.PI * .92); put3(puffs, n, p.x, p.y, p.z, p.t, Math.max(.01, s)); puffs.setColorAt(n++, p.c); } done3(puffs, n); if (n) puffs.instanceColor.needsUpdate = true;
  let k = 0; for (let i = arrows.length - 1; i >= 0; i--) { const a = arrows[i]; a.p += dt * 2.6; if (a.p >= 1 || k >= 30) { arrows.splice(i, 1); continue; } const ty = ground(a.t.x, a.t.z) + .4, x = lerp(a.x, a.t.x, a.p), z = lerp(a.z, a.t.z, a.p), y = lerp(a.y, ty, a.p) + Math.sin(a.p * Math.PI) * 1.2; put3(arrowP, k++, x, y, z, Math.atan2(a.t.x - a.x, a.t.z - a.z), 1, 1, 1, lerp(-.5, .7, a.p)); } done3(arrowP, k);
  // rain
  const wet = G.season === 3 && G.sday < G.rainLen * .92; rain.visible = wet; if (wet) { const P = rain.geometry.attributes.position, A = P.array, n2 = OPT.low ? 250 : 700, v = (calm ? 8 : 34) * dt; for (let i = 0; i < n2; i++) { const o = i * 6; A[o + 1] -= v; A[o + 4] -= v; if (A[o + 4] < -2) { A[o + 1] += 40; A[o + 4] += 40; } } P.needsUpdate = true; rain.geometry.setDrawRange(0, n2 * 2); rain.position.set(V.x, 0, V.z); }
}
const _smk = new THREE.Color(0xe6e0d4);
let bBusy = 1;
function draw(dt) {
  tNow += dt; U.time.value = tNow;
  if (dirty.tree) { dirty.tree = 0; rebuildTrees(); }
  if (dirty.lay) { dirty.lay = 0; rebuildLay(); rebuildTufts(); dirty.flood = 1; }
  if (dirty.flood) { dirty.flood = 0; waterTiles(); }
  cropT -= dt; if (dirty.b || (bBusy && cropT < .0) || cropT < -2) { const was = dirty.b; dirty.b = 0; cropT = .12; bBusy = rebuildB(); if (was) { rdr.shadowMap.needsUpdate = true; rebuildTufts(); } }
  water3.position.y = G.water; wSouth.position.y = G.water; blendLook(1 - Math.exp(-dt * .7));
  const hum = G.season === 2 && G.sday > 20 || G.season === 3; glow.material.opacity = hum ? .35 + .25 * Math.sin(tNow * 3) : .12; glow.scale.setScalar(hum ? 1.15 + .15 * Math.sin(tNow * 3) : 1);
  for (let i = 0; i < SPILL.length; i++) SPILL[i].scale.x = .9 + .12 * Math.sin(tNow * 5 + i * 2);
  ban3.visible = G.guards.length > 0 || !!G.raid; ban3.position.set(G.ban.x, ground(G.ban.x, G.ban.z), G.ban.z); ban3.rotation.y = V.yaw + Math.sin(tNow * 1.5) * .08; if (G.raid) { put3(PX.boat, 0, tx(G.raid.at) - 2.6, .1, tz(G.raid.at), .2); put3(PX.boat, 1, tx(G.raid.at) - 2.2, .1, tz(G.raid.at) + 5, -.1); done3(PX.boat, 2); } else if (PX.boat.count) done3(PX.boat, 0);
  drawFolk(dt); drawFX(dt); setCam(); rdr.render(scene, cam);
}
// ── card pictures ──
const THUMB = {};
function thumbs() {
  const S = new THREE.Scene(), l = new THREE.DirectionalLight(0xfff0d8, 2.8); l.position.set(-3, 6, 4); S.add(l, new THREE.HemisphereLight(0xffffff, 0xb09a70, 1.6)); const c = new THREE.PerspectiveCamera(26, 4 / 3, .1, 60); rdr.setPixelRatio(1); rdr.setSize(200, 150, false); rdr.setClearColor(0, 0); rdr.shadowMap.needsUpdate = false;
  const pics = { ...Object.fromEntries(BT.map(k => [k, [k]])), road: ['roadT'], wall: ['post', 'arm'], levee: ['lpost', 'larm'] };
  for (const k in pics) {
    const g = new THREE.Group(); if (k === 'wall' || k === 'levee') { for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(GEO[pics[k][0]], MAT); a.position.x = i * 2 - 2; g.add(a); if (i < 2) { const b = new THREE.Mesh(GEO[pics[k][1]], MAT); b.position.x = i * 2 - 2; g.add(b); const d = b.clone(); d.rotation.y = Math.PI; d.position.x = i * 2; g.add(d); } } } else g.add(new THREE.Mesh(GEO[pics[k][0]], MAT)); if (k === 'farm') { const q = new THREE.Mesh(GEO.crop, new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xd8b23f })); g.add(q); }
    S.add(g); const s = k === 'manor' ? 4.6 : (DEF[k] && DEF[k].s === 2) ? 3.5 : k === 'wall' || k === 'levee' ? 2.6 : 2.2; c.position.set(s * 2.1, s * 1.9, s * 3); c.lookAt(0, s * .2, 0); rdr.clippingPlanes = k === 'fish' ? [] : [new THREE.Plane(new THREE.Vector3(0, 1, 0), k === 'wall' || k === 'levee' ? 0 : .12)]; rdr.render(S, c); const q = document.createElement('canvas'); q.width = 200; q.height = 150; q.getContext('2d').drawImage(cv, 0, 0); THUMB[k] = q.toDataURL('image/png'); S.remove(g);
  }
  rdr.clippingPlanes = []; rdr.setClearColor(0xcfe3d8, 1); size();
}
