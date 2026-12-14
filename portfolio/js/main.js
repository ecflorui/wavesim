(() => {
'use strict';
const S = window.SITE, D = S.sections;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const IDS = S.pins.map(p => p[0]);
let live = null;

/* ------------------------------------------------------------ static bits */
$('#cap').innerHTML = S.caption;
$('#cv').href = S.cv;
$('#pins').innerHTML = S.pins.map(([id, t, d], i) =>
  `<li class="${i < 3 ? 'l' : 'r'}" data-i="${i}"><a href="#${id}"><span class="n">PIN ${String(i + 1).padStart(2, '0')}</span><span class="t">${t}</span><span class="d">${d}</span></a></li>`).join('');
const pinEls = $$('#pins li');

/* ------------------------------------------------------------ chip */
const cv = $('#chip');
const gl = !!(window.Chip && Chip.init && Chip.init(cv));
if (!gl) $('#chipwrap').innerHTML = `<div class="nogl"><div><b>${esc(S.name)}</b><span>${esc(S.part)}</span></div></div>`;

const svg = $('#leads');
svg.innerHTML = S.pins.map(() => '<g><path/><circle r="3.2"/></g>').join('');
const paths = $$('#leads path'), dots = $$('#leads circle'), groups = $$('#leads g');

function setHover(i) {
  pinEls.forEach((el, k) => el.classList.toggle('on', k === i));
  groups.forEach((g, k) => g.classList.toggle('on', k === i));
  if (gl) Chip.hover(i);
}
pinEls.forEach((el, i) => {
  el.addEventListener('pointerenter', () => setHover(i));
  el.addEventListener('pointerleave', () => setHover(-1));
  el.querySelector('a').addEventListener('focus', () => setHover(i));
  el.querySelector('a').addEventListener('blur', () => setHover(-1));
});
if (gl) {
  Chip.on('hover', setHover);
  Chip.on('click', i => { location.hash = IDS[i]; });
}

/* labels + leader lines, laid out like a datasheet pinout */
function layout() {
  if (!gl || innerWidth <= 900) { pinEls.forEach(el => { el.style.transform = ''; }); return; }
  const c = Chip.center(), W = innerWidth, H = innerHeight;
  const sp = Math.min(150, H * .17);
  pinEls.forEach((el, i) => {
    const k = i % 3, left = i < 3, w = el.offsetWidth, t = el.querySelector('.t');
    const ty = c.y + (k - 1) * sp;
    const y = ty - (t.offsetTop + t.offsetHeight / 2);
    const x = left ? Math.max(40, W * .26 - w) : Math.min(W - w - 32, W * .74);
    el.style.transform = `translate(${x}px,${y}px)`;
    el.dataset.ax = left ? x + w + 18 : x - 18;
    el.dataset.ay = ty;
  });
}
function leads() {
  if (!gl || innerWidth <= 900 || body.classList.contains('open')) return;
  const r = cv.getBoundingClientRect();
  S.pins.forEach((_, i) => {
    const p = Chip.pinScreen(i); if (!p) return;
    const px = p.x + r.left, py = p.y + r.top, el = pinEls[i];
    const ax = +el.dataset.ax, ay = +el.dataset.ay, left = i < 3;
    const ex = left ? Math.max(ax + 10, Math.min(px - 34, ax + 90)) : Math.min(ax - 10, Math.max(px + 34, ax - 90));
    paths[i].setAttribute('d', `M${ax} ${ay}H${ex}L${px} ${py}`);
    dots[i].setAttribute('cx', px); dots[i].setAttribute('cy', py);
  });
}
if (gl) Chip.on('frame', leads);
addEventListener('resize', layout);
layout();
if (document.fonts) document.fonts.ready.then(layout);

/* ------------------------------------------------------------ themes */
function theme(t, quiet) {
  root.dataset.pkg = t;
  try { localStorage.setItem('ks-theme', t); } catch (e) {}
  $$('.themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  if (gl) Chip.setTheme(t, quiet);
  if (live) live.recolor();
}
$$('.themes button').forEach(b => b.addEventListener('click', () => theme(b.dataset.t)));

/* ------------------------------------------------------------ media */
function frame(f, num) {
  const isV = f.type === 'video' || /\.(mp4|webm)$/i.test(f.src);
  return `<figure><div class="frame" data-src="${esc(f.src)}" data-v="${isV ? 1 : ''}" ${f.ratio ? `style="--r:${esc(f.ratio)}"` : ''}>
    <div class="ph"><div>${isV ? 'Video' : 'Image'} to be added<code>${esc(f.src)}</code></div></div></div>
    <figcaption><b>Fig. ${num}.</b>${f.caption || ''}</figcaption></figure>`;
}
function hydrate(scope) {
  for (const f of $$('.frame[data-src]', scope)) {
    const src = f.dataset.src;
    if (f.dataset.v) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: !RM, controls: RM, preload: 'metadata' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.addEventListener('loadeddata', () => { f.innerHTML = ''; f.append(v); if (!RM) v.play().catch(() => {}); }, { once: true });
      v.src = src;
    } else {
      const i = new Image(); i.alt = ''; i.decoding = 'async';
      i.onload = () => { f.innerHTML = ''; f.append(i); };
      i.src = src;
    }
  }
}
const tableHTML = (tb, n, wrap) => `<div class="tab${wrap ? ' wrap' : ''}"><div class="cap"><b>Table ${ROMAN[n - 1]}</b>${tb.caption || ''}</div>
  <table><thead><tr>${tb.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${tb.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const meta = (l, r) => `<div class="meta"><em>${l}</em><span>${r}</span></div>`;

/* ------------------------------------------------------------ sections, typeset as a paper */
function render(id) {
  const n = IDS.indexOf(id) + 1, title = S.pins[n - 1][1];
  let fig = 1, tab = 0, eqn = 0, h = `<h1><span class="no">${n}</span>${title}</h1>`;
  const F = f => frame(f, ++fig), Tb = (t, w) => tableHTML(t, ++tab, w);
  const sub = (k, t) => `<h2 id="${id}-${k}"><span class="no">${n}.${k}</span>${t}</h2>`;

  if (id === 'about') {
    const a = D.about;
    h += `<figure class="bio"><div class="frame" data-src="${esc(a.portrait.src)}"><div class="ph"><div>Portrait<code>${esc(a.portrait.src)}</code></div></div></div>
      <figcaption><b>Fig. ${++fig}.</b>${a.portrait.caption}</figcaption></figure>`;
    h += `<p class="abstract"><b>Abstract</b>—${a.abstract}</p>`;
    h += `<p class="abstract"><b>Index Terms</b>—${a.terms}.</p><div class="clear"></div>`;
    h += sub(1, 'Education');
    h += Tb({ caption: 'Degree', head: ['Institution', 'Degree', 'Expected', 'GPA'], rows: a.education });
    h += `<p><em>Relevant coursework.</em> ${a.coursework}</p>`;
  }
  if (id === 'experience') {
    D.experience.forEach((x, k) => {
      h += sub(k + 1, x.org) + meta(x.role, `${x.where} · ${x.when}`) + list(x.items);
      if (x.table) h += Tb(x.table);
      if (x.figures && x.figures.length) h += `<div class="figs">${x.figures.map(F).join('')}</div>`;
    });
  }
  if (id === 'research') {
    const r = D.research;
    h += sub(1, r.org) + meta(r.role, `${r.where} · ${r.when}`) + list(r.items);
    if (r.figures) h += `<div class="figs">${r.figures.map(F).join('')}</div>`;
    h += sub(2, 'Publications') + `<ol class="refs">${r.publications.map((p, i) => `<li><span>[${i + 1}]</span><span>${p}</span></li>`).join('')}</ol>`;
  }
  if (id === 'projects') {
    h += `<ol class="toc">${D.projects.map((p, k) => `<li><a href="#projects-${k + 1}" data-jump>${n}.${k + 1}&ensp;${p.title}</a><span class="dots"></span><span>${p.meta.split('·')[1] ? p.meta.split('·')[1].trim() : ''}</span></li>`).join('')}</ol>`;
    D.projects.forEach((p, k) => {
      h += sub(k + 1, p.title) + `<div class="meta"><span>${p.meta}</span></div><p>${p.abstract}</p>`;
      if (p.equation) h += `<div class="eq"><span class="m">${p.equation}</span><span>(${++eqn})</span></div>`;
      if (p.items) h += list(p.items);
      if (p.table) h += Tb(p.table);
      if (p.live) h += `<figure class="live"><div class="frame"><canvas id="live" aria-label="Interactive wave simulation"></canvas></div>
        <div class="ctl" role="group" aria-label="Initial condition"><button type="button" data-p="two" aria-pressed="true">Two sources</button><button type="button" data-p="slit" aria-pressed="false">Double slit</button><button type="button" data-p="free" aria-pressed="false">Free field</button><button type="button" data-p="reset">Reset</button></div>
        <figcaption><b>Fig. ${++fig}.</b>A two-dimensional analogue of Eq. (${eqn || 1}), integrated live in your browser on a <span id="live-n"></span> grid with a five-point stencil and absorbing borders. Click or drag inside the frame to excite the field.</figcaption></figure>`;
      if (p.figures && p.figures.length) h += `<div class="figs">${p.figures.map(F).join('')}</div>`;
      if (p.links && p.links.length) h += `<p>${p.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`).join(' &ensp; ')}</p>`;
    });
  }
  if (id === 'skills') {
    h += `<p>Tools and methods I have used in coursework, research and industry.</p>`;
    h += Tb({ caption: 'Technical skills', head: ['Area', 'Tools and languages'], rows: D.skills }, true);
  }
  if (id === 'contact') {
    h += `<p>${D.contact.text}</p>
      <button type="button" class="mail" id="mail">${esc(S.email)} <span>click to copy</span></button>
      <div class="contact-row">${[['Email', 'mailto:' + S.email], ...S.links, ['CV (PDF)', S.cv]].map(([t, u]) => `<a href="${esc(u)}" ${/^http/.test(u) ? 'target="_blank" rel="noopener"' : ''}>${t} ↗</a>`).join('')}</div>`;
  }
  const prev = n > 1 ? `<a href="#${IDS[n - 2]}">← ${n - 1}&ensp;${S.pins[n - 2][1]}</a>` : `<a href="#" data-home>← Figure 1</a>`;
  const next = n < IDS.length ? `<a href="#${IDS[n]}">${n + 1}&ensp;${S.pins[n][1]} →</a>` : `<a href="#" data-home>Figure 1 →</a>`;
  h += `<nav class="pager">${prev}<span class="pg">— ${n} —</span>${next}</nav>`;
  return h;
}

