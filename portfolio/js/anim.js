/* Animated figures. Each takes its container element and returns { stop, recolor }.
   Colours come from the page theme (CSS variables), so every figure follows Ceramic / Epoxy / Blueprint. */
(() => {
'use strict';
// These figures are the content, so they play even with reduced motion set; each has a pause button.
const RM = false;
const NS = 'http://www.w3.org/2000/svg';
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const v = parseInt(h, 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
function visible(node, cb) { const io = new IntersectionObserver(es => cb(es[0].isIntersecting)); io.observe(node); return io; }

/* ---------------------------------------------------------------- 3D wave
   A real 3D FDTD solve (the same leapfrog update as WaveSim, on a small grid),
   drawn as three orthogonal slices inside the box, the way the project's title slide shows it. */
function wave3d(box) {
  const cv = document.createElement('canvas'); box.append(cv);
  const ctx = cv.getContext('2d');
  const N = 44, N2 = N * N, NN = N2 * N, C2 = .25;
  let u0 = new Float32Array(NN), u1 = new Float32Array(NN), u2 = new Float32Array(NN);
  const idx = (i, j, k) => (k * N + j) * N + i;
  const offs = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = N; return c; });
  const imgs = offs.map(c => c.getContext('2d').createImageData(N, N));
  let A, B, INK, srcs = [], step = 0, raf, run = true, vis = true, ang = .7, drag = null;
  function recolor() { A = hex(css('--acc')); B = hex(css('--acc2')); INK = css('--ink'); }
  function pulse(i, j, k) { srcs.push({ i, j, k, t0: step }); }
  function ricker(t) { const f = 1 / 26, a = Math.pow(Math.PI * f * (t - 1 / f), 2); return (1 - 2 * a) * Math.exp(-a); }
  function sim() {
    for (const s of srcs) { const t = step - s.t0; if (t < 60) u1[idx(s.i, s.j, s.k)] += ricker(t) * 2.2; }
    srcs = srcs.filter(s => step - s.t0 < 60);
    for (let k = 1; k < N - 1; k++) for (let j = 1; j < N - 1; j++) {
      let p = idx(1, j, k);
      for (let i = 1; i < N - 1; i++, p++) {
        const c = u1[p];
        u2[p] = (2 * c - u0[p] + C2 * (u1[p - 1] + u1[p + 1] + u1[p - N] + u1[p + N] + u1[p - N2] + u1[p + N2] - 6 * c)) * .9985;
      }
    }
    const t = u0; u0 = u1; u1 = u2; u2 = t; step++;
    if (step % 420 === 0) pulse(8 + (Math.random() * (N - 16) | 0), 8 + (Math.random() * (N - 16) | 0), 8 + (Math.random() * (N - 16) | 0));
  }
  // slices: 0 = x-plane (u=z, v=y), 1 = y-plane (u=x, v=z), 2 = z-plane (u=x, v=y)
  function paint() {
    const m = N >> 1;
    for (let s = 0; s < 3; s++) {
      const d = imgs[s].data;
      for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
        const val = s === 0 ? u1[idx(m, v, u)] : s === 1 ? u1[idx(u, m, v)] : u1[idx(u, v, m)];
        let x = val * 9; x = x > 1 ? 1 : x < -1 ? -1 : x;
        const col = x > 0 ? A : B, a = Math.pow(Math.abs(x), .7), q = ((N - 1 - v) * N + u) * 4;
        d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = a * 235;
      }
      offs[s].getContext('2d').putImageData(imgs[s], 0, 0);
    }
  }
  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2), W = box.clientWidth, H = box.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    const S = Math.min(W, H) * .33 * dpr, cx = cv.width / 2, cy = cv.height / 2, ca = Math.cos(ang), sa = Math.sin(ang), cb = Math.cos(-.42), sb = Math.sin(-.42);
    const P = (x, y, z) => { const X = x * ca + z * sa, Z = -x * sa + z * ca, Y = y * cb - Z * sb; return [cx + X * S, cy - Y * S, Z]; };
    // back edges, slices, then front edges
    const E = [[-1, -1, -1, 1, -1, -1], [-1, 1, -1, 1, 1, -1], [-1, -1, 1, 1, -1, 1], [-1, 1, 1, 1, 1, 1], [-1, -1, -1, -1, 1, -1], [1, -1, -1, 1, 1, -1], [-1, -1, 1, -1, 1, 1], [1, -1, 1, 1, 1, 1], [-1, -1, -1, -1, -1, 1], [1, -1, -1, 1, -1, 1], [-1, 1, -1, -1, 1, 1], [1, 1, -1, 1, 1, 1]];
    const edges = E.map(e => { const a = P(e[0], e[1], e[2]), b = P(e[3], e[4], e[5]); return { a, b, z: (a[2] + b[2]) / 2 }; });
    const line = (e, al) => { ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(e.a[0], e.a[1]); ctx.lineTo(e.b[0], e.b[1]); ctx.stroke(); };
    ctx.strokeStyle = INK; ctx.lineWidth = dpr;
    edges.filter(e => e.z < 0).forEach(e => line(e, .18));
    // planes: origin, U axis, V axis (in cube coordinates)
    const planes = [[[0, -1, -1], [0, 0, 2], [0, 2, 0]], [[-1, 0, -1], [2, 0, 0], [0, 0, 2]], [[-1, -1, 0], [2, 0, 0], [0, 2, 0]]];
    const order = [0, 1, 2].sort((p, q) => { const n = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const f = s => Math.abs(P(...n[s])[2] - P(0, 0, 0)[2]); return f(p) - f(q); });
    ctx.imageSmoothingEnabled = true;
    for (const s of order) {
      const [o, U, V] = planes[s], p0 = P(...o), pu = P(o[0] + U[0], o[1] + U[1], o[2] + U[2]), pv = P(o[0] + V[0], o[1] + V[1], o[2] + V[2]);
      // image row 0 is the top (v = 1), so anchor at o + V and flip V
      ctx.globalAlpha = 1;
      ctx.setTransform((pu[0] - p0[0]) / N, (pu[1] - p0[1]) / N, -(pv[0] - p0[0]) / N, -(pv[1] - p0[1]) / N, pv[0], pv[1]);
      ctx.drawImage(offs[s], 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = .1; ctx.beginPath();
      const q = P(o[0] + U[0] + V[0], o[1] + U[1] + V[1], o[2] + U[2] + V[2]);
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(pu[0], pu[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(pv[0], pv[1]); ctx.closePath(); ctx.stroke();
    }
    edges.filter(e => e.z >= 0).forEach(e => line(e, .45));
    ctx.globalAlpha = 1;
  }
  recolor();
  pulse(N >> 1, N >> 1, N >> 1); pulse(N * .3 | 0, N * .62 | 0, N * .4 | 0);
  if (RM) { for (let k = 0; k < 120; k++) sim(); paint(); draw(); }
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, a: ang, moved: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; drag.moved = Math.abs(e.clientX - drag.x); ang = drag.a + (e.clientX - drag.x) * .01; if (RM) draw(); });
  cv.addEventListener('pointerup', () => { if (drag && drag.moved < 4) pulse(8 + (Math.random() * (N - 16) | 0), 8 + (Math.random() * (N - 16) | 0), 8 + (Math.random() * (N - 16) | 0)); drag = null; });
  const io = visible(box, v => { vis = v; });
  const ro = new ResizeObserver(() => draw()); ro.observe(box);
  let last = performance.now(), paused = false;
  const loop = now => {
    if (!run) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!vis || RM || paused) return;
    sim(); sim(); if (!drag) ang += dt * .18;
    paint(); draw();
  };
  raf = requestAnimationFrame(loop);
  return { stop() { run = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); }, recolor() { recolor(); paint(); draw(); }, toggle() { return paused = !paused; } };
}

