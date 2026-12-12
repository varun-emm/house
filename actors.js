// Low-poly cricketers: generated bodies, a small skeleton, and all animation.
const Actors = (() => {
const T = THREE, V3 = T.Vector3, Q = T.Quaternion, PI = Math.PI;
const SKIN = ['#f2c6a2', '#dfac82', '#c99468', '#b27c52', '#8f6040', '#6d462c'];
// bone: name, parent, rest position
const BONES = [['hips', -1, 0, .95, 0], ['spine', 0, 0, 1.02, 0], ['head', 1, 0, 1.5, 0], ['la', 1, .245, 1.42, 0], ['lf', 3, .245, 1.14, 0], ['ra', 1, -.245, 1.42, 0], ['rf', 5, -.245, 1.14, 0], ['lt', 0, .105, .92, 0], ['ls', 7, .105, .5, 0], ['rt', 0, -.105, .92, 0], ['rs', 9, -.105, .5, 0], ['lk', 8, .105, .08, 0], ['rk', 10, -.105, .08, 0]];
const IX = Object.fromEntries(BONES.map((b, i) => [b[0], i])), N = BONES.length;

// ---------- geometry ----------
let SEGK = 1.5;
function Builder() {
  let part = 0; const pid = [], pos = [], nor = [], col = [], si = [], sw = [], a = new V3(), b = new V3(), c = new V3(), n = new V3(), cc = new T.Color();
  const tri = (p, q, r, color, bone) => { a.set(...p); b.set(...q); c.set(...r); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); cc.set(color); for (const v of [p, q, r]) { pid.push(part); pos.push(...v); nor.push(n.x, n.y, n.z); col.push(cc.r, cc.g, cc.b); si.push(bone, 0, 0, 0); sw.push(1, 0, 0, 0); } };
  const self = {
    // rings: [y, rx, rz, cx, cz]; colour may be a function of the face centre (return null to leave it open)
    tube(bone, rings, seg, color, { cap = 3, rot = 0, sub = 1, flat = false } = {}) {
      part = flat ? 0 : part + 1; seg = Math.max(seg, Math.round(seg * SEGK)); rot = rot * Math.round(seg) / Math.round(seg);
      // smooth extra rings between the given ones (Catmull-Rom on every ring value)
      for (let k = 1; k < sub; k++) { const out = []; for (let i = 0; i < rings.length; i++) { out.push(rings[i]); if (i < rings.length - 1) { const a = rings[Math.max(0, i - 1)], b = rings[i], c = rings[i + 1], d = rings[Math.min(rings.length - 1, i + 2)], cr = (q, j) => { const x0 = a[j] || 0, x1 = b[j] || 0, x2 = c[j] || 0, x3 = d[j] || 0; return .5 * (2 * x1 + (x2 - x0) * q + (2 * x0 - 5 * x1 + 4 * x2 - x3) * q * q + (3 * x1 - x0 - 3 * x2 + x3) * q * q * q); }; out.push([0, 1, 2, 3, 4].map(j => j === 0 ? (b[0] + c[0]) / 2 : Math.max(j < 3 ? .002 : -9, cr(.5, j)))); } } rings = out; }
      const bi = IX[bone], R = rings.map(([y, rx, rz, cx = 0, cz = 0]) => Array.from({ length: seg }, (_, j) => { const t = (j + rot) / seg * PI * 2; return [cx + Math.sin(t) * rx, y, cz + Math.cos(t) * rz]; }));
      const pickc = (pts, i) => { const m = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / pts.length); return typeof color === 'function' ? color(m[0], m[1], m[2], i) : color; };
      for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, A = R[i][j], B = R[i][k], C = R[i + 1][k], D = R[i + 1][j], col = pickc([A, B, C, D], i); if (!col) continue; const up = R[i + 1][0][1] > R[i][0][1]; if (up) { tri(A, B, C, col, bi); tri(A, C, D, col, bi); } else { tri(A, C, B, col, bi); tri(A, D, C, col, bi); } }
      for (const e of [0, 1]) { if (!(cap & (e + 1))) continue; const L = e ? R[R.length - 1] : R[0], m = L[0].map((_, k) => L.reduce((s, p) => s + p[k], 0) / seg), other = e ? R[R.length - 2][0][1] : R[1][0][1], top = L[0][1] > other; for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, col = pickc([L[j], L[k], m], e ? R.length : -1); if (!col) continue; top ? tri(L[j], L[k], m, col, bi) : tri(L[k], L[j], m, col, bi); } }
      return self;
    },
    box(bone, x, y, z, w, h, d, color, taper = 1) {
      part = 0; const bi = IX[bone], p = []; for (const sy of [0, 1]) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push([x + sx * w / 2 * (sy ? taper : 1), y + (sy - .5) * h, z + sz * d / 2 * (sy ? taper : 1)]);
      const f = (i, j, k, l) => { tri(p[i], p[j], p[k], color, bi); tri(p[i], p[k], p[l], color, bi); }; f(0, 1, 2, 3); f(7, 6, 5, 4); f(0, 4, 5, 1); f(1, 5, 6, 2); f(2, 6, 7, 3); f(3, 7, 4, 0); return self;
    },
    // average normals across faces of the same tube, so curved parts shade smoothly
    smooth() { const map = new Map(), q = v => Math.round(v * 2000); for (let i = 0; i < pid.length; i++) { if (!pid[i]) continue; const k = pid[i] + ',' + q(pos[i * 3]) + ',' + q(pos[i * 3 + 1]) + ',' + q(pos[i * 3 + 2]); let e = map.get(k); if (!e) map.set(k, e = [0, 0, 0, []]); e[0] += nor[i * 3]; e[1] += nor[i * 3 + 1]; e[2] += nor[i * 3 + 2]; e[3].push(i); }
      for (const [x, y, z, l] of map.values()) { const n = Math.hypot(x, y, z) || 1; for (const i of l) { nor[i * 3] = x / n; nor[i * 3 + 1] = y / n; nor[i * 3 + 2] = z / n; } } return self; },
    done() { self.smooth(); if (self.ao) for (let i = 0; i < pos.length; i += 3) { const x = Math.abs(pos[i]), y = pos[i + 1], z = pos[i + 2]; let k = 1;
        k *= .8 + .2 * Math.min(1, y / .5);                                             // legs darken toward the grass
        if (x < .13 && y > .74 && y < 1.0) k *= .82 + .18 * Math.min(1, x / .13);         // between the legs
        if (x > .15 && x < .26 && y > 1.18 && y < 1.42) k *= .84;                       // under the arms
        if (y > 1.5 && y < 1.6 && z > -.02 && x < .09) k *= .8;                          // under the chin
        col[i] *= k; col[i + 1] *= k; col[i + 2] *= k; }
      const mk = keep => { const idx = []; for (let t = 0; t < pid.length; t += 3) if (keep(pid[t])) idx.push(t, t + 1, t + 2); const P = (a, n) => idx.flatMap(i => a.slice(i * n, i * n + n)), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P(pos, 3), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P(nor, 3), 3)); g.setAttribute('color', new T.Float32BufferAttribute(P(col, 3), 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(P(si, 4), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(P(sw, 4), 4)); return g; };
      const g = mk(() => true); g.userData.line = mk(p => p > 0); return g; }
  };
  return self;
}
// kind: field | bowl | keep | bat | ump
function bodyGeometry(look, kit, kind) {
  const B = Object.assign(Builder(), { ao: true }), sk = SKIN[look.skin], hair = look.hair ? '#6b4526' : look.grey ? '#4a4643' : '#1a1310', M = kit.main, A = kit.accent, K = kit.trim, PT = kit.pants, st = kit.style, csk = kit.id === 'CSK';
  const shirt = (x, y, z) => {
    if (kind === 'ump' || kind === 'mick') return M;
    if (kind === 'harriet' || kind === 'coach' || kind === 'cheer') return Math.abs(x) < .045 && z > 0 && y > 1.2 ? (kind === 'cheer' ? kit.accent || '#ffffff' : '#f4f1ea') : M;
    if (y > 1.455) return K;
    const sideP = Math.abs(x) > .15 && y < 1.33;
    if (st === 'side') return sideP ? A : y < 1.06 ? K : M;
    if (st === 'hoop') return sideP ? kit.dark : y > 1.12 && y < 1.24 && z > 0 ? A : M;
    if (st === 'sash') return Math.abs(x * .9 + (y - 1.2)) < .075 && z > 0 ? K : sideP ? A : M;
    if (st === 'half') return y > 1.28 ? A : y < 1.06 ? K : M;
    if (st === 'stripe') return Math.abs(x) < .06 && z > 0 ? A : sideP ? kit.dark : M;
    return M;
  };
  // pelvis, torso
  B.tube('hips', [[.82, .15, .11], [.9, .175, .125], [1.0, .172, .12], [1.04, .165, .115]], 10, PT);
  B.tube('spine', [[.97, .172, .122], [1.1, .178, .128], [1.18, .188, .13], [1.28, .212, .135], [1.38, .238, .135], [1.45, .205, .115], [1.49, .085, .08]], 12, shirt, { sub: 2 });
  // arms
  for (const s of [1, -1]) {
    const U = s > 0 ? 'la' : 'ra', F = s > 0 ? 'lf' : 'rf', x = s * .255;
    B.tube(U, [[1.47, .05, .06, s * .235], [1.42, .078, .078, x], [1.3, .075, .075, x], [1.265, .078, .078, x]], 8, M); B.tube(U, [[1.268, .079, .079, x], [1.235, .079, .079, x]], 8, K);
    B.tube(U, [[1.25, .052, .052, x], [1.12, .048, .048, x]], 7, sk);
    B.tube(F, [[1.17, .05, .05, x], [1.08, .052, .052, x], [.95, .037, .037, x]], 7, sk);
    if (kind === 'bat') { B.tube(F, [[1.02, .06, .06, x], [.94, .062, .062, x]], 8, K); B.tube(F, [[.95, .066, .07, x], [.89, .078, .085, x], [.82, .06, .07, x]], 7, '#f5f5f2'); }
    else if (kind === 'keep') B.tube(F, [[.99, .062, .062, x], [.92, .09, .07, x], [.8, .105, .06, x], [.74, .07, .045, x]], 8, K);
    else { B.tube(F, [[.96, .035, .038, x], [.93, .045, .056, x], [.88, .047, .058, x], [.82, .036, .045, x], [.8, .02, .025, x]], 7, sk, { sub: 2 }); B.box(F, x - s * .045, .9, .03, .022, .055, .024, sk, .8); }
  }
  // legs
  for (const s of [1, -1]) {
    const U = s > 0 ? 'lt' : 'rt', F = s > 0 ? 'ls' : 'rs', K2 = s > 0 ? 'lk' : 'rk', x = s * .105;
    B.tube(U, [[.95, .1, .11, s * .095], [.8, .105, .112, x], [.62, .088, .092, x], [.48, .072, .076, x]], 8, (cx, cy, cz) => kind !== 'ump' && cx * s > .17 ? (csk ? A : A) : PT);
    B.tube(F, [[.53, .074, .078, x], [.38, .078, .082, x, -.01], [.2, .062, .066, x], [.08, .058, .062, x]], 8, PT);
    { const up = ['ump', 'mick', 'harriet', 'coach'].includes(kind) ? '#25262b' : '#fafafa'; B.tube(K2, [[.11, .052, .07, x, 0], [.085, .06, .11, x, .03], [.055, .066, .14, x, .045], [.03, .068, .152, x, .05], [.022, .07, .155, x, .05], [0, .066, .148, x, .05]], 9, (cx, cy) => cy < .024 ? '#3a3d45' : Math.abs(cy - .05) < .014 && Math.abs(cx - x) > .045 ? (up === '#25262b' ? up : K) : up, { sub: 2 }); }
    if (kind === 'bat' || kind === 'keep') { const top = kind === 'bat' ? .66 : .56;
      B.tube(F, [[.07, .085, .1, x, .025], [.25, .098, .108, x, .03], [.46, .104, .112, x, .035], [.56, .106, .115, x, .04], [top, .09, .1, x, .045]], 9, (cx, cy, cz) => cz < -.035 ? null : Math.abs(cy - .51) < .05 ? K : '#f7f7f4', { cap: 2 }); for (const y of [.18, .36, .5]) B.box(F, x, y, -.01, .2, .03, .15, kit.dark || '#444'); }
  }
  // head
  B.tube('head', [[1.44, .062, .062], [1.56, .06, .06, 0, .01]], 8, sk);
  const hs = 1.13, hy = y => 1.545 + (y - 1.53) * hs, face = (x, y, z) => { const yy = (y - 1.545) / hs + 1.53; if (yy > 1.755) return hair; if (z < -.005 && yy > 1.6) return hair; if (look.beard && yy < 1.632 && z > -.06) return z > .085 && yy > 1.605 && Math.abs(x) < .05 ? sk : hair; return sk; };
  B.tube('head', [[1.53, .05, .06, 0, .035], [1.555, .08, .09, 0, .022], [1.6, .1, .112, 0, .012], [1.64, .108, .12], [1.7, .112, .125], [1.765, .108, .122], [1.81, .086, .1], [1.835, .04, .05]].map(r => [hy(r[0]), r[1] * hs, r[2] * hs, 0, (r[4] || 0) * hs]), 12, face, { rot: .5, sub: 3 });
  for (const s of [1, -1]) { B.box('head', s * .046, hy(1.69), .126, .032, .02, .02, '#fff'); B.box('head', s * .044, hy(1.69), .134, .016, .02, .014, '#15100e'); B.box('head', s * .046, hy(1.716), .128, .046, .011, .018, hair); B.box('head', s * .126, hy(1.67), 0, .02, .05, .04, sk); }
  B.box('head', 0, hy(1.662), .142, .03, .045, .03, sk, .7); B.box('head', 0, hy(1.61), .124, .05, .012, .02, look.beard ? '#8e4a3c' : '#9c5a48');
  if (kind === 'bat') {
    const hc = kit.dark, hm = kit.main;
    B.tube('head', [[1.6, .132, .138], [1.7, .146, .158], [1.79, .145, .158], [1.87, .115, .13], [1.915, .05, .06]].map(r => [hy(r[0]) - .01, r[1] * 1.04, r[2] * 1.04]), 12, (x, y, z) => y < hy(1.74) && z > .03 ? null : hm, { cap: 2, rot: .5, sub: 2 });
    B.box('head', 0, hy(1.755), .165, .24, .02, .13, hc); for (const y of [1.6, 1.64, 1.68]) B.box('head', 0, hy(y), .172, .2, .009, .012, '#c9ced8'); for (const s of [1, -1]) { B.box('head', s * .1, hy(1.64), .172, .01, .1, .012, '#c9ced8'); B.box('head', s * .128, hy(1.64), .11, .012, .1, .1, hc); }
  } else if (kind === 'mick') { B.tube('head', [[1.74, .25, .26], [1.752, .245, .255]].map(r => [hy(r[0]), r[1], r[2]]), 14, '#8a6a42'); B.tube('head', [[1.745, .13, .143], [1.82, .125, .136], [1.875, .11, .118], [1.885, .05, .05]].map(r => [hy(r[0]), r[1], r[2]]), 12, '#9c7a4e'); B.tube('head', [[1.752, .134, .146], [1.772, .134, .146]].map(r => [hy(r[0]), r[1], r[2]]), 12, '#3a2a1a');
  } else if (kind === 'harriet' || kind === 'cheer') { B.tube('head', [[1.66, .125, .13, 0, -.02], [1.74, .128, .134, 0, -.012], [1.8, .11, .118], [1.845, .06, .07]].map(r => [hy(r[0]), r[1], r[2]]), 12, (x, y, z) => z > .06 && y < hy(1.78) ? null : hair, { sub: 2 }); B.box('head', 0, hy(1.56), -.075, .22, .26, .07, hair, .9); for (const s of [1, -1]) B.box('head', s * .112, hy(1.6), .0, .035, .2, .1, hair, .85);
  } else if (kind === 'ump') { B.tube('head', [[1.745, .21, .22], [1.755, .2, .21]].map(r => [hy(r[0]), r[1], r[2]]), 12, '#f2efe6'); B.tube('head', [[1.75, .13, .142], [1.83, .118, .13], [1.87, .07, .08]].map(r => [hy(r[0]), r[1], r[2]]), 10, '#f7f4ea'); }
  else if (kind !== 'bowl') { const cc = kit.main; B.tube('head', [[1.725, .13, .143], [1.79, .13, .143], [1.845, .095, .11], [1.865, .03, .03]].map(r => [hy(r[0]), r[1], r[2]]), 10, cc, { sub: 2 }); B.box('head', 0, hy(1.735), .195, .17, .018, .14, K); }
  return B.done();
}
function batGeometry(kit) {
  const B = Builder();
  B.tube('hips', [[.02, .02, .02], [-.14, .019, .019], [-.145, .023, .023], [-.3, .019, .019], [-.34, .03, .022]], 8, (x, y) => y > -.3 ? kit.trim : '#d9b373');
  B.tube('hips', [[-.31, .022, .02], [-.37, .056, .02], [-.6, .057, .024, 0, -.008], [-.78, .058, .032, 0, -.012], [-.86, .054, .018, 0, -.004], [-.875, .035, .012]], 8, (x, y, z) => y < -.4 && y > -.62 && z > 0 ? kit.main : y > -.4 && z > 0 ? '#f7f2e4' : '#e8c88e', { rot: .5 });
  return B.done();
}
const rim = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); outgoingLight += vec3(1.0, .96, .88) * pow(rimK, 3.0) * .32 + diffuseColor.rgb * .06;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'rim'; return m; };
const lam = rim(new T.MeshLambertMaterial({ vertexColors: true }));
const lineMat = new T.MeshBasicMaterial({ color: 0x0b0d16, side: T.BackSide }); lineMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * 0.0068;'); }; lineMat.customProgramCacheKey = () => 'line';
const lamStatic = rim(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
function shadowMat(dx, dz, ref, op) {
  const m = new T.MeshBasicMaterial({ color: 0x03140a, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: ref, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp });
  m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4;
  m.userData.u = { value: new T.Vector2(dx, dz) };
  m.onBeforeCompile = s => { s.uniforms.shd = m.userData.u; s.vertexShader = 'uniform vec2 shd;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 wp=modelMatrix*vec4(transformed,1.0);float hh=max(wp.y,0.0);wp.x+=shd.x*hh;wp.z+=shd.y*hh;wp.y=0.018;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`); };
  m.customProgramCacheKey = () => 'shu' + ref; return m;
}
const SH = [shadowMat(-.75, -.5, 1, .3), shadowMat(.6, .42, 2, .22)];
// the light presets move these: [[dx, dz, opacity] or null, ...]
const setShadows = l => SH.forEach((m, i) => { const v = l && l[i]; m.visible = !!v; if (v) { m.userData.u.value.set(v[0], v[1]); m.opacity = v[2]; } });
// a soft dark spot under every player, so they sit on the grass
const BLOB = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.55, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); })();
const BLOBG = new T.PlaneGeometry(.95, .95);
function nameTexture(p, kit) {
  return World.tex(256, 192, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = kit.ink; x.textAlign = 'center'; let fs = 58; x.font = `800 ${fs}px "Saira Condensed",Arial Narrow,sans-serif`; while (x.measureText(p.s).width > 236) x.font = `800 ${--fs}px "Saira Condensed",Arial Narrow,sans-serif`; x.fillText(p.s, W / 2, p.num ? 58 : 100); if (p.num) { x.font = '800 124px "Saira Condensed",Arial Narrow,sans-serif'; x.fillText(p.num, W / 2, 172); } });
}
const _m = new T.Matrix4(), _m2 = new T.Matrix4(), _v = new V3(), _v2 = new V3(), _d = new V3(), _p = new V3(), _u = new V3(), _w = new V3(), _ax = new V3(), _q = new Q(), _q2 = new Q(), DOWN = new V3(0, -1, 0), _e = new T.Euler();
const L_UP = .28, L_FO = .285, L_TH = .42, L_SH = .42;

