/* KS-2027: a 48-lead QFP rendered with three.js (r128).
   Exposes window.Chip: init, setTheme, hover, select, pinScreen, on. */
(() => {
'use strict';
const T = window.THREE;
const Chip = window.Chip = {};
if (!T) { Chip.ok = false; return; }

const HALF = 2, H0 = .07, DEPTH = .36, BEV = .03, TOP = H0 + DEPTH + 2 * BEV;
const NL = 12, PITCH = .3, LW = .13, REACH = .56;
// nav pins: [side, lead index]; side 2 = left (pins 1-3), side 0 = right (pins 4-6), ordered back-to-front
const NAV = [[2, 10], [2, 6], [2, 1], [0, 1], [0, 5], [0, 10]];

const THEMES = {
  ceramic: { body: 0xefebe3, bodyR: .42, bodyEnv: .8, lead: 0xd8b04a, leadR: .26, lid: true, ink: 'rgba(52,38,12,.82)', hi: 0x1c3d8c, shadow: .16, exposure: 1.05 },
  epoxy: { body: 0x050506, bodyR: .82, bodyEnv: .06, lead: 0xc9ccd2, leadR: .24, lid: false, ink: 'rgba(225,223,216,.62)', hi: 0xd1b06c, shadow: .55, exposure: 1.0 },
  blueprint: { wire: true, fill: 0x0f2d55, line: 0xeaf2ff, ink: 'rgba(236,243,255,.95)', hi: 0x8fd0ff }
};

let renderer, scene, camera, root, float, pmrem, env, ground, keyL, hemi;
let bodyMesh, lidMesh, markMesh, markTex, markCanvas;
const solids = [], wires = [], navLeads = [], hits = [], fns = { hover: [], click: [], frame: [], fit: [] };
let theme = 'ceramic', hoverI = -1, aimI = -1, selI = -1, mobile = false;
const glow = new Float32Array(6);
let yaw = 0, pitch = 0, vyaw = 0, dragPitch = 0, mx = 0, my = 0, spin = -.32, spd = 0, flick = 0;
const TAU = Math.PI * 2, CRUISE = .3;

function roundRect(h, r) {
  const s = new T.Shape();
  s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}
function leadGeo() {
  const t = .045, ym = H0 + DEPTH * .5, x0 = HALF - .12, a = HALF + .12, b = HALF + .27, c = HALF + REACH;
  const s = new T.Shape();
  s.moveTo(x0, ym + t / 2); s.lineTo(a, ym + t / 2);
  s.quadraticCurveTo(a + .06, ym + t / 2, a + .08, ym - .04);
  s.lineTo(b - .02, t + .03); s.quadraticCurveTo(b, t, b + .06, t);
  s.lineTo(c, t); s.lineTo(c, 0); s.lineTo(b + .04, 0);
  s.quadraticCurveTo(b - t * .9, 0, b - t * .9 - .02, t + .03);
  s.lineTo(a + .03, ym - .06); s.quadraticCurveTo(a, ym - t / 2, a - .04, ym - t / 2);
  s.lineTo(x0, ym - t / 2);
  const g = new T.ExtrudeGeometry(s, { depth: LW, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -LW / 2);
  return g;
}
function addPart(mesh, parent, edgeAngle = 25) {
  parent.add(mesh); solids.push(mesh);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const w = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, edgeAngle), new T.LineBasicMaterial({ color: new T.Color(THEMES.blueprint.line).convertSRGBToLinear(), toneMapped: false, transparent: true, opacity: .9 }));
  w.position.copy(mesh.position); w.rotation.copy(mesh.rotation); w.scale.copy(mesh.scale);
  w.visible = false; parent.add(w); wires.push(w);
  mesh.userData.wire = w;
  return mesh;
}

function drawMark() {
  const th = THEMES[theme], c = markCanvas, x = c.getContext('2d'), S = c.width;
  x.clearRect(0, 0, S, S);
  x.fillStyle = th.ink; x.strokeStyle = th.ink;
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const fit = (txt, font, max, size) => { let s = size; do { x.font = font.replace('#', s); s -= 2; } while (x.measureText(txt).width > max && s > 10); };
  const name = (window.SITE && SITE.name || 'Krish Singh').toUpperCase();
  try { x.letterSpacing = '10px'; } catch (e) {}
  fit(name, '700 #px "CMU Serif", Georgia, serif', S * .8, 132);
  x.fillText(name, S / 2, S * .47);
  try { x.letterSpacing = '4px'; } catch (e) {}
  x.font = '400 58px "CMU Typewriter Text", monospace';
  x.fillText((window.SITE && SITE.part) || 'KS-2027', S / 2, S * .6);
  try { x.letterSpacing = '6px'; } catch (e) {}
  x.font = 'italic 400 46px "CMU Serif", Georgia, serif';
  x.fillText('ECE · UT Austin', S / 2, S * .69);
  try { x.letterSpacing = '3px'; } catch (e) {}
  x.font = '400 36px "CMU Typewriter Text", monospace';
  x.fillText('2650 · REV A', S / 2, S * .77);
  // pin-1 marker
  x.beginPath(); x.arc(S * .12, S * .12, S * .035, 0, 6.283);
  if (th.wire) { x.lineWidth = 4; x.stroke(); } else { x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; }
  // hairline frame
  x.lineWidth = 3; x.globalAlpha = th.wire ? .9 : .35;
  x.strokeRect(S * .2, S * .3, S * .6, 0.5); x.strokeRect(S * .2, S * .82, S * .6, 0.5);
  x.globalAlpha = 1;
  markTex.needsUpdate = true;
}

function makeEnv() {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color: 0x2a2a2a, side: T.BackSide })));
  const panel = (w, h, p, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  panel(12, 4, [0, 12, 2], 7); panel(4, 9, [-12, 4, 3], 3.2); panel(5, 8, [12, 3, -4], 2.4); panel(14, 2.5, [0, 2, 13], 1.6); panel(6, 3, [4, 6, -12], 2);
  return pmrem.fromScene(s, .035).texture;
}