/* ---------------------------------------------------------------- scan chain
   Six muxed-scan flops. SE = 1: a test pattern shifts in from scan_in one bit per clock.
   SE = 0 for one clock: every flop captures the logic's response. SE = 1 again: the response shifts out. */
function scan(box) {
  const W = 760, H = 250, n = 6, x0 = 118, dx = 104, fy = 150;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'anim-svg', role: 'img', 'aria-label': 'Animated scan chain: a test pattern shifts in, the logic response is captured, then shifted out.' }, box);
  const g = el('g', {}, svg);
  el('rect', { x: x0 - 30, y: 26, width: dx * (n - 1) + 120, height: 42, rx: 21, class: 'cloud' }, g);
  el('text', { x: x0 + dx * (n - 1) / 2 + 30, y: 52, class: 'lab mid' }, g).textContent = 'combinational logic under test';
  el('text', { x: 52, y: fy + 34, class: 'lab mid' }, g).textContent = 'scan_in';
  el('text', { x: W - 60, y: fy + 34, class: 'lab mid' }, g).textContent = 'scan_out';
  const flops = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx;
    el('path', { d: `M${x - 34} ${fy - 16}L${x - 22} ${fy - 10}V${fy + 10}L${x - 34} ${fy + 16}Z`, class: 'mux' }, g);
    el('line', { x1: x - 28, y1: 68, x2: x - 28, y2: fy - 13, class: 'wire d' }, g);
    el('line', { x1: x - 22, y1: fy, x2: x - 14, y2: fy, class: 'wire' }, g);
    flops.push(el('rect', { x: x - 14, y: fy - 22, width: 44, height: 44, rx: 3, class: 'ff' }, g));
    el('text', { x: x + 8, y: fy + 40, class: 'lab mid sm' }, g).textContent = 'FF' + i;
    const nx = i < n - 1 ? x + dx - 34 : W - 92;
    el('path', { d: `M${x + 30} ${fy}H${nx}`, class: 'wire s' }, g);
  }
  el('line', { x1: 74, y1: fy, x2: x0 - 34, y2: fy, class: 'wire s' }, g);
  const se = el('text', { x: W / 2, y: H - 14, class: 'lab mid se' }, svg);
  const bits = [];
  const pos = i => i < 0 ? 52 : i >= n ? W - 60 : x0 + i * dx + 8;
  let pattern = [1, 0, 1, 1, 0, 1], phase = 'shift', k = 0, timer, run = true;
  function mk(v, i) {
    const b = el('g', { class: 'bit' }, svg); el('circle', { r: 13 }, b);
    const t = el('text', { y: 5, class: 'mid' }, b); t.textContent = v;
    b.style.transform = `translate(${pos(i)}px,${fy}px)`; b.dataset.i = i; b.dataset.v = v; return b;
  }
  const place = b => { b.style.transform = `translate(${pos(+b.dataset.i)}px,${fy}px)`; };
  let paused = false;
  function tick() {
    if (!run) return;
    if (paused) { timer = setTimeout(tick, 250); return; }
    if (phase === 'shift') {
      se.textContent = 'SE = 1 · shift: each clock moves the chain one flop';
      for (const b of bits) { b.dataset.i = +b.dataset.i + 1; place(b); if (+b.dataset.i >= n) b.classList.add('out'); }
      const nb = mk(k < n ? pattern[k] : '·', -1); if (k >= n) nb.style.opacity = 0;
      bits.push(nb); requestAnimationFrame(() => requestAnimationFrame(() => { nb.dataset.i = 0; place(nb); }));
      for (let j = bits.length - 1; j >= 0; j--) if (+bits[j].dataset.i > n) { bits[j].remove(); bits.splice(j, 1); }
      k++;
      if (k === n) phase = 'capture';
      if (k === 2 * n + 1) { k = 0; pattern = pattern.map(() => Math.random() < .5 ? 1 : 0); bits.splice(0).forEach(b => b.remove()); }
    } else {
      se.textContent = 'SE = 0 · capture: one functional clock loads the logic’s response';
      flops.forEach(f => f.classList.add('hot'));
      for (const b of bits) if (+b.dataset.i >= 0 && +b.dataset.i < n) { const v = Math.random() < .5 ? 1 : 0; b.dataset.v = v; b.querySelector('text').textContent = v; b.classList.add('cap'); }
      setTimeout(() => { flops.forEach(f => f.classList.remove('hot')); bits.forEach(b => b.classList.remove('cap')); }, 700);
      phase = 'shift';
    }
    timer = setTimeout(tick, phase === 'capture' ? 1300 : 900);
  }
  if (RM) { pattern.forEach((v, i) => bits.push(mk(v, n - 1 - i))); se.textContent = 'SE = 1 shifts a pattern in; SE = 0 captures the response; SE = 1 shifts it out'; }
  else timer = setTimeout(tick, 400);
  return { stop() { run = false; clearTimeout(timer); }, recolor() {}, toggle() { return paused = !paused; } };
}