/* ------------------------------------------------------------ routing */
const sheet = $('#sheet'), paper = $('#paper');
let current = null;
function open(id) {
  if (live) { live.stop(); live = null; }
  current = id;
  const n = IDS.indexOf(id);
  paper.innerHTML = render(id);
  [...paper.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14)));
  $('#rh-l').textContent = `${n + 1} ${S.pins[n][1]}`;
  hydrate(paper);
  sheet.scrollTop = 0;
  body.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  if (gl) Chip.select(n);
  setHover(-1);
  const lc = $('#live', paper); if (lc) live = wave(lc);
  const m = $('#mail', paper);
  if (m) m.addEventListener('click', async () => { try { await navigator.clipboard.writeText(S.email); toast('Copied to clipboard'); } catch (e) { toast(S.email); } });
  $$('[data-jump]', paper).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) sheet.scrollTo({ top: t.offsetTop - 80, behavior: RM ? 'auto' : 'smooth' }); }));
  setTimeout(() => sheet.focus({ preventScroll: true }), 50);
}
function close() {
  current = null;
  body.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true');
  if (gl) Chip.select(-1);
  setTimeout(() => { if (!current && live) { live.stop(); live = null; } }, 900);
  layout();
}
function route() {
  const id = location.hash.slice(1);
  if (IDS.includes(id)) open(id); else if (current) close();
}
function home(e) {
  if (e) e.preventDefault();
  if (!location.hash) return close();
  try { history.pushState(null, '', location.pathname + location.search); route(); }
  catch (err) { location.hash = ''; }
}
addEventListener('hashchange', route);
addEventListener('popstate', route);
document.addEventListener('click', e => { if (e.target.closest('[data-home]')) home(e); });
$('#close').addEventListener('click', home);
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  if (e.key === 'Escape' && current) home();
  if (/^[1-6]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) location.hash = IDS[+e.key - 1];
});
theme(root.dataset.pkg || 'ceramic', true);
route();