function build() {
  root = new T.Group(); float = new T.Group(); float.add(root); scene.add(float);
  const bg = new T.ExtrudeGeometry(roundRect(HALF - BEV, .1), { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 3, curveSegments: 8 });
  bg.rotateX(-Math.PI / 2); bg.translate(0, H0 + BEV, 0);
  bodyMesh = addPart(new T.Mesh(bg, new T.MeshStandardMaterial()), root, 30);

  const lg = new T.BoxGeometry(2.8, .025, 2.8);
  lidMesh = addPart(new T.Mesh(lg, new T.MeshStandardMaterial({ metalness: 1, roughness: .16, color: 0xe8c66e })), root);
  lidMesh.position.y = TOP + .0125; lidMesh.userData.wire.position.y = lidMesh.position.y;

  markCanvas = document.createElement('canvas'); markCanvas.width = markCanvas.height = 1024;
  markTex = new T.CanvasTexture(markCanvas); markTex.encoding = T.sRGBEncoding; markTex.anisotropy = 8;
  markMesh = new T.Mesh(new T.PlaneGeometry(3.3, 3.3), new T.MeshStandardMaterial({ map: markTex, transparent: true, roughness: .5, metalness: 0, depthWrite: false }));
  markMesh.rotation.x = -Math.PI / 2; markMesh.position.y = TOP + .002; markMesh.renderOrder = 2;
  root.add(markMesh);

  const lgeo = leadGeo();
  const leadMat = new T.MeshStandardMaterial({ metalness: 1, roughness: .25 });
  for (let side = 0; side < 4; side++) {
    const g = new T.Group(); g.rotation.y = side * Math.PI / 2; root.add(g);
    for (let i = 0; i < NL; i++) {
      const off = -((NL - 1) / 2) * PITCH + i * PITCH;
      const nav = NAV.findIndex(([s, k]) => s === side && k === i);
      const m = new T.Mesh(lgeo, nav >= 0 ? new T.MeshStandardMaterial({ metalness: 1, roughness: .25 }) : leadMat);
      m.position.z = off;
      addPart(m, g, 30);
      m.userData.wire.position.z = off;
      if (nav >= 0) {
        navLeads[nav] = m;
        const hb = new T.Mesh(new T.BoxGeometry(REACH + .5, .5, PITCH * 1.4), new T.MeshBasicMaterial({ visible: false }));
        hb.position.set(HALF + REACH / 2 + .1, .2, off); hb.userData.nav = nav; g.add(hb); hits.push(hb);
        m.userData.tip = new T.Vector3(HALF + REACH, .02, off);
        m.userData.group = g;
      }
    }
  }
  Chip.leadMat = leadMat;

  ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.001; ground.receiveShadow = true;
  root.add(ground);
}