/* ---------------------------------------------------------------- JSCM closed loop
   One cycle of the demo's feedback loop, and the headline comparison as the uplink degrades.
   The curve shapes are schematic, after the demo proposal, not measurements. */
function jscm(box) {
  const W = 760, H = 470;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'anim-svg', role: 'img', 'aria-label': 'Animated diagram of the closed-loop CSI feedback demo and a schematic throughput comparison.' }, box);
  // loop of 8 stages on a rounded rectangle
  const st = [
    ['gNB', 'CSI-RS sounding'], ['UE', 'channel estimate'], ['UE GPU', 'encoder NN'], ['UE', 'latents → PUCCH'],
    ['PROPSIM', 'fading + noise'], ['gNB', 'extract latents'], ['gNB GPU', 'decoder NN'], ['gNB', 'precoded PDSCH']];
  const top = 44, bot = 176, xs = [96, 268, 440, 612];
  const nodes = st.map((s, i) => {
    const x = i < 4 ? xs[i] : xs[7 - i], y = i < 4 ? top : bot;
    const gg = el('g', { class: 'node' }, svg);
    el('rect', { x: x - 74, y: y - 24, width: 148, height: 48, rx: 4 }, gg);
    el('text', { x, y: y - 4, class: 'mid sm k' }, gg).textContent = s[0];
    el('text', { x, y: y + 14, class: 'mid' }, gg).textContent = s[1];
    return { g: gg, x, y };
  });
  const loopD = `M${xs[0] + 74} ${top}H${xs[3] - 74}M${xs[3] + 74} ${top}`;
  el('path', { d: `M${xs[0]} ${top}H${xs[3]}Q${xs[3] + 104} ${top} ${xs[3] + 104} ${(top + bot) / 2}Q${xs[3] + 104} ${bot} ${xs[3]} ${bot}H${xs[0]}Q${xs[0] - 84} ${bot} ${xs[0] - 84} ${(top + bot) / 2}Q${xs[0] - 84} ${top} ${xs[0]} ${top}`, class: 'track', id: 'jtrack' }, svg);
  svg.insertBefore(svg.lastChild, svg.firstChild);
  el('text', { x: W / 2, y: (top + bot) / 2 + 4, class: 'lab mid' }, svg).textContent = 'downlink →  · · ·  ← uplink feedback (≤ 64 complex REs)';
  const dot = el('circle', { r: 6, class: 'pkt' }, svg);
  svg.insertBefore(dot, svg.firstChild.nextSibling); // packet passes beneath the stage boxes
  const track = svg.querySelector('#jtrack'), L = track.getTotalLength();
  void loopD;
  // plot: DL throughput vs UL feedback SNR
  const px = 70, py = 236, pw = 620, ph = 190;
  const g = el('g', {}, svg);
  el('line', { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, class: 'ax' }, g);
  el('line', { x1: px, y1: py, x2: px, y2: py + ph, class: 'ax' }, g);
  el('text', { x: px + pw, y: py + ph + 24, class: 'lab end' }, g).textContent = 'uplink feedback SNR →  (cell centre … cell edge)';
  el('text', { x: px - 12, y: py + 4, class: 'lab end' }, g).textContent = 'DL';
  el('text', { x: px - 12, y: py + 20, class: 'lab end' }, g).textContent = 'tput';
  const leg = el('g', {}, g);
  el('line', { x1: px + pw - 230, y1: py + 8, x2: px + pw - 206, y2: py + 8, class: 'c1' }, leg);
  el('text', { x: px + pw - 200, y: py + 12, class: 'lab' }, leg).textContent = 'JSCM analog feedback';
  el('line', { x1: px + pw - 230, y1: py + 30, x2: px + pw - 206, y2: py + 30, class: 'c2' }, leg);
  el('text', { x: px + pw - 200, y: py + 34, class: 'lab' }, leg).textContent = '5G Type-I codebook';
  const c1 = el('polyline', { class: 'c1' }, g), c2 = el('polyline', { class: 'c2' }, g);
  const mk = el('line', { y1: py, y2: py + ph, class: 'mk' }, g);
  const note = el('text', { x: px + 16, y: py + ph - 12, class: 'lab' }, g);
  // s goes 0 (high SNR) → 1 (low SNR); x runs left → right as the UE walks to the cell edge
  const f1 = s => .92 - .55 * Math.pow(s, 1.6);
  const f2 = s => s < .58 ? .92 - .05 * s : s < .64 ? (.89 * (.64 - s) / .06) : 0;
  const X = s => px + s * pw, Y = v => py + ph - v * (ph - 46);
  let t0 = performance.now(), raf, run = true, vis = true, paused = false, acc = 0, lastF = t0;
  const io = visible(box, v => { vis = v; });
  function frame(now) {
    if (!run) return; raf = requestAnimationFrame(frame);
    const dtf = Math.min(.05, (now - lastF) / 1000); lastF = now;
    if (!vis || paused) return;
    acc += dtf; const t = acc, cyc = 12, s = Math.min(1, (t % cyc) / (cyc - 2.5));
    const p = track.getPointAtLength((t * 260) % L); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    const lit = Math.floor(((t * 260) % L) / L * 8 + .5) % 8;
    nodes.forEach((n, i) => n.g.classList.toggle('on', i === lit));
    const pts = (f) => { const a = []; for (let q = 0; q <= s + 1e-6; q += .01) a.push(`${X(q).toFixed(1)},${Y(f(q)).toFixed(1)}`); return a.join(' '); };
    c1.setAttribute('points', pts(f1)); c2.setAttribute('points', pts(f2));
    mk.setAttribute('x1', X(s)); mk.setAttribute('x2', X(s));
    note.textContent = s < .58 ? 'both UEs stream video' : f2(s) > 0 ? 'Type-I report starts to fail' : 'Type-I cliffs · JSCM degrades gracefully';
  }
  raf = requestAnimationFrame(frame);
  return { stop() { run = false; cancelAnimationFrame(raf); io.disconnect(); }, recolor() {}, toggle() { return paused = !paused; } };
}

