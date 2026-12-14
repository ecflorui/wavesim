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

window.ANIM = { wave3d, scan, jscm };
})();