function applyTheme() {
  const th = THEMES[theme];
  for (const w of wires) w.visible = !!th.wire;
  if (th.wire) {
    const fc = new T.Color(th.fill).convertSRGBToLinear();
    const fill = new T.MeshBasicMaterial({ color: fc, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    bodyMesh.material = fill; lidMesh.visible = false; lidMesh.userData.wire.visible = false;
    for (const s of solids) if (s !== bodyMesh && s !== lidMesh) s.material = fill;
    navLeads.forEach(m => { m.material = fill; });
    markMesh.material = new T.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false, toneMapped: false });
    markMesh.position.y = TOP + .002; markMesh.scale.setScalar(1);
    ground.visible = false; keyL.castShadow = false;
    renderer.toneMappingExposure = 1;
  } else {
    bodyMesh.material = new T.MeshStandardMaterial({ color: th.body, roughness: th.bodyR, metalness: 0, envMapIntensity: th.bodyEnv });
    Chip.leadMat.color.set(th.lead); Chip.leadMat.roughness = th.leadR; Chip.leadMat.envMapIntensity = 1.2;
    for (const s of solids) if (s !== bodyMesh && s !== lidMesh && !navLeads.includes(s)) s.material = Chip.leadMat;
    navLeads.forEach(m => { m.material = new T.MeshStandardMaterial({ color: th.lead, metalness: 1, roughness: th.leadR, emissive: th.hi, emissiveIntensity: 0, envMapIntensity: 1.2 }); });
    lidMesh.visible = th.lid; lidMesh.userData.wire.visible = false;
    markMesh.material = new T.MeshStandardMaterial({ map: markTex, transparent: true, roughness: th.lid ? .3 : .55, metalness: th.lid ? .6 : 0, depthWrite: false });
    markMesh.position.y = th.lid ? TOP + .027 : TOP + .002; markMesh.scale.setScalar(th.lid ? .84 : 1);
    ground.visible = true; ground.material.opacity = th.shadow; keyL.castShadow = true;
    renderer.toneMappingExposure = th.exposure;
  }
  drawMark();
}

function fitCamera() {
  const c = renderer.domElement, w = c.clientWidth || 1, h = c.clientHeight || 1;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  mobile = innerWidth <= 900;
  const R = HALF + REACH + .15, tf = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  const fh = mobile ? .78 : .6, fw = mobile ? .86 : .4;
  const d = Math.max(R / (fh * tf), R / (fw * tf * camera.aspect));
  const el = T.MathUtils.degToRad(mobile ? 42 : 36);
  camera.position.set(0, d * Math.sin(el), d * Math.cos(el));
  camera.lookAt(0, mobile ? .05 : .25, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();   // lookAt() leaves the view matrix one step behind; labels are placed from it
  fns.fit.forEach(f => f());
}

const ray = new T.Raycaster(), ndc = new T.Vector2();
function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(hits, false)[0];
  return h ? h.object.userData.nav : -1;
}