/* ---------------------------------------------------------------- 8-bit CPU datapath
   The machine's parts on one shared bus, running an illustrative ADD through the stepper:
   fetch (IAR → MAR, RAM → IR), decode, then execute (operand → TMP, ACC + TMP → ACC, flags).
   Each step enables one register onto the bus and sets one or more registers off it. */
function cpu8(box) {
  const W = 760, H = 440, BY = 220;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'anim-svg cpu', role: 'img', 'aria-label': 'Animated datapath of the 8-bit CPU running one fetch–decode–execute cycle.' }, box);
  const wires = el('g', {}, svg), parts = el('g', {}, svg), over = el('g', {}, svg);
  const bin = v => { const s = (v & 255).toString(2).padStart(8, '0'); return s.slice(0, 4) + ' ' + s.slice(4); };
  const hx = v => (v & 255).toString(16).toUpperCase().padStart(2, '0');
  // bus
  el('line', { x1: 24, y1: BY, x2: W - 24, y2: BY, class: 'bus' }, wires);
  el('text', { x: 26, y: BY - 10, class: 'lab' }, wires).textContent = '8-bit bus';
  function reg(name, x, y, w, h, stubX, stubY) {
    const g = el('g', { class: 'node' }, parts);
    el('rect', { x, y, width: w, height: h, rx: 3 }, g);
    el('text', { x: x + 8, y: y + 15, class: 'sm k' }, g).textContent = name;
    const v = el('text', { x: x + w / 2, y: y + h - 10, class: 'mid val' }, g);
    let stub = null;
    if (stubX != null) stub = el('line', { x1: stubX, y1: stubY, x2: stubX, y2: BY, class: 'wire' }, wires);
    return { g, v, stub, x: stubX, y: stubY };
  }
  // top side: IAR, MAR → RAM, IR → decoder → control
  const IAR = reg('IAR', 40, 140, 100, 46, 90, 186);
  const MAR = reg('MAR', 160, 140, 100, 46, 210, 186);
  const RAMg = el('g', { class: 'node' }, parts);
  el('rect', { x: 280, y: 36, width: 140, height: 150, rx: 3 }, RAMg);
  el('text', { x: 288, y: 51, class: 'sm k' }, RAMg).textContent = 'RAM 256 × 8';
  const rows = [0, 1, 2, 3].map(i => {
    const r = el('g', { class: 'row' }, RAMg);
    el('rect', { x: 288, y: 64 + i * 28, width: 124, height: 22, rx: 2, class: 'cell' }, r);
    const t = el('text', { x: 296, y: 80 + i * 28, class: 'sm' }, r);
    return { r, t };
  });
  const RAM = { g: RAMg, stub: el('line', { x1: 350, y1: 186, x2: 350, y2: BY, class: 'wire' }, wires), x: 350, y: 186 };
  el('path', { d: 'M260 163H280', class: 'wire arr' }, wires);
  const IR = reg('IR', 450, 140, 110, 46, 505, 186);
  const DEC = el('g', { class: 'node' }, parts);
  el('rect', { x: 450, y: 56, width: 110, height: 52, rx: 3 }, DEC);
  el('text', { x: 458, y: 71, class: 'sm k' }, DEC).textContent = '3×8 decoder';
  const decOp = el('text', { x: 505, y: 97, class: 'mid val' }, DEC);
  el('path', { d: 'M505 140V108', class: 'wire arr' }, wires);
  el('path', { d: 'M560 82H590', class: 'wire arr' }, wires);
  const CTL = el('g', { class: 'node' }, parts);
  el('rect', { x: 590, y: 36, width: 146, height: 150, rx: 3 }, CTL);
  el('text', { x: 598, y: 51, class: 'sm k' }, CTL).textContent = 'clock · stepper';
  const clk = el('path', { d: 'M604 92h10v-16h12v16h12v-16h12v16h12v-16h12v16h12v-16h12v16h10', class: 'wire clk' }, CTL);
  const lamps = [1, 2, 3, 4, 5, 6].map(i => {
    const cx = 608 + (i - 1) * 22;
    const c = el('circle', { cx, cy: 128, r: 8, class: 'lamp' }, CTL);
    el('text', { x: cx, y: 155, class: 'mid sm k' }, CTL).textContent = i;
    return c;
  });
  el('text', { x: 663, y: 176, class: 'mid sm k' }, CTL).textContent = 'enable / set';
  // bottom side: TMP → BUS 1 → ALU ← bus, ALU → ACC → bus, flags
  const TMP = reg('TMP', 40, 254, 100, 46, 90, 254);
  const B1 = el('g', { class: 'node' }, parts);
  el('rect', { x: 40, y: 320, width: 100, height: 34, rx: 3 }, B1);
  el('text', { x: 90, y: 342, class: 'mid sm k' }, B1).textContent = 'BUS 1';
  el('path', { d: 'M90 300V320', class: 'wire arr' }, wires);
  const bIn = el('path', { d: 'M140 337H176V346H200', class: 'wire' }, wires);
  const aIn = el('path', { d: `M170 ${BY}V290H200`, class: 'wire' }, wires);
  const ALU = el('g', { class: 'node alu' }, parts);
  el('path', { d: 'M200 262L320 292V350L200 380V336L214 321L200 306Z' }, ALU);
  el('text', { x: 278, y: 300, class: 'mid sm k' }, ALU).textContent = 'ALU';
  const aluOp = el('text', { x: 278, y: 330, class: 'mid val' }, ALU);
  el('text', { x: 208, y: 294, class: 'sm k' }, ALU).textContent = 'A';
  el('text', { x: 208, y: 356, class: 'sm k' }, ALU).textContent = 'B';
  const aOut = el('path', { d: 'M320 320H360', class: 'wire arr' }, wires);
  const ACC = reg('ACC', 360, 297, 100, 46, 410, 297);
  const FL = el('g', { class: 'node' }, parts);
  el('rect', { x: 500, y: 254, width: 236, height: 100, rx: 3 }, FL);
  el('text', { x: 508, y: 269, class: 'sm k' }, FL).textContent = 'flags';
  const flags = ['carry', 'a > b', 'equal', 'zero'].map((n, i) => {
    const cx = 532 + i * 58;
    const c = el('circle', { cx, cy: 302, r: 9, class: 'lamp' }, FL);
    el('text', { x: cx, y: 334, class: 'mid sm k' }, FL).textContent = n;
    return c;
  });
  const fWire = el('path', { d: 'M260 366V392H618V354', class: 'wire d' }, wires);
  const note = el('text', { x: W / 2, y: 428, class: 'se mid' }, svg);
  // the moving byte
  const pk = el('g', { class: 'byte' }, over);
  el('rect', { x: -26, y: -12, width: 52, height: 24, rx: 12 }, pk);
  const pkT = el('text', { y: 5, class: 'mid' }, pk);
  pk.style.opacity = 0;

  // machine state
  const OPS = ['ADD', 'ADD', 'ADD'];
  let iar = 5, mar = 0, acc = 0x11, tmp = 0, irOp = '', irA = 0, opnd = 0x2D, addr = 0x1A, fl = [0, 0, 0, 0];
  const mem = {};
  function show() {
    IAR.v.textContent = bin(iar); MAR.v.textContent = bin(mar); TMP.v.textContent = bin(tmp); ACC.v.textContent = bin(acc);
    IR.v.textContent = irOp ? `${irOp} ${hx(irA)}h` : '—';
    const list = [iar - 1, iar, addr].filter((a, i, s) => a >= 0 && s.indexOf(a) === i).slice(0, 4);
    rows.forEach((r, i) => {
      const a = list[i];
      if (a == null) { r.t.textContent = ''; r.r.classList.remove('sel'); return; }
      const v = mem[a];
      r.t.textContent = `${hx(a)}h  ${typeof v === 'string' ? v : v != null ? hx(v) + 'h' : '··'}`;
      r.r.classList.toggle('sel', a === mar);
    });
    flags.forEach((c, i) => c.classList.toggle('on', !!fl[i]));
  }
  function load() {
    mem[iar] = `ADD ${hx(addr)}h`; mem[addr] = opnd;
  }
  load(); show();

  let run = true, paused = false, timers = [], step = 0;
  const later = (ms, f) => { const id = setTimeout(() => { timers = timers.filter(t => t !== id); if (run) f(); }, ms); timers.push(id); };
  const lit = [];
  function light(...xs) { xs.forEach(x => { if (!x) return; x.classList.add('on'); lit.push(x); }); }
  function clear() { lit.splice(0).forEach(x => x.classList.remove('on')); }
  // move the byte along: source stub → bus → destination stub
  function move(val, sx, sy, dx, dy, done) {
    pkT.textContent = val;
    pk.style.transition = 'none'; pk.style.transform = `translate(${sx}px,${sy}px)`; pk.style.opacity = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      pk.style.transition = '';
      pk.style.opacity = 1; pk.style.transform = `translate(${sx}px,${BY}px)`;
      later(420, () => { pk.style.transform = `translate(${dx}px,${BY}px)`; });
      later(420 + 120 + Math.abs(dx - sx) * 1.6, () => { pk.style.transform = `translate(${dx}px,${dy}px)`; });
      later(420 + 120 + Math.abs(dx - sx) * 1.6 + 460, () => { pk.style.opacity = 0; done && done(); });
    }));
  }
  const STEP = [
    () => { // 1: IAR → MAR, IAR + 1
      note.textContent = 'Step 1 · fetch: IAR enables onto the bus, MAR sets from it';
      light(IAR.g, IAR.stub, MAR.g, MAR.stub);
      move(hx(iar) + 'h', 90, 186, 210, 186, () => { mar = iar; iar = (iar + 1) & 255; show(); });
    },
    () => { // 2: RAM → IR
      note.textContent = 'Step 2 · fetch: RAM at MAR enables, IR sets; IAR has moved on';
      light(RAMg, RAM.stub, IR.g, IR.stub);
      move('ADD', 350, 186, 505, 186, () => { irOp = 'ADD'; irA = addr; decOp.textContent = 'ADD'; light(DEC); show(); });
    },
    () => { // 3: IR address → MAR
      note.textContent = 'Step 3 · decode: the 3×8 decoder picks ADD; the address goes to MAR';
      light(DEC, IR.g, IR.stub, MAR.g, MAR.stub);
      move(hx(irA) + 'h', 505, 186, 210, 186, () => { mar = irA; show(); });
    },
    () => { // 4: RAM → TMP
      note.textContent = 'Step 4 · execute: the operand comes off the bus into TMP';
      light(RAMg, RAM.stub, TMP.g, TMP.stub);
      move(hx(mem[mar]) + 'h', 350, 186, 90, 254, () => { tmp = mem[mar]; show(); });
    },
    () => { // 5: ACC → ALU A, TMP → B, result → ACC
      note.textContent = 'Step 5 · execute: ACC → ALU input A, TMP → B; A + B latches into ACC';
      aluOp.textContent = 'A + B';
      light(ACC.g, ACC.stub, ALU, aIn, bIn, B1, TMP.g);
      move(hx(acc) + 'h', 410, 297, 170, 290, () => {
        const a = acc, b = tmp, s = a + b;
        acc = s & 255; fl = [s > 255, a > b, a === b, (s & 255) === 0];
        light(aOut, fWire); show();
      });
    },
    () => { // 6: reset
      note.textContent = 'Step 6 · the stepper resets; the next instruction is fetched from IAR';
      aluOp.textContent = '';
      // set up the next pass: a new operand somewhere in RAM
      addr = 0x10 + (Math.random() * 0x30 | 0); opnd = Math.random() * 120 | 0; load(); show();
    }
  ];
  function tick() {
    if (!run) return;
    if (paused) { later(250, tick); return; }
    clear();
    lamps.forEach((l, i) => l.classList.toggle('on', i === step));
    clk.classList.remove('pulse'); void clk.getBBox(); clk.classList.add('pulse');
    STEP[step]();
    const dwell = step === 5 ? 1700 : 2500;
    step = (step + 1) % 6;
    if (step === 0) { decOp.textContent = ''; }
    later(dwell, tick);
  }
  later(500, tick);
  return { stop() { run = false; timers.forEach(clearTimeout); }, recolor() {}, toggle() { return paused = !paused; } };
}