class Actor {
  constructor(p, kit, kind) {
    this.p = p; this.kit = kit; this.kind = kind; const root = this.root = new T.Group();
    this.b = BONES.map(([n]) => { const b = new T.Bone(); b.name = n; return b; });
    BONES.forEach(([n, par, x, y, z], i) => { const b = this.b[i]; if (par < 0) b.position.set(x, y, z); else { const P = BONES[par]; b.position.set(x - P[2], y - P[3], z - P[4]); this.b[par].add(b); } });
    const geo = bodyGeometry(p.look, kit, kind); this.mesh = new T.SkinnedMesh(geo, lam); this.mesh.frustumCulled = false; this.mesh.add(this.b[0]); root.add(this.mesh); this.mesh.updateMatrixWorld(true); const skel = new T.Skeleton(this.b); this.mesh.bind(skel);
    { const o = new T.SkinnedMesh(geo.userData.line, lineMat); o.frustumCulled = false; o.bind(skel, this.mesh.bindMatrix); root.add(o); this.line = o; }
    { const b = new T.Mesh(BLOBG, BLOB); b.rotation.x = -PI / 2; b.position.y = .014; b.renderOrder = 1; root.add(b); this.blob = b; }
    this.sh = SH.map(m => { const s = new T.SkinnedMesh(geo, m); s.frustumCulled = false; s.renderOrder = 1; s.bind(skel, this.mesh.bindMatrix); root.add(s); return s; });
    this.rest = this.b.map(b => b.position.clone()); this.tq = this.b.map(() => new Q()); this.eu = new Float32Array(N * 3); this.hip = new V3(0, .95, 0); this.ht = new V3(0, .95, 0);
    if (kind !== 'ump') { const tx = nameTexture(p, kit), pl = new T.Mesh(new T.PlaneGeometry(.36, .27), new T.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); pl.position.set(0, .29, -.139); pl.rotation.y = PI; this.b[1].add(pl); this.tag = pl; }
    if (kind === 'bat') { this.bat = new T.Mesh(batGeometry(kit), lamStatic); root.add(this.bat); this.grip = new V3(0, 1, .3); this.bq = new Q(); }
    this.name = 'stand'; this.t = 0; this.ph = Math.random() * 6; this.k = 16; this.side = 1; this.dirY = 0; this.faceY = 0;
  }
  // left-handers are the same model mirrored
  mirror(on) { this.side = on ? -1 : 1; this.root.scale.x = on ? -1 : 1; if (this.tag) this.tag.scale.x = on ? -1 : 1; return this; }
  at(x, z, ry) { this.root.position.set(x, 0, z); if (ry !== undefined) { this.root.rotation.y = ry; this.faceY = ry; } return this; }
  play(name, o) { if (this.name !== name || o) { this.name = name; this.t = 0; Object.assign(this, o || {}); } return this; }
  dispose() { this.root.parent && this.root.parent.remove(this.root); this.mesh.geometry.dispose(); this.line && this.line.geometry.dispose(); if (this.tag) { this.tag.material.map.dispose(); this.tag.material.dispose(); } this.mesh.skeleton.dispose(); }
  face(x, z, k = 1) { const a = Math.atan2(x - this.root.position.x, z - this.root.position.z); let d = a - this.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.root.rotation.y += d * k; }
  handPos(out, left) { const f = this.b[left ? IX.lf : IX.rf]; this.root.updateMatrixWorld(true); return f.localToWorld(out.set(0, -.27, 0)); }
  E(n, x = 0, y = 0, z = 0) { const i = IX[n] * 3; this.eu[i] = x; this.eu[i + 1] = y; this.eu[i + 2] = z; }
  update(dt) {
    this.t += dt; const f = CLIPS[this.name]; this.eu.fill(0); this.ht.set(0, .95, 0); this.ik = null;
    f(this, this.t, dt);
    if (this.nodT !== undefined) { const u = this.t - this.nodT, h = IX.head * 3; if (u < .95) this.eu[h] += u < .5 ? Math.sin(u / .5 * PI) * .42 : Math.sin((u - .5) / .45 * PI) * .2; }
    if (this.pose) { if (this.bat) this.bat.visible = true; this.applyPose(this.pose); this.pose = null; return; }
    const k = 1 - Math.exp(-dt * this.k);
    for (let i = 0; i < N; i++) { _e.set(this.eu[i * 3], this.eu[i * 3 + 1], this.eu[i * 3 + 2], 'YXZ'); this.tq[i].setFromEuler(_e); this.b[i].quaternion.slerp(this.tq[i], k); }
    this.hip.lerp(this.ht, k); this.b[0].position.copy(this.hip);
    if (this.ik) { for (const b of this.b) b.updateMatrix(); for (const s of this.ik.hands) this.arm(s, this.ik.p, this.ik.w); }
    if (this.bat) { this.bat.visible = true; this.b[0].updateMatrix(); this.b[1].updateMatrix(); this.b[5].updateMatrix(); this.b[6].updateMatrix(); _m.copy(this.b[0].matrix).multiply(this.b[1].matrix).multiply(this.b[5].matrix).multiply(this.b[6].matrix); _v.set(0, -.27, 0).applyMatrix4(_m); this.bat.position.copy(_v); this.bat.quaternion.setFromRotationMatrix(_m).multiply(_q.setFromAxisAngle(_ax.set(1, 0, 0), this.batTilt === undefined ? -.9 : this.batTilt)); }
  }
  // two-bone IK; target in root space
  limb(ui, fi, L1, L2, parentM, tgt, pole, w = 1) {
    _m2.copy(parentM).invert(); _v.copy(tgt).applyMatrix4(_m2); _p.copy(pole).transformDirection(_m2); const up = this.b[ui], fo = this.b[fi];
    _d.copy(_v).sub(up.position); let d = _d.length(); _d.normalize(); d = Math.min(d, (L1 + L2) * .999); d = Math.max(d, .12);
    const ca = CK.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    _p.addScaledVector(_d, -_p.dot(_d)).normalize(); _u.copy(_d).multiplyScalar(ca).addScaledVector(_p, sa);
    _w.copy(up.position).addScaledVector(_d, d).sub(_v2.copy(up.position).addScaledVector(_u, L1)).normalize();
    _q.setFromUnitVectors(DOWN, _u); _q2.setFromUnitVectors(DOWN, _w); const loc = _q.clone().invert().multiply(_q2);
    if (w < 1) { up.quaternion.slerp(_q, w); fo.quaternion.slerp(loc, w); } else { up.quaternion.copy(_q); fo.quaternion.copy(loc); }
    up.updateMatrix(); fo.updateMatrix();
  }
  arm(left, tgt, w = 1) { this.b[0].updateMatrix(); this.b[1].updateMatrix(); _m.copy(this.b[0].matrix).multiply(this.b[1].matrix); this.limb(left ? IX.la : IX.ra, left ? IX.lf : IX.rf, L_UP, L_FO, _m.clone(), tgt, new V3(left ? .7 : -.7, -.6, -.5), w); }
  applyPose(o) {
    const B = this.b; this.hip.set(...o.hip); B[0].position.copy(this.hip); B[0].quaternion.setFromEuler(_e.set(o.hy ? o.hy[0] : 0, o.hy ? o.hy[1] : 0, o.hy ? o.hy[2] : 0, 'YXZ')); B[1].quaternion.setFromEuler(_e.set(o.sp[0], o.sp[1], o.sp[2], 'YXZ')); B[2].quaternion.setFromEuler(_e.set(o.hd[0], o.hd[1], o.hd[2], 'YXZ'));
    B[0].updateMatrix(); B[1].updateMatrix(); const hm = B[0].matrix.clone();
    for (const left of [1, 0]) { const ft = left ? o.lf : o.rf, t = left ? IX.lt : IX.rt, s = left ? IX.ls : IX.rs, k = left ? IX.lk : IX.rk; this.limb(t, s, L_TH, L_SH, hm, new V3(ft[0], .08 + (ft[2] || 0), ft[1]), new V3(left ? .35 : -.25, .1, 1)); B[k].quaternion.copy(B[0].quaternion).multiply(B[t].quaternion).multiply(B[s].quaternion).invert(); if (ft[3]) B[k].quaternion.multiply(_q.setFromAxisAngle(_ax.set(0, 1, 0), ft[3])); }
    const toe = new V3(...o.toe).normalize(), fc = new V3(...o.face); fc.addScaledVector(toe, -fc.dot(toe)).normalize(); const y = toe.clone().negate(), xA = y.clone().cross(fc); _m.makeBasis(xA, y, fc); const bq = new Q().setFromRotationMatrix(_m); this.bat.position.set(...o.g); this.bat.quaternion.copy(bq);
    const g = new V3(...o.g); this.arm(1, g.clone().addScaledVector(toe, .05)); this.arm(0, g.clone().addScaledVector(toe, .17));
  }
}
// ---------- batting poses (model space: bowler toward +x, off side toward +z) ----------
const PO = {
  stance: { hip: [0, .84, 0], hy: [0, 0, 0], sp: [.42, .12, -.05], hd: [-.2, 1.05, 0], lf: [.2, .02, 0, .35], rf: [-.2, 0, 0, 0], g: [.06, .86, .36], toe: [-.42, -.88, .1], face: [.9, -.4, 0] },
  lift: { hip: [0, .86, 0], hy: [0, 0, 0], sp: [.34, -.05, -.05], hd: [-.2, 1.2, 0], lf: [.24, .03, 0, .4], rf: [-.2, 0, 0, 0], g: [-.12, 1.1, .28], toe: [-.72, .66, -.12], face: [.6, .7, .3] }
};
const mixA = (a, b, k) => a.map((v, i) => v + ((b[i] || 0) - v) * k);
function mixPose(a, b, k) { const o = {}; for (const n in a) o[n] = mixA(a[n], b[n], k); return o; }
function shotPose(type, c, h) {    // c: contact point, h: [hx,hz] hit direction, both in model space
  const P = {}; const sub = (t, L) => [c[0] - t[0] * L, c[1] - t[1] * L, c[2] - t[2] * L], nrm = t => { const l = Math.hypot(...t); return t.map(v => v / l); };
  if (type === 'block') { const t = nrm([-.28, -.95, .06]); P.c = { hip: [.2, .78, .02], hy: [0, .15, 0], sp: [.45, .3, -.32], hd: [-.25, .85, 0], lf: [.55, CK.clamp(c[2] - .22, -.1, .3), 0, .7], rf: [-.25, 0, 0, 0], g: sub(t, .58), toe: t, face: [1, -.15, .1] }; P.f = P.c; P.f2 = P.c; return P; }
  if (type === 'drive' || type === 'loft' || type === 'punch') {
    const back = type === 'punch', t = nrm(back ? [-.1, -.97, .16] : type === 'loft' ? [.02, -.98, .16] : [-.12, -.97, .16]);
    P.c = { hip: back ? [-.08, .88, .02] : [.2, .78, .03], hy: [0, .35, 0], sp: [.42, .35, back ? 0 : -.2], hd: [-.1, .55, 0], lf: back ? [.12, .05, 0, .5] : [.58, CK.clamp(c[2] - .28, -.1, .32), 0, .8], rf: back ? [-.3, .05, 0, .2] : [-.26, .02, 0, .2], g: sub(t, .6), toe: t, face: [h[0], .08, h[1]] };
    P.f = { ...P.c, hip: [.24, .82, .04], hy: [0, .6, 0], sp: [.15, .6, -.1], hd: [-.1, .2, 0], rf: [-.24, .04, .03, .5], g: [.52, 1.3, .3], toe: type === 'loft' ? [.6, .78, -.1] : [.8, .55, .1], face: [-.5, .8, .1] };
    P.f2 = type === 'loft' ? { ...P.f, sp: [-.05, .8, .05], g: [.22, 1.5, .02], toe: [-.75, .1, -.62], face: [.1, 1, 0] } : { ...P.f, g: [.4, 1.42, .22], toe: [.1, .96, -.25], face: [-.9, .1, .2] }; return P;
  }
  if (type === 'cut') { const t = nrm([.25, -.12, .95]); P.c = { hip: [-.06, .84, .06], hy: [0, -.05, 0], sp: [.48, .1, .05], hd: [-.2, .9, 0], lf: [.16, .02, 0, .3], rf: [-.3, .12, 0, .1], g: sub(t, .58), toe: t, face: [h[0] + .2, .1, Math.min(h[1], .5)] }; P.f = { ...P.c, sp: [.25, .5, 0], g: [.42, 1.2, .28], toe: [.8, .35, -.35], face: [0, 1, 0] }; P.f2 = { ...P.f, g: [.3, 1.38, .15], toe: [.15, .6, -.75], face: [0, .6, .8] }; return P; }
  if (type === 'sweep') { const t = nrm([.75, -.35, .55]); P.c = { hip: [.12, .52, 0], hy: [0, .5, 0], sp: [.5, .3, -.1], hd: [-.2, .4, 0], lf: [.5, .16, 0, .8], rf: [-.3, -.05, 0, .3], g: sub(t, .6), toe: t, face: [.4, .2, -.8] }; P.f = { ...P.c, sp: [.2, .9, 0], g: [.2, 1.05, .0], toe: [.1, .3, -.9], face: [0, 1, 0] }; P.f2 = { ...P.f, g: [.05, 1.15, .05], toe: [-.6, .5, -.6] }; return P; }
  if (type === 'glance') { const t = nrm([.05, -.98, .18]); P.c = { hip: [-.04, .86, .02], hy: [0, .3, 0], sp: [.38, .3, -.05], hd: [-.2, .7, 0], lf: [.22, .02, 0, .6], rf: [-.22, .02, 0, 0], g: sub(t, .58), toe: t, face: [.5, 0, -.85] }; P.f = { ...P.c, sp: [.3, .6, 0], g: [.35, 1.05, .2], toe: [.7, .2, -.5], face: [0, .6, -.6] }; P.f2 = P.f; return P; }
  // pull / hook
  const t = nrm([.8, -.1, .6]); P.c = { hip: [-.2, .88, .0], hy: [0, .55, 0], sp: [.25, .45, .08], hd: [-.1, .4, 0], lf: [.16, -.12, 0, 1], rf: [-.34, .12, 0, .4], g: sub(t, .6), toe: t, face: [.35, .05, -.9] };
  P.f = { ...P.c, hy: [0, .9, 0], sp: [.05, .7, .1], g: [.18, 1.34, -.1], toe: [.25, .3, -.92], face: [0, 1, .2] }; P.f2 = { ...P.f, g: [-.02, 1.45, -.08], toe: [-.7, .1, -.7], face: [0, 1, 0] }; return P;
}
// ---------- clips ----------
const sm = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
function keys(a, t, list) { let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++; const A = list[i], B = list[i + 1], k = sm((t - A[0]) / (B[0] - A[0])); const names = new Set([...Object.keys(A[1]), ...Object.keys(B[1])]); for (const n of names) { const p = A[1][n] || [0, 0, 0], q = B[1][n] || [0, 0, 0]; if (n === 'hip') a.ht.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); else a.E(n, lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); } }
function running(a, dt, speed, lean = .18) {
  a.ph += dt * (2.2 + speed * 1.5); const s = Math.sin(a.ph), c = Math.cos(a.ph), A = CK.clamp(speed / 7, .25, 1);
  a.E('lt', -s * .95 * A - .12, 0, 0); a.E('rt', s * .95 * A - .12, 0, 0); a.E('ls', .15 + 1.35 * A * Math.max(0, c), 0, 0); a.E('rs', .15 + 1.35 * A * Math.max(0, -c), 0, 0);
  a.E('la', s * .85 * A, 0, .12); a.E('ra', -s * .85 * A, 0, -.12); a.E('lf', -1.2 * A - .2); a.E('rf', -1.2 * A - .2); a.E('spine', lean, s * .14 * A, 0); a.E('head', -lean * .6, 0, 0); a.ht.y = .93 + Math.abs(c) * .06 * A;
}
const crouch = a => { a.ht.y = .47; a.E('lt', -1.75, .5, .25); a.E('rt', -1.75, -.5, -.25); a.E('ls', 2.1); a.E('rs', 2.1); a.E('lk', -.35); a.E('rk', -.35); a.E('spine', .5); a.E('head', -.35); a.E('la', -.75, 0, -.12); a.E('ra', -.75, 0, .12); a.E('lf', -.7); a.E('rf', -.7); };
const CLIPS = {
  stand(a, t) { const s = Math.sin(t * 1.4 + a.ph); a.E('spine', .03 + s * .015); a.E('la', .05, 0, .12); a.E('ra', .05, 0, -.12); a.E('lf', -.18); a.E('rf', -.18); a.E('head', 0, Math.sin(t * .5 + a.ph) * .25, 0); },
  hipsHands(a, t) { a.E('la', .35, 0, .75); a.E('lf', -1.5, 0, -.9); a.E('ra', .35, 0, -.75); a.E('rf', -1.5, 0, .9); a.E('spine', .06 + Math.sin(t * 2 + a.ph) * .02); },
  ready(a, t) { const s = Math.sin(t * 2.6 + a.ph) * .03; a.ht.y = .83 + s; a.E('lt', -.62, 0, .16); a.E('rt', -.62, 0, -.16); a.E('ls', 1.0); a.E('rs', 1.0); a.E('lk', -.36, 0, -.16); a.E('rk', -.36, 0, .16); a.E('spine', .5); a.E('head', -.35); a.E('la', -.55, 0, .12); a.E('ra', -.55, 0, -.12); a.E('lf', -.6); a.E('rf', -.6); },
  walk(a, t, dt) { running(a, dt, 1.4, .04); },
  run(a, t, dt) { running(a, dt, a.speed || 6); if (a.reach) a.ik = { p: a.reach, hands: [1, 0], w: a.reachW || 1 }; },
  catchUp(a, t) { const p = a.reach; if (p && p.y > 1.15) { a.ht.y = .93; a.E('spine', -.12); a.E('head', -.45); } else { a.ht.y = .66; a.E('lt', -.95); a.E('rt', -.95); a.E('ls', 1.5); a.E('rs', 1.5); a.E('lk', -.5); a.E('rk', -.5); a.E('spine', .55); } if (p) a.ik = { p, hands: [1, 0], w: 1 }; },
  dive(a, t) { const k = sm(t / .22); a.ht.set(0, lerp(.95, .26, k), lerp(0, .5, k)); a.E('hips', 1.35 * k); a.E('la', -2.9 * k, 0, .1); a.E('ra', -2.9 * k, 0, -.1); a.E('lt', .25 * k, 0, .15); a.E('rt', -.2 * k, 0, -.1); a.E('rs', .5 * k); a.E('head', -.7 * k); },
  pickup(a, t) { a.ht.y = .6; a.E('spine', 1.15); a.E('lt', -1.15); a.E('rt', -.75); a.E('ls', 1.6); a.E('rs', 1.5); a.E('lk', -.45); a.E('rk', -.6); a.E('la', -.9); a.E('ra', -.9); a.E('head', -.4); },
  throw(a, t) { keys(a, t, [[0, { ra: [.8, 0, -.5], rf: [-.6, 0, 0], la: [-1, 0, .3], spine: [.05, -.6, 0], hip: [0, .92, 0] }], [.22, { ra: [2.5, 0, -.5], rf: [-1.3, 0, 0], la: [-1.7, 0, .2], spine: [-.12, -.7, 0], lt: [-.5, 0, .1], rt: [.2, 0, 0], hip: [0, .9, 0] }], [.34, { ra: [4.1, 0, -.2], rf: [-.2, 0, 0], la: [.2, 0, .3], spine: [.35, .5, 0], lt: [-.55, 0, 0], rt: [.5, 0, 0], rs: [.4, 0, 0], hip: [0, .87, .1] }], [.6, { ra: [5.8, 0, -.1], rf: [-.3, 0, 0], la: [.6, 0, .3], spine: [.6, .6, 0], lt: [-.4, 0, 0], rt: [.2, 0, 0], hip: [0, .88, .1] }]]); },
  celebrate(a, t) { const s = Math.abs(Math.sin(t * 6)); a.ht.y = .93 + s * .22; a.E('la', -2.7, 0, .45); a.E('ra', -2.7 + Math.sin(t * 9) * .3, 0, -.45); a.E('lf', -.25); a.E('rf', -.25); a.E('ls', .35 * s); a.E('rs', .6 * s); a.E('spine', -.08); a.E('head', -.15); },
  sad(a, t) { a.E('spine', .28); a.E('head', .5); a.E('la', .1, 0, .08); a.E('ra', .1, 0, -.08); },
  crouch(a) { crouch(a); },
  keep(a, t) { const p = a.reach; const low = !p || p.y < .9; if (low) { a.ht.y = .68; a.E('lt', -1.0, 0, .2); a.E('rt', -1.0, 0, -.2); a.E('ls', 1.55); a.E('rs', 1.55); a.E('lk', -.5); a.E('rk', -.5); a.E('spine', .5); } else { a.ht.y = .92; a.E('spine', .05); } a.E('head', -.2); if (p) a.ik = { p, hands: [1, 0], w: 1 }; },
  // t counts down to release at 0
  bowl(a, t, dt) {
    const u = a.u, left = a.lefty; a.k = u > -.55 ? 34 : 18; if (u < -.5) { running(a, dt, a.spin ? 3.2 : 6.6, a.spin ? .1 : .2); return; }
    const q = a.spin ? .6 : 1, K = [[-.5, { ra: [-.7, 0, -.1], rf: [-1.4, 0, 0], la: [-.8, 0, .1], lf: [-1.2, 0, 0], lt: [-.7, 0, 0], ls: [.7, 0, 0], rt: [.5, 0, 0], rs: [.8, 0, 0], spine: [.1, 0, 0], hip: [0, 1.0, 0] }],
      [-.3, { ra: [-.5, 0, -.15], rf: [-1.6, 0, 0], la: [-2.6, 0, .15], lf: [-.2, 0, 0], lt: [-1.15 * q, 0, 0], ls: [1.2, 0, 0], rt: [.15, 0, 0], rs: [.4, 0, 0], spine: [-.15, -.65, .05], head: [0, .55, 0], hip: [0, .97 + .2 * q, 0] }],
      [-.15, { ra: [.9, 0, -.2], rf: [-.1, 0, 0], la: [-2.5, 0, .1], lt: [-.95, 0, .05], ls: [.2, 0, 0], rt: [.28, 0, 0], rs: [.5, 0, 0], spine: [-.22, -.6, .1], head: [.1, .5, 0], hip: [0, .9, 0] }],
      [0, { ra: [3.3, 0, -.08], la: [.2, 0, .25], lf: [-1.3, 0, 0], lt: [-.5, 0, 0], ls: [.05, 0, 0], rt: [.55, 0, 0], rs: [.5, 0, 0], spine: [.2, .05, .2], hip: [0, .9, .05] }],
      [.22, { ra: [5.5, 0, .35], rf: [-.2, 0, 0], la: [.9, 0, .3], lf: [-.8, 0, 0], lt: [-.3, 0, 0], ls: [.5, 0, 0], rt: [-.5, 0, 0], rs: [1.2, 0, 0], spine: [.8, .5, 0], head: [-.5, -.2, 0], hip: [0, .84, .05] }],
      [.5, { ra: [6.1, 0, -.1], rf: [-.8, 0, 0], la: [.3, 0, .2], lf: [-.8, 0, 0], lt: [-.2, 0, 0], ls: [.4, 0, 0], rt: [-.2, 0, 0], rs: [.4, 0, 0], spine: [.35, 0, 0], hip: [0, .92, 0] }]];
    keys(a, Math.min(u, .5), K);
  },
  umpire(a, t) { CLIPS.stand(a, t); a.E('spine', .12); a.E('la', .25, 0, -.12); a.E('ra', .25, 0, .12); a.E('lf', -.4, 0, .4); a.E('rf', -.4, 0, -.4); },
  sigOut(a, t) { CLIPS.stand(a, t); const k = sm(t / .4); a.E('ra', -2.95 * k, 0, -.08); },
  sigSix(a, t) { CLIPS.stand(a, t); a.E('la', -3 * sm(t / .4), 0, .12); a.E('ra', -3 * sm(t / .4), 0, -.12); },
  sigFour(a, t) { CLIPS.stand(a, t); a.E('ra', -1.3, 0, Math.sin(t * 7) * .9 - .2); },
  sigWide(a, t) { CLIPS.stand(a, t); const k = sm(t / .35); a.E('la', 0, 0, 1.55 * k); a.E('ra', 0, 0, -1.55 * k); },
  batRun(a, t, dt) { a.k = 18; running(a, dt, 6.4, .2); a.E('ra', -.5, 0, -.15); a.E('rf', -.6); a.batTilt = .5; },
  batIdle(a, t) { a.k = 12; CLIPS.stand(a, t); a.E('ra', -.05, 0, -.22); a.E('rf', -.1); a.batTilt = .15; },
  // comic falls: tripped forward, or knocked flat on the back
  fallF(a, t) { a.k = 20; const k = sm(t / .55), up = sm((t - 2.5) / .7); const q = k * (1 - up); a.ht.set(0, lerp(.95, .24, q), .55 * q); a.E('hips', 1.5 * q, 0, 0); a.E('la', -2.6 * q, 0, .5 * q); a.E('ra', -2.5 * q, 0, -.5 * q); a.E('lf', -.3); a.E('rf', -.3); a.E('head', -.8 * q); const kick = Math.max(0, Math.sin(t * 9)) * (t < 1.4 ? 1 : 0) * q; a.E('ls', .5 * q + kick * .9); a.E('rs', .5 * q + (q - kick) * .6); a.batTilt = .3; },
  fallB(a, t) { a.k = 20; const k = sm(t / .6), up = sm((t - 2.6) / .7), q = k * (1 - up), fly = Math.sin(Math.min(1, t / .9) * PI); a.ht.set(0, lerp(.95, .2, q) + fly * .18 * (1 - up), -.6 * q); a.E('hips', -1.5 * q, 0, 0); a.E('lt', -1.5 * fly, 0, .25 * q); a.E('rt', -1.1 * fly, 0, -.3 * q); a.E('ls', .9 * fly); a.E('rs', .6 * fly); a.E('la', -.3, 0, 1.4 * q); a.E('ra', -.3, 0, -1.4 * q); a.E('head', .35 * q, Math.sin(t * 7) * .3 * q, 0); a.batTilt = .2; },
  sweep(a, t) { a.k = 24; const k = sm(t / .5), up = sm((t - 2.6) / .7), q = k * (1 - up), fly = Math.sin(Math.min(1, t / .7) * PI); a.ht.set(.2 * q, lerp(.95, .2, q) + fly * .3 * (1 - up), 0); a.E('hips', 0, 0, 1.5 * q); a.E('lt', -.7 * fly, 0, .7 * q); a.E('rt', .4 * fly, 0, .5 * q); a.E('ls', .6 * q); a.E('la', -1.4 * q, 0, .6); a.E('ra', -1.6 * q, 0, -1.2 * q); a.E('head', 0, 0, -.5 * q); a.batTilt = .4; },
  headHands(a, t) { a.k = 14; a.E('spine', -.06 + Math.sin(t * 1.6) * .02); a.E('la', -2.0, 0, .95); a.E('ra', -2.0, 0, -.95); a.E('lf', -2.25, 0, -.4); a.E('rf', -2.25, 0, .4); a.E('head', .25, Math.sin(t * 1.5) * .3, 0); },
  walkSad(a, t, dt) { a.k = 14; running(a, dt, 1.25, .12); a.E('head', .55, Math.sin(t * 1.4) * .15, 0); a.E('ra', .15, 0, -.15); a.E('rf', -.15); a.batTilt = .25; },
  walkProud(a, t, dt) { a.k = 14; running(a, dt, 1.5, 0); a.E('ra', -.1 + Math.sin(a.ph) * .25, 0, -.2); a.E('rf', -.5); a.batTilt = .9 + Math.sin(t * 3) * .5; a.E('head', -.05, Math.sin(t) * .25, 0); },
  wings(a, t, dt) { running(a, dt, a.speed || 5.5, .1); a.E('la', -.1, 0, 1.5); a.E('ra', -.1, 0, -1.5); a.E('lf', -.15); a.E('rf', -.15); a.E('spine', -.05, 0, Math.sin(t * 2.5) * .2); },
  huddle(a, t) { const s = Math.abs(Math.sin(t * 5 + a.ph * .2)); a.ht.y = .9 + s * .1; a.E('spine', .55); a.E('la', -1.1, 0, 1.1); a.E('ra', -1.1, 0, -1.1); a.E('lf', -.3); a.E('rf', -.3); a.E('ls', .4 * s); a.E('rs', .4 * s); a.E('lt', -.2 * s); a.E('rt', -.2 * s); },
  lift(a, t) { const k = sm((t - .5) / .6); a.ht.y = .95 + Math.abs(Math.sin(t * 5)) * .06 * k; a.E('la', -1.0 - 1.95 * k, 0, -.06); a.E('ra', -1.0 - 1.95 * k, 0, .06); a.E('lf', -.5 * (1 - k)); a.E('rf', -.5 * (1 - k)); a.E('head', -.35 * k); a.E('spine', -.06 * k); },
  flip(a, t) { CLIPS.stand(a, t); const k = sm(t / .25) - sm((t - .5) / .3); a.E('ra', -.5 - 1.1 * k, 0, -.05); a.E('rf', -1.0 + .6 * k); a.E('head', -.35 * sm(t / .4)); },
  // short beats between balls
  // strategic timeout moves
  dance(a, t) { const b = Math.sin(t * 8), s = Math.sin(t * 4); a.k = 12; a.ht.set(s * .06, .9 + Math.abs(b) * .05, 0); a.E('spine', .05, s * .35, s * .12); a.E('la', -2.4 + b * .5, 0, .5); a.E('ra', -1.2 - b * .6, 0, -.6); a.E('lf', -.6); a.E('rf', -1.2); a.E('lt', -.25 - b * .15, 0, .1); a.E('rt', -.25 + b * .15, 0, -.1); a.E('ls', .5 + b * .2); a.E('rs', .5 - b * .2); a.E('head', .1, -s * .3, s * .1); },
  lie(a, t) { a.ht.set(0, .95, 0); a.E('la', .15, 0, .35); a.E('ra', .15, 0, -.35); a.E('lf', -.2); a.E('rf', -.2); a.E('lt', 0, 0, .06); a.E('rt', 0, 0, -.06); a.E('head', -.1, Math.sin(t * 3) * .2, 0); },
  sitGround(a, t) { a.ht.set(0, .2, -.1); a.E('lt', -1.5, 0, .1); a.E('rt', -1.45, 0, -.1); a.E('ls', .1); a.E('rs', .25); a.E('la', .7, 0, .35); a.E('ra', .7, 0, -.35); a.E('lf', -.15); a.E('rf', -.15); a.E('spine', -.18); a.E('head', .1, Math.sin(t) * .15, 0); },
  jacks(a, t) { const k = (Math.sin(t * 7) + 1) / 2; a.k = 16; a.ht.set(0, .95 + k * .06, 0); a.E('la', 0, 0, .15 + 2.7 * k); a.E('ra', 0, 0, -.15 - 2.7 * k); a.E('lf', -.1); a.E('rf', -.1); a.E('lt', 0, 0, .04 + .32 * k); a.E('rt', 0, 0, -.04 - .32 * k); a.E('head', -.05); },
  flex(a, t) { CLIPS.stand(a, t); const p = Math.sin(t * 5) * .12; a.E('la', -1.45, 0, 1.3 + p); a.E('lf', -2.2); a.E('ra', -1.45, 0, -1.3 - p); a.E('rf', -2.2); a.E('spine', -.1); a.E('head', -.12, Math.sin(t * 2) * .2, .1); },
  laugh(a, t) { CLIPS.stand(a, t); const w = Math.sin(t * 13) * .07; a.E('spine', .45 + w); a.E('la', -.55, 0, .2); a.E('ra', -.55, 0, -.2); a.E('lf', -.4); a.E('rf', -.4); a.E('head', .15 + w * 2); a.E('lt', -.2); a.E('rt', -.2); a.E('ls', .3); a.E('rs', .3); },
  juggle(a, t) { CLIPS.stand(a, t); const w = Math.sin(t * 6); a.E('la', -1.3 + w * .35, 0, .2); a.E('ra', -1.3 - w * .35, 0, -.2); a.E('lf', -.7); a.E('rf', -.7); a.E('head', -.15 + w * .1); },
  rps(a, t) { CLIPS.stand(a, t); const k = t < 1.6 ? Math.abs(Math.sin(t * PI * 1.9)) : 0; a.E('ra', -1.15 - k * .6, 0, -.2); a.E('rf', t < 1.6 ? -1.4 + k * .6 : -.2); a.E('la', .1, 0, .5); a.E('lf', -1.2); a.E('head', .2); },
  selfie(a, t) { CLIPS.stand(a, t); a.E('ra', -2.55, 0, -.45); a.E('rf', -.75); a.E('la', -.3, 0, 1.1); a.E('lf', -1.6); a.E('head', -.2, -.15, .15 * Math.sin(t * 2)); },
  sign(a, t) { CLIPS.stand(a, t); a.E('head', .45); a.E('spine', .15); a.E('la', -.95, 0, .15); a.E('lf', -1.3); a.E('ra', -.9, 0, -.05); a.E('rf', -1.25 + Math.sin(t * 9) * .1); },
  drill(a, t) { (t % 2.4 < 1.2 ? CLIPS.batIdle : CLIPS.admire)(a, t); },
  lace(a, t) { a.k = 10; a.ht.set(0, .5, 0); a.E('lt', -1.4, 0, .1); a.E('ls', 1.45); a.E('rt', .35, 0, -.1); a.E('rs', 1.6); a.E('spine', .75); a.E('la', -1.25, 0, .1); a.E('ra', -1.25, 0, -.1); a.E('lf', -.35 + Math.sin(t * 8) * .1); a.E('rf', -.35 - Math.sin(t * 8) * .1); a.E('head', .45); },
  eat(a, t) { CLIPS.stand(a, t); a.E('ra', -1.55, 0, -.3); a.E('rf', -2.05 + Math.max(0, Math.sin(t * 4)) * .25); a.E('head', .05); a.E('la', .05, 0, .2); },
  flap(a, t, dt) { CLIPS.run(a, t, dt); const w = Math.sin(t * 10) * .5; a.E('la', 0, 0, 1.4 + w); a.E('ra', 0, 0, -1.4 - w); a.E('lf', -.2); a.E('rf', -.2); },
  wave(a, t) { CLIPS.stand(a, t); a.E('ra', -2.9, 0, -.3 + Math.sin(t * 8) * .35); a.E('rf', -.35); },
  cheer(a, t) { const k = Math.sin(t * 6); a.k = 14; a.ht.set(0, .95 + Math.abs(Math.sin(t * 6)) * .08, 0); a.E('la', -2.6 + k * .6, 0, .6 + k * .3); a.E('ra', -2.6 - k * .6, 0, -.6 + k * .3); a.E('lf', -.2); a.E('rf', -.2); a.E('lt', -.15 * Math.max(0, k), 0, .08); a.E('rt', -.15 * Math.max(0, -k), 0, -.08); a.E('head', -.1, k * .15, 0); },
  spray(a, t) { a.k = 10; a.ht.set(0, .6, 0); a.E('lt', -1.25, 0, .15); a.E('rt', -1.25, 0, -.15); a.E('ls', 1.7); a.E('rs', 1.7); a.E('spine', .5); a.E('ra', -1.05, 0, -.15); a.E('rf', -.2); a.E('la', -.8, 0, .2); a.E('lf', -.9); a.E('head', .5); },
  explain(a, t) { CLIPS.stand(a, t); a.E('la', -.9 + Math.sin(t * 3) * .25, 0, .35); a.E('lf', -1.2); a.E('ra', -1.0 + Math.sin(t * 3.7 + 1) * .3, 0, -.35); a.E('rf', -1.1); a.E('head', Math.sin(t * 2.6) * .08, Math.sin(t * 1.1) * .15, 0); },
  palm(a, t) { CLIPS.stand(a, t); a.E('la', -1.3, 0, .25); a.E('lf', -1.2); a.E('ra', -1.0, 0, -.45 + Math.sin(t * 4) * .1); a.E('rf', -1.6); a.E('head', .35); a.E('spine', .12); },
  push(a, t, dt) { CLIPS.walk(a, t, dt); a.E('la', -1.15, 0, .1); a.E('ra', -1.15, 0, -.1); a.E('lf', -.1); a.E('rf', -.1); a.E('spine', .35); },
  brush(a, t, dt) { CLIPS.walk(a, t, dt); const w = Math.sin(t * 5) * .4; a.E('la', -.8 + w, 0, .2); a.E('ra', -.6 + w, 0, -.2); a.E('lf', -.3); a.E('rf', -.3); a.E('spine', .45); a.E('head', .3); },
  inspect(a, t) { CLIPS.crouch(a, t); a.E('ra', -.55, 0, -.1); a.E('rf', -.2 + Math.sin(t * 3) * .1); a.E('head', .6); },
  sit(a, t) { a.ht.set(0, .56, -.05); a.E('lt', -1.5, 0, .1); a.E('rt', -1.5, 0, -.1); a.E('ls', 1.5); a.E('rs', 1.5); a.E('la', -.75, 0, .12); a.E('ra', -.75, 0, -.12); a.E('lf', -.8); a.E('rf', -.8); a.E('spine', .08); a.E('head', .05, (a.look || 0) * .45, 0); },
  talk(a, t) { CLIPS.sit(a, t); const w = Math.sin(t * 5.5 + a.ph); a.E('ra', -1.05 + w * .22, .25, -.3 + Math.sin(t * 3.1) * .15); a.E('rf', -1.35 + Math.sin(t * 7) * .25); a.E('head', .02 + Math.sin(t * 4.2) * .05, (a.look || 0) * .45 + Math.sin(t * 1.6) * .12, Math.sin(t * 2.3) * .05); a.E('spine', .05, Math.sin(t * 1.3) * .08, 0); },
  drink(a, t) { CLIPS.stand(a, t); const k = sm(t / .5); a.E('ra', -1.7 * k, 0, -.35 * k); a.E('rf', -1.95 * k); a.E('head', -.42 * k * (.8 + Math.sin(t * 2.4) * .2)); a.E('la', .05, 0, .55); a.E('lf', -1.1); },
  watch(a, t) { CLIPS.stand(a, t); const k = sm(t / .4); a.E('la', -.55 * k, 0, -.25 * k); a.E('lf', -1.65 * k); a.E('head', .55 * k, .25 * k, 0); },
  shake(a, t) { CLIPS.stand(a, t); a.E('head', .05, Math.sin(t * 9) * .35 * Math.max(0, 1 - t / 1.6), 0); a.E('la', .1, 0, .1); a.E('ra', .1, 0, -.1); },
  appeal(a, t) { a.k = 14; const k = sm(t / .25); a.ht.set(0, .93, 0); a.E('ra', -2.9 * k, 0, -.25); a.E('rf', -.1); a.E('la', -2.2 * k, 0, .55); a.E('lf', -.4); a.E('spine', -.25 * k); a.E('head', -.35 * k); a.E('lt', -.25, 0, .15); a.E('rt', .15); a.E('ls', .3); },
  hamstring(a, t) { const k = sm(t / .5); a.ht.set(0, .95 - .12 * k, 0); a.E('lt', -.55 * k, 0, .05); a.E('ls', 0); a.E('rt', .25 * k); a.E('rs', .5 * k); a.E('spine', .85 * k + Math.sin(t * 2.4) * .06); a.E('la', -.95 * k, 0, .08); a.E('ra', -.95 * k, 0, -.08); a.E('head', .2 * k); },
  circles(a, t) { CLIPS.stand(a, t); a.E('ra', -t * 7, 0, -.15); a.E('la', -t * 7 + PI, 0, .15); a.E('head', .05); },
  gauge(a, t) { CLIPS.stand(a, t); a.E('la', -1.6, 0, -.2); a.E('lf', -1.25); a.E('ra', -1.6, 0, .2); a.E('rf', -1.25); a.E('head', -.05); },
  rub(a, t, dt) { running(a, dt, 1.3, .1); const w = Math.sin(t * 9); a.E('ra', -.15 + w * .18, 0, -.08); a.E('rf', -1.45 + w * .2); a.E('head', .35); },
  glare(a, t) { CLIPS.hipsHands(a, t); a.E('spine', -.05); a.E('head', .05, Math.sin(t * .8) * .06, .12); },
  tap(a, t) { CLIPS.batIdle(a, t); a.E('spine', .3); a.E('head', .55); a.E('ra', -.35, 0, -.15); a.E('rf', -.4); a.batTilt = .5 + Math.abs(Math.sin(t * 6.5)) * .45; },
  pat(a, t) { CLIPS.pickup(a, t); a.E('ra', -1.2 + Math.abs(Math.sin(t * 6)) * .35, 0, -.1); a.E('rf', -.2); a.batTilt = 1.2; },
  point(a, t) { CLIPS.stand(a, t); const k = sm(t / .35); a.E('ra', -1.5 * k, 0, -.25 * k + Math.sin(t * 3) * .05 * k); a.E('rf', -.05); a.E('la', .1, 0, .25); a.E('head', 0, -.25 * k, 0); },
  clap(a, t) { CLIPS.stand(a, t); const w = Math.abs(Math.sin(t * 7 + a.ph)); a.E('la', -1.15, -.3, -.15 + w * .35); a.E('ra', -1.15, .3, .15 - w * .35); a.E('lf', -.9); a.E('rf', -.9); a.ht.y = .93 + w * .03; },
  admire(a, t) { a.k = 10; CLIPS.batCheer(a, t); a.E('ra', -2.3, 0, -.25); a.E('head', -.45, -.2, 0); a.E('spine', -.12, -.2, 0); a.ht.y = .94; },
  kneel(a, t) { const k = sm(t / .25); a.ht.set(0, lerp(.95, .52, k), 0); a.E('lt', -.05 * k, 0, .12); a.E('rt', -.05 * k, 0, -.12); a.E('ls', 1.55 * k); a.E('rs', 1.55 * k); a.E('la', -2.1 * k, 0, .95); a.E('ra', -2.1 * k, 0, -.95); a.E('lf', -.25); a.E('rf', -.25); a.E('spine', -.3 * k); a.E('head', -.55 * k); },
  skyStare(a, t) { a.k = 12; const k = sm(t / .5); a.E('la', -2.65 * k, 0, .55); a.E('ra', -2.65 * k, 0, -.55); a.E('lf', -2.1 * k, 0, -.3); a.E('rf', -2.1 * k, 0, .3); a.E('head', -.7 * k, Math.sin(t * 1.2) * .12, 0); a.E('spine', -.12 * k); },
  throwUp(a, t) { keys(a, t, [[0, { ra: [.2, 0, -.2], rf: [-1.2, 0, 0], spine: [.25, 0, 0], hip: [0, .86, 0], lt: [-.35, 0, 0], rt: [-.35, 0, 0], ls: [.6, 0, 0], rs: [.6, 0, 0] }], [.28, { ra: [-3.0, 0, -.15], rf: [-.1, 0, 0], la: [-.6, 0, .3], spine: [-.2, 0, 0], head: [-.5, 0, 0], hip: [0, .97, 0] }], [1.6, { ra: [-2.7, 0, -.4], la: [-2.5, 0, .4], spine: [-.2, 0, 0], head: [-.75, 0, 0], hip: [0, .95, 0] }]]); },
  sigNb(a, t) { CLIPS.stand(a, t); const k = sm(t / .35); a.E('ra', 0, 0, -1.55 * k); },
  bump(a, t) { a.k = 14; CLIPS.batIdle(a, t); const k = sm(t / .4) - sm((t - 1.1) / .4); a.E('la', -.1 - 1.4 * k, 0, .1 - .3 * k); a.E('lf', -.2 - .2 * k); a.E('head', 0, 0, Math.sin(t * 8) * .08 * k); },
  batCheer(a, t) { a.k = 12; a.E('ra', -2.7, 0, -.35); a.E('la', .1, 0, .3); a.E('lf', -.3); a.batTilt = PI - .2; a.ht.y = .95; a.E('spine', -.05); },
  // stance and lift
  face(a, t) { a.mixk = 0; const tap = Math.max(0, Math.sin(t * 3.4)) * .05, p = mixPose(PO.stance, PO.stance, 0); p.g[1] += tap; p.hip[1] += Math.sin(t * 1.7) * .006; const want = a.lift ? 1 : 0; a.lk = (a.lk || 0) + (want - (a.lk || 0)) * .16; a.cur = mixPose(p, PO.lift, sm(a.lk)); a.pose = a.cur; },
  // swing: a.sw = {P, T (seconds to contact), from}
  swing(a, t) { const s = a.sw, P = s.P; let p; if (t < s.T * .45 && s.T > .1) { p = mixPose(s.from, PO.lift, sm(t / (s.T * .45))); p.lf = mixA(s.from.lf, P.c.lf, sm(t / s.T)); p.hip = mixA(s.from.hip, P.c.hip, sm(t / s.T)); } else if (t < s.T) { const b = s.T > .1 ? mixPose(PO.lift, PO.lift, 0) : s.from, k = s.T > .1 ? (t - s.T * .45) / (s.T * .55) : t / s.T; p = mixPose(b, P.c, k * k * (2 - k)); if (s.T > .1) { p.lf = mixA(s.from.lf, P.c.lf, sm(t / s.T)); p.hip = mixA(s.from.hip, P.c.hip, sm(t / s.T)); } } else if (t < s.T + .17) p = mixPose(P.c, P.f, sm((t - s.T) / .17) * .5 + (t - s.T) / .17 * .5); else { p = mixPose(P.f, P.f2, sm((t - s.T - .17) / .22)); if (s.heli && t < s.T + 1.1) { const h = (t - s.T - .17) * 15; p.g = mixA(p.g, [.12, 1.72, .2], sm((t - s.T - .17) / .15)); p.toe = [Math.cos(h), .25, Math.sin(h)]; p.face = [0, 1, 0]; p.hd = [-.3, .5, 0]; } } a.cur = p; a.pose = p; }
};
// plain low-poly props, built from the same boxes and tubes
function prop(draw) { const B = Builder(); draw({ tube: (r, s, c, o) => B.tube('hips', r, s, c, o), box: (...a) => B.box('hips', ...a) }); return new T.Mesh(B.done(), lamStatic); }
return { Actor, shotPose, PO, IX, CLIPS, prop, setShadows };
})();