Chip.init = (canvas) => {
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { Chip.ok = false; return false; }
  Chip.ok = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(28, 1, .1, 100);
  pmrem = new T.PMREMGenerator(renderer);
  env = makeEnv(); scene.environment = env;
  hemi = new T.HemisphereLight(0xffffff, 0x444444, .35); scene.add(hemi);
  keyL = new T.DirectionalLight(0xffffff, 1.25); keyL.position.set(-3.5, 9, 5); keyL.castShadow = true;
  keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.radius = 6; keyL.shadow.bias = -.0004;
  Object.assign(keyL.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 });
  scene.add(keyL);
  build();
  Chip.setTheme(document.documentElement.dataset.pkg || 'ceramic', true);
  fitCamera();
  new ResizeObserver(fitCamera).observe(canvas);
  if (document.fonts) document.fonts.ready.then(drawMark);
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 40px "CMU Serif"'), document.fonts.load('40px "CMU Typewriter Text"'), document.fonts.load('italic 40px "CMU Serif"')]).then(drawMark).catch(() => {});

  // interaction
  let down = null, moved = 0;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, t: performance.now(), pitch: dragPitch }; flick = 0; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); });
  canvas.addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.hypot(dx, dy));
      const now = performance.now(), ddx = e.clientX - down.lx;
      spin += ddx * .008; flick = ddx * .008 / Math.max(.008, (now - down.t) / 1000);
      down.lx = e.clientX; down.t = now;
      dragPitch = T.MathUtils.clamp(down.pitch + dy * .004, -.35, .45);
      return;
    }
    const i = pick(e);
    canvas.classList.toggle('hot', i >= 0);
    if (i !== hoverI) fns.hover.forEach(f => f(i));
  });
  canvas.addEventListener('pointerleave', () => { if (!down && hoverI >= 0) fns.hover.forEach(f => f(-1)); });
  const up = e => {
    canvas.classList.remove('drag');
    if (down && performance.now() - down.t < 90) spd = T.MathUtils.clamp(flick, -6, 6);
    if (down && moved < 6) { const i = pick(e); if (i >= 0) fns.click.forEach(f => f(i)); }
    down = null;
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', () => { down = null; canvas.classList.remove('drag'); });
  Chip.dragging = () => !!down;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    if (!down) dragPitch *= Math.pow(.12, dt);
    vyaw *= Math.pow(.05, dt);
    if (!down) {
      if (aimI >= 0) {
        // turn the hovered pin's lead out toward its label, then hold
        let d = (faceAngle(aimI) - spin) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
        spd += (d * 3 - spd) * Math.min(1, dt * 6);
      } else {
        spd += ((hoverI >= 0 ? 0 : CRUISE) - spd) * Math.min(1, dt * .9);
      }
      spin += spd * dt;
    }
    spin += vyaw * dt;
    const tyaw = spin + (down ? 0 : mx * .08);
    const tpitch = dragPitch + (down ? 0 : my * .05);
    yaw += (tyaw - yaw) * Math.min(1, dt * 8);
    pitch += (tpitch - pitch) * Math.min(1, dt * 4);
    root.rotation.y = yaw; root.rotation.x = pitch;
    float.position.y = RM ? 0 : Math.sin(t * .9) * .035;
    const th = THEMES[theme];
    navLeads.forEach((m, i) => {
      const tg = (i === hoverI || i === selI) ? 1 : 0;
      glow[i] += (tg - glow[i]) * Math.min(1, dt * 8);
      if (th.wire) { m.userData.wire.material.color.set(glow[i] > .5 ? th.hi : th.line).convertSRGBToLinear(); }
      else if (m.material.emissive) { m.material.emissiveIntensity = glow[i] * .9; m.material.color.set(th.lead).lerp(new T.Color(th.hi), glow[i] * .6); }
    });
    renderer.render(scene, camera);
    fns.frame.forEach(f => f());
  };
  requestAnimationFrame(loop);
  return true;
};

Chip.setTheme = (name, quiet) => {
  theme = THEMES[name] ? name : 'ceramic';
  if (!renderer) return;
  applyTheme();
  if (!quiet) vyaw = 9;
};
Chip.hover = (i, aim) => { hoverI = i; aimI = aim ? i : -1; };
/* the spin angle that puts lead i's tip furthest out on its label's side (0–2 left, 3–5 right), turned a little toward the viewer */
const fv = new T.Vector3();
function faceAngle(i) {
  const m = navLeads[i];
  fv.copy(m.userData.tip); m.userData.group.localToWorld(fv); root.worldToLocal(fv);
  const left = i < 3, a = Math.atan2(fv.z, fv.x);   // world x = x cos(s) + z sin(s) is largest at s = a
  return (left ? a + Math.PI : a) + (left ? .35 : -.35);
}
Chip.select = i => { selI = i; };
Chip.on = (ev, f) => fns[ev].push(f);
const v = new T.Vector3();
Chip.pinScreen = i => {
  const m = navLeads[i]; if (!m) return null;
  v.copy(m.userData.tip); m.userData.group.localToWorld(v); v.project(camera);
  const c = renderer.domElement;
  return { x: (v.x + 1) / 2 * c.clientWidth, y: (1 - v.y) / 2 * c.clientHeight };
};
Chip.center = () => { v.set(0, TOP, 0); root.localToWorld(v); v.project(camera); const c = renderer.domElement; return { x: (v.x + 1) / 2 * c.clientWidth, y: (1 - v.y) / 2 * c.clientHeight }; };
})();