/* ---------------------------------------------------------------- covert link by shaped interference
   A two-element, half-wavelength array. The message uses weights that add up toward Bob;
   the interference uses weights that cancel toward Bob. Wavefronts leave Alice and are drawn
   with each signal's real array-factor gain in each direction. Illustrative, not measured. */
function cover(box) {
  const W = 760, H = 400, X0 = 64, Y0 = 190;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'anim-svg cov', role: 'img', 'aria-label': 'Animated diagram: a two-antenna transmitter beams a message toward Bob while sending interference with a null toward Bob, so eavesdroppers elsewhere hear mostly interference.' }, box);
  const rad = d => d * Math.PI / 180, TB = rad(14);
  const u = th => Math.PI / 2 * (Math.sin(th) - Math.sin(TB));
  const gS = th => Math.cos(u(th)) ** 2, gI = th => Math.sin(u(th)) ** 2; // normalised power gains
  const P = (r, th) => [X0 + r * Math.cos(th), Y0 - r * Math.sin(th)];
  const rings = el('g', {}, svg), top = el('g', {}, svg);
  // faint pattern outlines (polar plots) so the shape reads even between wavefronts
  const pat = (g, R, cls) => { const a = []; for (let d = -80; d <= 80; d += 2) { const th = rad(d), p = P(40 + R * g(th), th); a.push(p.map(v => v.toFixed(1)).join(',')); } el('polyline', { points: a.join(' '), class: 'pat ' + cls }, rings); };
  pat(gS, 240, 's'); pat(gI, 190, 'i');
  // Alice: two antennas
  el('line', { x1: X0, y1: Y0 - 14, x2: X0, y2: Y0 + 14, class: 'mast' }, top);
  [Y0 - 14, Y0 + 14].forEach(y => el('circle', { cx: X0, cy: y, r: 4, class: 'ant' }, top));
  el('text', { x: X0 - 8, y: Y0 + 42, class: 'lab' }, top).textContent = 'Alice';
  el('text', { x: X0 - 8, y: Y0 + 58, class: 'sm k' }, top).textContent = '2 antennas';
  // receivers
  const who = [
    { n: 'Bob', th: TB, r: 500, bob: true },
    { n: 'Willie', th: rad(58), r: 168 },
    { n: 'Willie', th: rad(-32), r: 300 },
    { n: 'Willie', th: rad(-20), r: 470 }
  ].map(w => {
    const [x, y] = P(w.r, w.th), g = el('g', { class: 'rx' + (w.bob ? ' bob' : '') }, top);
    el('circle', { cx: x, cy: y, r: 7, class: 'dotp' }, g);
    const s = gS(w.th), i = gI(w.th), sinr = 10 * Math.log10(s / (i + .02));
    const lx = x + 14, ly = y - 18;
    el('text', { x: lx, y: ly, class: 'lab nm' }, g).textContent = w.n;
    // two little bars: message vs interference heard here
    el('rect', { x: lx, y: ly + 6, width: 70 * s + 1, height: 5, class: 'bs' }, g);
    el('rect', { x: lx, y: ly + 14, width: 70 * i + 1, height: 5, class: 'bi' }, g);
    el('text', { x: lx, y: ly + 34, class: 'sm k' }, g).textContent = w.bob ? 'decodes the message' : sinr < 3 ? 'buried in interference' : 'weak, noisy copy';
    return { g, x, y };
  });
  // legend
  const lg = el('g', {}, top);
  el('line', { x1: 30, y1: 352, x2: 58, y2: 352, class: 'ls' }, lg); el('text', { x: 66, y: 356, class: 'sm' }, lg).textContent = 'message';
  el('path', { d: 'M30 374q3.5 -5 7 0t7 0t7 0t7 0', class: 'li' }, lg); el('text', { x: 66, y: 378, class: 'sm' }, lg).textContent = 'interference';
  // expanding wavefronts
  const N = 4, PERIOD = 3.2, RMAX = 720;
  // a wavefront is drawn as short arc segments, grouped into three opacity bands by the gain in that direction
  function seg(path, r, inBand, wig) {
    let d = '';
    for (let deg = -80; deg < 80; deg += 4) {
      if (!inBand(rad(deg + 2))) continue;
      const pts = []; for (let e = deg; e <= deg + 4; e += 1) { const w = wig ? Math.sin(e * 1.3 + r * .06) * 4 : 0; pts.push(P(r + w, rad(e))); }
      d += 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    }
    path.setAttribute('d', d);
  }
  const bands = [.15, .45, .8], lims = [[.04, .3], [.3, .65], [.65, 1.01]];
  const waves = [];
  for (let k = 0; k < N; k++) waves.push({
    ph: k / N,
    S: bands.map(b => el('path', { class: 'ws', 'stroke-opacity': b }, rings)),
    I: bands.map(b => el('path', { class: 'wi', 'stroke-opacity': b }, rings))
  });
  const band = (g, lo, hi) => th => { const v = g(th); return v >= lo && v < hi; };
  let t = 0, last = performance.now(), raf, run = true, vis = true, paused = false;
  const io = visible(box, v => { vis = v; });
  function frame(now) {
    if (!run) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!vis || paused) return;
    t += dt;
    waves.forEach(w => {
      const f = ((t / PERIOD) + w.ph) % 1, r = 30 + f * RMAX, fade = f < .1 ? f / .1 : 1 - Math.max(0, f - .7) / .3;
      w.S.forEach((p, k) => { seg(p, r, band(gS, ...lims[k]), false); p.style.opacity = fade; });
      w.I.forEach((p, k) => { seg(p, r + 9, band(gI, ...lims[k]), true); p.style.opacity = fade; });
    });
    // pulse a receiver when a wavefront passes it
    who.forEach(o => {
      const d = Math.hypot(o.x - X0, o.y - Y0);
      const hit = waves.some(w => Math.abs(30 + (((t / PERIOD) + w.ph) % 1) * RMAX - d) < 10);
      o.g.classList.toggle('ping', hit);
    });
  }
  raf = requestAnimationFrame(frame);
  return { stop() { run = false; cancelAnimationFrame(raf); io.disconnect(); }, recolor() {}, toggle() { return paused = !paused; } };
}