let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }

/* ------------------------------------------------------------ live FDTD figure */
function wave(cv) {
  const ctx = cv.getContext('2d'), off = document.createElement('canvas'), oc = off.getContext('2d');
  let NX, NY, u0, u1, u2, wall, damp, img, src = [], step = 0, preset = 'two', lut, WC, raf, run = true;
  const C2 = .24;
  const hex = h => { h = h.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const v = parseInt(h, 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  function recolor() {
    const cs = getComputedStyle(root), bg = hex(cs.getPropertyValue('--sheet')), a = hex(cs.getPropertyValue('--acc')), b = hex(cs.getPropertyValue('--acc2')), ink = hex(cs.getPropertyValue('--ink'));
    lut = new Uint8ClampedArray(257 * 3);
    for (let i = 0; i <= 256; i++) { const v = i / 128 - 1; lut.set(v > 0 ? mix(bg, a, Math.pow(v, .75)) : mix(bg, b, Math.pow(-v, .75)), i * 3); }
    WC = mix(bg, ink, .8);
  }
  function setup() {
    const w = cv.clientWidth || 700, h = cv.clientHeight || 300;
    NX = w < 560 ? 180 : 260; NY = Math.max(60, Math.round(NX * h / w));
    const N = NX * NY;
    u0 = new Float32Array(N); u1 = new Float32Array(N); u2 = new Float32Array(N); wall = new Uint8Array(N); damp = new Float32Array(N);
    const B = 18;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const e = Math.min(x, y, NX - 1 - x, NY - 1 - y); damp[y * NX + x] = e >= B ? .9996 : .9996 - .1 * Math.pow((B - e) / B, 2); }
    off.width = NX; off.height = NY; img = oc.createImageData(NX, NY);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
    const ln = document.getElementById('live-n'); if (ln) ln.textContent = `${NX} × ${NY}`;
    load(preset);
  }
  function load(p) {
    preset = p; u0.fill(0); u1.fill(0); u2.fill(0); wall.fill(0); src = []; step = 0;
    const cy = NY >> 1;
    if (p === 'two') src = [{ x: Math.round(NX * .42), y: cy, w: .3 }, { x: Math.round(NX * .58), y: cy, w: .3 }];
    if (p === 'slit') {
      const wx = Math.round(NX * .36), g = Math.max(2, Math.round(NY * .04)), sep = Math.round(NY * .13);
      for (let y = 0; y < NY; y++) { wall[y * NX + wx] = 1; wall[y * NX + wx + 1] = 1; }
      for (const c of [cy - sep, cy + sep]) for (let y = c - g; y <= c + g; y++) { wall[y * NX + wx] = 0; wall[y * NX + wx + 1] = 0; }
      for (let y = 20; y < NY - 20; y += 2) src.push({ x: 22, y, w: .28, a: .3 });
    }
    $$('.live [data-p]').forEach(b => { if (b.dataset.p !== 'reset') b.setAttribute('aria-pressed', b.dataset.p === p); });
  }
  function poke(gx, gy, amp) {
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const X = gx + x, Y = gy + y; if (X < 1 || Y < 1 || X >= NX - 1 || Y >= NY - 1) continue;
      const v = amp * Math.exp(-(x * x + y * y) / 9); u1[Y * NX + X] += v; u0[Y * NX + X] += v;
    }
  }
  function sim() {
    for (const s of src) u1[s.y * NX + s.x] = Math.sin(step * s.w) * (s.a || 1) * 1.5;
    for (let y = 1; y < NY - 1; y++) {
      let i = y * NX + 1;
      for (let x = 1; x < NX - 1; x++, i++) {
        if (wall[i]) { u2[i] = 0; continue; }
        u2[i] = (2 * u1[i] - u0[i] + C2 * (u1[i - 1] + u1[i + 1] + u1[i - NX] + u1[i + NX] - 4 * u1[i])) * damp[i];
      }
    }
    const t = u0; u0 = u1; u1 = u2; u2 = t; step++;
  }
  function draw() {
    const d = img.data, N = NX * NY;
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      if (wall[i]) { d[j] = WC[0]; d[j + 1] = WC[1]; d[j + 2] = WC[2]; continue; }
      let v = u1[i] * 1.3; v = v > 1 ? 1 : v < -1 ? -1 : v;
      const l = (((v + 1) * 128) | 0) * 3; d[j] = lut[l]; d[j + 1] = lut[l + 1]; d[j + 2] = lut[l + 2];
    }
    oc.putImageData(img, 0, 0);
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 0, 0, cv.width, cv.height);
  }
  let drag = false;
  const g = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * NX), Math.round((e.clientY - r.top) / r.height * NY)]; };
  cv.addEventListener('pointerdown', e => { drag = true; cv.setPointerCapture(e.pointerId); poke(...g(e), 2.2); });
  cv.addEventListener('pointermove', e => { if (drag) poke(...g(e), .6); });
  cv.addEventListener('pointerup', () => { drag = false; });
  cv.addEventListener('pointercancel', () => { drag = false; });
  $$('.live [data-p]').forEach(b => b.addEventListener('click', () => load(b.dataset.p === 'reset' ? preset : b.dataset.p)));
  recolor(); setup();
  const ro = new ResizeObserver(() => { const n = cv.clientWidth < 560 ? 180 : 260; if (n !== NX) setup(); });
  ro.observe(cv);
  let vis = true;
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(cv);
  const loop = () => {
    if (!run) return;
    raf = requestAnimationFrame(loop);
    if (!vis) return;
    if (RM) { if (step < 500) for (let k = 0; k < 500; k++) sim(); } else { sim(); sim(); }
    draw();
  };
  loop();
  return { stop() { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); }, recolor };
}
})();