/* ---------------------------------------------------------------- Fish n' Ships world generator
   The project's two terrain methods, re-run in the browser on its own 100 × 60 grid:
   a cellular automaton (born at ≥ 6 live neighbours, dies at ≤ 3), then octave Perlin noise
   cut into ocean / beach / land / mountain at the project's thresholds. Ships and fish then
   move over the water to suggest the game it was building toward. */
function fish(box) {
  const cv = document.createElement('canvas'); box.append(cv);
  const ctx = cv.getContext('2d');
  const GW = 100, GH = 60, S = 3, PW = GW * S, PH = GH * S;
  const off = document.createElement('canvas'); off.width = PW; off.height = PH;
  const oc = off.getContext('2d'), img = oc.createImageData(PW, PH), px = img.data;
  const C = {
    alive: [66, 160, 72], dead: [44, 86, 196],
    deep: [24, 58, 124], sea: [36, 86, 162], shallow: [64, 126, 190], beach: [222, 202, 142],
    land: [88, 150, 70], hill: [62, 118, 54], mount: [138, 136, 128], snow: [232, 232, 226],
    hull: [112, 70, 40], sail: [246, 244, 236], wake: [120, 170, 214], fish: [170, 232, 240]
  };
  // seeded RNG and 2D Perlin noise (Ken Perlin's improved noise, 2D)
  let rnd;
  const seedRng = s => { rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let perm;
  function mkPerm() { const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = rnd() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } perm = p.concat(p); }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (t, a, b) => a + t * (b - a);
  const grad = (h, x, y) => { const g = h & 7, u = g < 4 ? x : y, v = g < 4 ? y : x; return ((g & 1) ? -u : u) + ((g & 2) ? -2 * v : 2 * v); };
  function noise(x, y) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
    return lerp(v, lerp(u, grad(perm[a], x, y), grad(perm[b], x - 1, y)), lerp(u, grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1))) * .5;
  }
  function octave(x, y, o = 7, pers = .5) { let t = 0, f = 1, a = 1, m = 0; for (let i = 0; i < o; i++) { t += noise(x * f, y * f) * a; m += a; a *= pers; f *= 2; } return t / m; }

  let ca = new Uint8Array(GW * GH), terr = new Uint8Array(GW * GH), hgt = new Float32Array(GW * GH);
  const W_ = 0, B_ = 1, L_ = 2, M_ = 3;
  function caInit() { for (let i = 0; i < ca.length; i++) ca[i] = rnd() * 100 > 53 ? 0 : 1; }
  function caStep() {
    const n = new Uint8Array(ca.length);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && X < GW && Y >= 0 && Y < GH) c += ca[Y * GW + X]; }
      const i = y * GW + x; n[i] = !ca[i] && c >= 6 ? 1 : ca[i] && c <= 3 ? 0 : ca[i];
    }
    ca = n;
  }
  function genTerrain() {
    mkPerm(); const ox = rnd() * 50, oy = rnd() * 50;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const v = octave(ox + 4.2 * x / GW, oy + 2.6 * y / GH) + .02, i = y * GW + x; hgt[i] = v;
      terr[i] = v >= .24 ? M_ : v >= .075 ? L_ : v >= .035 ? B_ : W_;
    }
  }
  const water = (x, y) => x >= 0 && x < GW && y >= 0 && y < GH && terr[y * GW + x] === W_;
  const randWater = () => { for (let k = 0; k < 400; k++) { const x = rnd() * GW | 0, y = rnd() * GH | 0; if (water(x, y) && water(x + 1, y) && water(x - 1, y)) return [x, y]; } return [1, 1]; };
  let ships = [], schools = [];
  function spawn() {
    ships = [0, 1, 2].map(() => { const [x, y] = randWater(); return { x, y, dx: rnd() < .5 ? 1 : -1, dy: 0, trail: [] }; });
    schools = [0, 1, 2, 3].map(() => { const [x, y] = randWater(); return { x, y, f: [0, 1, 2, 3].map(() => [rnd() * 4 - 2, rnd() * 4 - 2]) }; });
  }
  function stepShip(s) {
    const ok = (dx, dy) => (dx || dy) && water(s.x + dx, s.y + dy);
    if (!ok(s.dx, s.dy) || rnd() < .06) {
      const opts = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (ok(dx, dy) && !(dx === -s.dx && dy === -s.dy)) opts.push([dx, dy]);
      if (!opts.length) { s.dx = -s.dx; s.dy = -s.dy; return; }
      [s.dx, s.dy] = opts[rnd() * opts.length | 0];
    }
    s.trail.unshift([s.x, s.y]); s.trail.length = Math.min(s.trail.length, 7);
    s.x += s.dx; s.y += s.dy;
  }
  function stepFish(sc) {
    const dx = (rnd() * 3 | 0) - 1, dy = (rnd() * 3 | 0) - 1; if (water(sc.x + dx * 2, sc.y + dy * 2)) { sc.x += dx; sc.y += dy; }
    sc.f.forEach(f => { f[0] = Math.max(-2.5, Math.min(2.5, f[0] + rnd() - .5)); f[1] = Math.max(-2, Math.min(2, f[1] + rnd() - .5)); });
  }
  // drawing
  const put = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const o = (y * PW + x) * 4; px[o] += (c[0] - px[o]) * a; px[o + 1] += (c[1] - px[o + 1]) * a; px[o + 2] += (c[2] - px[o + 2]) * a; px[o + 3] = 255; };
  const cell = (x, y, c) => { for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = ((y * S + j) * PW + x * S + i) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function terrColor(i) {
    const v = hgt[i], t = terr[i];
    if (t === W_) return v < -.1 ? C.deep : v < .0 ? C.sea : C.shallow;
    if (t === B_) return C.beach;
    if (t === L_) return v > .17 ? C.hill : C.land;
    return v > .32 ? C.snow : C.mount;
  }
  function drawCA() { for (let i = 0; i < ca.length; i++) cell(i % GW, i / GW | 0, ca[i] ? C.alive : C.dead); }
  function drawTerrain(blend) {
    for (let i = 0; i < terr.length; i++) cell(i % GW, i / GW | 0, blend < 1 ? mix(ca[i] ? C.alive : C.dead, terrColor(i), blend) : terrColor(i));
  }
  function drawLife(t) {
    schools.forEach(sc => sc.f.forEach(([fx, fy], k) => { const x = Math.round((sc.x + fx) * S + 1), y = Math.round((sc.y + fy) * S + 1); if (water(Math.round(sc.x + fx), Math.round(sc.y + fy))) { const a = .55 + .45 * Math.sin(t * 6 + k * 2); put(x, y, C.fish, a); put(x + 1, y, C.fish, a); put(x - 1, y, C.fish, a * .6); } }));
    ships.forEach(s => {
      s.trail.forEach(([x, y], k) => { const a = .6 * (1 - k / 7); for (let i = 0; i < 3; i++) put(x * S + i, y * S + 3, C.wake, a * (i === 1 ? 1 : .6)); });
      const bx = s.x * S - 3, by = s.y * S - 3, f = s.dx < 0 ? -1 : 1, X = i => f > 0 ? bx + i : bx + 8 - i;
      for (let i = 0; i < 9; i++) put(X(i), by + 5, C.hull);
      for (let i = 1; i < 8; i++) put(X(i), by + 6, C.hull);
      for (let i = 2; i < 7; i++) put(X(i), by + 7, C.hull);
      for (let j = 0; j < 5; j++) put(X(4), by + j, C.hull, .9);
      [[3, 0], [3, 1], [2, 1], [3, 2], [2, 2], [1, 2], [3, 3], [2, 3], [1, 3], [0, 3], [5, 1], [5, 2], [6, 2], [5, 3], [6, 3], [7, 3]].forEach(([i, j]) => put(X(i), by + j, C.sail));
    });
  }
  // phases of one cycle (seconds)
  const T_RAND = 1.0, T_GEN = .7, GENS = 5, T_CA = T_RAND + T_GEN * GENS, T_FADE = 1.4, T_SAIL = 12, CYCLE = T_CA + 1.0 + T_FADE + T_SAIL;
  let t = 0, gens = 0, label = '', raf, run = true, vis = true, paused = false, last = performance.now(), tick = 0, seed = (Math.random() * 1e9) | 0;
  function newCycle() { seedRng(seed++); caInit(); gens = 0; genTerrain(); spawn(); }
  newCycle();
  const io = visible(box, v => { vis = v; });
  function resize() { const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, r.width * d | 0); cv.height = Math.max(1, r.height * d | 0); }
  const ro = new ResizeObserver(() => { resize(); render(); }); ro.observe(box);
  function render() {
    const tt = t % CYCLE;
    if (tt < T_CA + 1.0) { drawCA(); }
    else if (tt < T_CA + 1.0 + T_FADE) drawTerrain((tt - T_CA - 1.0) / T_FADE);
    else { drawTerrain(1); drawLife(t); }
    oc.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, cv.width, cv.height);
    // caption pill
    const d = cv.width / 760, fs = Math.max(11, 13 * d);
    ctx.font = `${fs}px "CMU Typewriter Text", monospace`;
    const w = ctx.measureText(label).width + fs * 1.4, h = fs * 2;
    ctx.fillStyle = 'rgba(10,14,22,.62)'; ctx.fillRect(10 * d, cv.height - h - 10 * d, w, h);
    ctx.fillStyle = '#f4f2ec'; ctx.fillText(label, 10 * d + fs * .7, cv.height - 10 * d - h / 2 + fs * .36);
  }
  function frame(now) {
    if (!run) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!vis || paused) return;
    const prev = t % CYCLE; t += dt; const tt = t % CYCLE;
    if (tt < prev) newCycle();
    if (tt < T_RAND) label = 'random seed · 53% land';
    else if (tt < T_CA + 1.0) { const g = Math.min(GENS, Math.floor((tt - T_RAND) / T_GEN) + 1); while (gens < g) { caStep(); gens++; } label = `cellular automaton · generation ${gens}`; }
    else if (tt < T_CA + 1.0 + T_FADE) label = 'octave Perlin noise · 7 octaves';
    else {
      label = 'ocean · beach · land · mountain';
      tick += dt; if (tick > .14) { tick = 0; ships.forEach(stepShip); if (rnd() < .5) schools.forEach(stepFish); }
    }
    render();
  }
  resize(); raf = requestAnimationFrame(frame);
  return { stop() { run = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); }, recolor() {}, toggle() { return paused = !paused; } };
}

window.ANIM = { wave3d, scan, jscm, cpu8, cover, fish };
})();
