(() => {
'use strict';
const S = window.SITE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
if (FINE) root.classList.add('fine');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

/* ------------------------------------------------------------------ colors */
const C = {};
const hex = h => { h = h.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function readColors() {
  const cs = getComputedStyle(root);
  for (const k of ['bg', 'bg2', 'ink', 'dim', 'acc', 'acc2', 'acc3']) C[k] = hex(cs.getPropertyValue('--' + k));
  C.light = root.dataset.skin === 'mask';
}
readColors();
const skinHooks = [];

/* ------------------------------------------------------------------ media */
function media(m, cls = '') {
  const isV = m.type === 'video';
  return `<figure class="media ${cls}" style="--ratio:${esc(m.ratio || '16/9')}" data-src="${esc(m.src)}" data-type="${isV ? 'video' : 'image'}" data-label="${esc(m.label || '')}">
    <div class="ph"><div><div class="ph-i ${isV ? 'vid' : 'img'}"></div><b>${esc(m.label || (isV ? 'Video' : 'Image'))}</b>
    <code>${esc(m.src)}</code><small>${isV ? 'drop an .mp4 / .webm here' : 'drop an image here'} · ${esc(m.ratio || '16/9')}</small></div></div></figure>`;
}
function hydrate(scope = document) {
  for (const f of $$('.media[data-src]:not(.hy)', scope)) {
    f.classList.add('hy');
    const src = f.dataset.src, label = f.dataset.label;
    if (f.dataset.type === 'video') {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: !RM, preload: 'metadata' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      if (RM) v.controls = true;
      v.addEventListener('loadeddata', () => { f.querySelector('.ph')?.remove(); f.prepend(v); if (!RM) v.play().catch(() => {}); }, { once: true });
      v.src = src;
    } else {
      const i = new Image();
      i.alt = label; i.decoding = 'async';
      i.onload = () => { f.querySelector('.ph')?.remove(); f.prepend(i); };
      i.src = src;
    }
  }
}

/* ------------------------------------------------------------------ render content */
$('#hero-blurb').textContent = S.blurb;
$('#ticker').innerHTML = (() => {
  const words = ['RTL → GDSII', 'Static timing analysis', 'CUDA', 'Clock tree synthesis', 'RISC-V', 'Place & route', 'DFT scan', 'Nsight Compute', 'Verilog', 'Computer architecture', 'DRC signoff', 'GPU kernels', 'Floorplanning', 'ECO'];
  const s = words.map(w => `<span>${esc(w)}</span>`).join('');
  return s + s;
})();

$('#portrait').innerHTML = media(S.about.portrait);
$('#about-p').innerHTML = S.about.paragraphs.map(p => `<p>${esc(p)}</p>`).join('');
{
  const e = S.about.education;
  $('#edu').innerHTML = `<h3>${esc(e.school)}</h3>
    <div class="row"><span>${esc(e.degree)}</span><span>${esc(e.when)}</span></div>
    <div class="row"><span>GPA</span><span class="gpa">${esc(e.gpa)}</span></div>
    <div class="chips">${e.coursework.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>`;
}
$('#stats').innerHTML = S.stats.map((s, i) => `<div class="stat reveal" style="--d:${i * .08}s">
  <div class="n"><span data-count="${s.value}" data-dec="${s.decimals || 0}">0</span><small>${esc(s.suffix || '')}</small></div><p>${esc(s.label)}</p></div>`).join('');

$('#xp').innerHTML = S.experience.map(x => `<article class="xp reveal">
  <div class="xp-top"><div><h3>${esc(x.role)}</h3><div class="org">${esc(x.org)}</div></div>
  <div class="when">${esc(x.when)}<br>${esc(x.where)}</div></div>
  <div class="xp-g">
    <ul>${x.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
    <div>
      <div class="metrics">${x.metrics.map(([k, v]) => `<div class="metric"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>
      ${(x.media || []).map(m => media(m)).join('')}
      <div class="chips">${x.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
    </div>
  </div></article>`).join('');

$('#ip').innerHTML = S.projects.map((p, i) => `<article class="ip reveal${p.featured ? ' feat' : ''}" style="--d:${(i % 2) * .1}s" data-i="${i}" tabindex="0" role="button" aria-label="Open datasheet: ${esc(p.title)}">
  <div class="ip-in">
    <div class="ip-vis"><canvas data-vis="${esc(p.visual)}"></canvas><span class="ip-pn">${esc(p.part)}</span></div>
    <div class="ip-body">
      <div class="ip-k"><span>${esc(p.kind)}</span><span>${esc(p.when)}</span></div>
      <h3>${esc(p.title)}</h3>
      ${p.featured ? `<div class="ip-specs">${p.specs.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>` : ''}
      <p>${esc(p.summary)}</p>
      <div class="chips">${p.stack.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      <span class="ip-open">Open datasheet <i>→</i></span>
    </div>
  </div></article>`).join('');
// optional cover image per project: assets/img/<id>-cover.jpg replaces the generated art
S.projects.forEach((p, i) => {
  const img = new Image();
  img.onload = () => { img.alt = ''; $(`.ip[data-i="${i}"] .ip-vis`).prepend(img); $(`.ip[data-i="${i}"] .ip-vis canvas`).style.opacity = 0; };
  img.src = `assets/img/${p.id}-cover.jpg`;
});

const ANG = { eda: '45deg', lang: '-45deg', flow: '90deg', gpu: '0deg', misc: '135deg' };
const COL = { eda: 'var(--acc)', lang: 'var(--acc2)', flow: 'var(--acc3)', gpu: 'var(--acc2)', misc: 'var(--dim)' };
$('#fp').innerHTML = S.skills.map(b => {
  const pins = Array.from({ length: 4 }, (_, k) => {
    const side = k % 4, pos = 18 + ((k * 37 + b.id.length * 13) % 64);
    return `<i class="pin" style="${['top:-4px;left:' + pos + '%', 'bottom:-4px;left:' + pos + '%', 'left:-4px;top:' + pos + '%', 'right:-4px;top:' + pos + '%'][side]}"></i>`;
  }).join('');
  return `<div class="blk" style="grid-area:${b.area};--c:${COL[b.area] || 'var(--acc)'};--ang:${ANG[b.area] || '45deg'}">
    <span class="bn">${esc(b.id)} <em>(${esc(b.name)})</em></span>${pins}
    <div class="chips">${b.items.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>`;
}).join('');

$('#mail-t').textContent = S.email;
$('#tlinks').innerHTML = [{ label: 'Email', href: 'mailto:' + S.email }, ...S.links].map(l =>
  `<a class="btn mag" href="${esc(l.href)}" ${/^https?:/.test(l.href) ? 'target="_blank" rel="noopener"' : ''}>${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join('');
$('#yr').textContent = new Date().getFullYear();
hydrate();

/* ------------------------------------------------------------------ boot */
{
  const boot = $('#boot');
  let seen = false;
  try { seen = sessionStorage.getItem('ks-boot') === '1'; sessionStorage.setItem('ks-boot', '1'); } catch (e) {}
  const finish = () => {
    if (boot.classList.contains('done')) return;
    boot.classList.add('done');
    setTimeout(() => boot.classList.add('gone'), 950);
    document.dispatchEvent(new Event('booted'));
  };
  if (RM || seen) { boot.classList.add('gone'); setTimeout(() => document.dispatchEvent(new Event('booted')), 50); }
  else {
    const L = [
      '[ 0.000] POR deasserted, reset released',
      '[ 0.012] PLL lock ............... <b>OK</b>  200.00 MHz',
      '[ 0.031] scan chains ............ <b>OK</b>  0 violations',
      '[ 0.047] DRC / LVS .............. <b>OK</b>  clean',
      '[ 0.066] setup WNS .............. <b>OK</b>  +0.012 ns',
      '[ 0.078] CUDA device 0 .......... <b>OK</b>  sm_80',
      '[ 0.091] mount /krish_singh.gds',
      '[ 0.104] <em>boot complete. hello, world.</em>'
    ];
    const log = $('#boot-log'), fill = $('#boot-fill'), pct = $('#boot-pct');
    let k = 0;
    const tick = () => {
      if (boot.classList.contains('done')) return;
      log.innerHTML += (k ? '\n' : '') + L[k];
      k++;
      const p = Math.round(k / L.length * 100);
      fill.style.width = p + '%'; pct.textContent = p + '%';
      if (k < L.length) setTimeout(tick, 120 + Math.random() * 90); else setTimeout(finish, 420);
    };
    setTimeout(tick, 200);
    boot.addEventListener('click', finish);
    addEventListener('keydown', finish, { once: true });
  }
}

/* ------------------------------------------------------------------ scramble + typer */
const GLY = '01<>/[]{}#$%&*+=?ABCDEFXZ';
function scramble(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const txt = el.dataset.t || (el.dataset.t = el.textContent);
  if (RM) return;
  const n = txt.length, t0 = performance.now(), dur = 500 + n * 45;
  const f = now => {
    const p = clamp((now - t0) / dur, 0, 1);
    let out = '';
    for (let i = 0; i < n; i++) {
      const rev = p * (n + 4) - 4 > i;
      out += rev || txt[i] === ' ' ? txt[i] : GLY[(Math.random() * GLY.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(f); else el.textContent = txt;
  };
  requestAnimationFrame(f);
}
for (const el of $$('[data-scramble]')) el.dataset.t = el.textContent;

function typer() {
  const el = $('#typer'), R = S.roles;
  if (RM) { el.textContent = R.join(' · '); return; }
  let r = 0, i = 0, del = false;
  const step = () => {
    const w = R[r];
    if (!del) { i++; el.textContent = w.slice(0, i); if (i === w.length) { del = true; return setTimeout(step, 1700); } return setTimeout(step, 55 + Math.random() * 40); }
    i--; el.textContent = w.slice(0, i);
    if (i === 0) { del = false; r = (r + 1) % R.length; return setTimeout(step, 300); }
    setTimeout(step, 28);
  };
  step();
}
document.addEventListener('booted', () => { $$('#hero [data-scramble]').forEach((e, i) => setTimeout(() => scramble(e), i * 180)); typer(); }, { once: true });

/* ------------------------------------------------------------------ reveal / counters */
const countUp = el => {
  const to = +el.dataset.count, dec = +el.dataset.dec, t0 = performance.now(), D = 1700;
  if (RM) { el.textContent = to.toFixed(dec); return; }
  const f = now => { const p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(2, -10 * p); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const revealObs = new IntersectionObserver(es => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    const t = e.target;
    t.classList.add('in');
    $$('[data-scramble]', t).forEach(scramble);
    if (t.matches('[data-scramble]')) scramble(t);
    $$('[data-count]', t).forEach(countUp);
    revealObs.unobserve(t);
  }
}, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
$$('.reveal, .sec-h, .tape-h [data-scramble]').forEach(el => revealObs.observe(el));

/* ------------------------------------------------------------------ nav, rail, scroll */
const SECS = [
  ['hero', 'PKG', 'Package', 'var(--dim)', '0deg'], ['about', 'M1', 'About', 'var(--acc2)', '45deg'], ['experience', 'M2', 'Experience', 'var(--acc)', '-45deg'],
  ['projects', 'M3', 'Projects', 'var(--acc3)', '90deg'], ['lab', 'M4', 'Lab', 'var(--acc2)', '0deg'], ['skills', 'M5', 'Skills', 'var(--acc)', '135deg'], ['contact', 'PAD', 'Contact', 'var(--ink)', '45deg']
];
$('#rail-list').innerHTML = SECS.map(([id, l, n, c, a]) => `<li><a href="#${id === 'hero' ? 'top' : id}" data-s="${id}"><i class="sw" style="--c:${c};--ang:${a}"></i>${l}<span class="nm">&nbsp;· ${n}</span></a></li>`).join('');
const nav = $('#nav'), rail = $('#rail'), railFill = $('#rail-fill'), hero = $('#hero');
let lastY = scrollY;
const secObs = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) {
    const id = e.target.id;
    $$('#rail a').forEach(a => a.classList.toggle('on', a.dataset.s === id));
    $$('#links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
SECS.forEach(([id]) => secObs.observe(document.getElementById(id)));

const bus = $('#bus'), busFill = $('#bus-fill'), busPkt = $('#bus-pkt');
function onScroll() {
  const y = scrollY, vh = innerHeight;
  nav.classList.toggle('solid', y > 20);
  nav.classList.toggle('hide', y > vh * .9 && y > lastY && !root.classList.contains('menu-open'));
  lastY = y;
  rail.classList.toggle('vis', y > vh * .6);
  railFill.style.width = (y / Math.max(1, document.body.scrollHeight - vh) * 100) + '%';
  hero.style.setProperty('--p', clamp(y / vh, 0, 1).toFixed(3));
  const r = bus.getBoundingClientRect(), mid = vh * .55;
  const p = clamp((mid - r.top) / r.height, 0, 1);
  busFill.style.height = p * 100 + '%'; busPkt.style.top = p * 100 + '%';
  for (const x of $$('.xp', bus)) x.classList.toggle('lit', x.getBoundingClientRect().top + 40 < mid);
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
onScroll();

$('#menu').addEventListener('click', () => { const o = root.classList.toggle('menu-open'); $('#menu').setAttribute('aria-expanded', o); });
$$('#links a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu-open'); $('#menu').setAttribute('aria-expanded', false); }));

// live readouts
if (!RM) setInterval(() => {
  $('#clk').textContent = (200 + (Math.random() - .5) * .06).toFixed(2) + ' MHz';
  const t = $('#temp'); t.textContent = (parseFloat(t.textContent) + (Math.random() - .48) * .3).toFixed(1);
}, 900);

/* ------------------------------------------------------------------ skins */
const SKINS = [['die', 'Die shot'], ['scope', 'Oscilloscope'], ['thermal', 'Thermal'], ['mask', 'Photomask']];
const skinName = () => (SKINS.find(s => s[0] === root.dataset.skin) || SKINS[0])[1];
$('#skin-name').textContent = skinName();
$('#skin').addEventListener('click', () => {
  const i = SKINS.findIndex(s => s[0] === root.dataset.skin);
  const next = SKINS[(i + 1) % SKINS.length][0];
  const apply = () => {
    root.dataset.skin = next;
    try { localStorage.setItem('ks-skin', next); } catch (e) {}
    $('#skin-name').textContent = skinName();
    readColors(); skinHooks.forEach(f => f());
  };
  if (document.startViewTransition && !RM) document.startViewTransition(apply);
  else apply();
  toast('Theme: ' + skinName());
});
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); }

/* ------------------------------------------------------------------ cursor + magnets */
if (FINE && !RM) {
  const xh = $('#xh'), H = $('.xh-h'), V = $('.xh-v'), ring = $('.xh-ring'), rd = $('.xh-read');
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; xh.classList.toggle('hot', !!e.target.closest('a,button,.ip,.lab-cv')); }, { passive: true });
  const loop = () => {
    rx += (mx - rx) * .22; ry += (my - ry) * .22;
    H.style.transform = `translateY(${my}px)`; V.style.transform = `translateX(${mx}px)`;
    ring.style.transform = `translate(${rx}px,${ry}px) scale(${xh.classList.contains('hot') ? 1 : .4})`;
    rd.style.transform = `translate(${mx > innerWidth - 190 ? mx - rd.offsetWidth - 14 : mx + 14}px,${my + 14}px)`;
    rd.textContent = `x ${(mx * .5).toFixed(1)}  y ${((my + scrollY) * .5).toFixed(1)} µm`;
    requestAnimationFrame(loop);
  };
  loop();
  for (const m of $$('.mag')) {
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    m.addEventListener('pointerleave', () => { m.style.transform = ''; });
  }
}

/* ------------------------------------------------------------------ canvas helpers */
function fit(cv) {
  const d = DPR(), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
  return { ctx, w, h, d };
}
const visible = new WeakMap();
const visObs = new IntersectionObserver(es => es.forEach(e => visible.set(e.target, e.isIntersecting)), { rootMargin: '80px' });

/* ------------------------------------------------------------------ hero: routed die */
{
  const cv = $('#hero-cv'), ctx = cv.getContext('2d');
  const dimL = document.createElement('canvas'), brL = document.createElement('canvas'), mk = document.createElement('canvas');
  const G = 22;
  let W, H, d, traces = [], macros = [], pk = [], rings = [], mouse = { x: -1e4, y: -1e4, on: false };
  const ri = n => (Math.random() * n) | 0;
  const MAC = ['SRAM 64K', 'PLL', 'ADC', 'L2 $', 'TENSOR', 'SM 0', 'SM 1', 'NoC', 'DDR PHY', 'ALU'];

  function gen() {
    const cols = Math.floor(W / G), rows = Math.floor(H / G), occ = new Uint8Array(cols * rows);
    macros = []; traces = [];
    const nm = clamp(Math.round(cols * rows / 260), 3, 9);
    for (let k = 0, tries = 0; k < nm && tries < 200; tries++) {
      const mw = 4 + ri(6), mh = 3 + ri(5), mx = ri(cols - mw), my = ri(rows - mh);
      let bad = false;
      for (let y = my - 1; y <= my + mh && !bad; y++) for (let x = mx - 1; x <= mx + mw; x++) if (occ[y * cols + x]) { bad = true; break; }
      if (bad) continue;
      for (let y = my; y < my + mh; y++) for (let x = mx; x < mx + mw; x++) occ[y * cols + x] = 1;
      macros.push({ x: mx * G, y: my * G, w: mw * G, h: mh * G, n: MAC[ri(MAC.length)] }); k++;
    }
    const target = Math.round(cols * rows / 12);
    for (let k = 0; k < target * 4 && traces.length < target; k++) {
      let cx = ri(cols), cy = ri(rows);
      if (occ[cy * cols + cx]) continue;
      occ[cy * cols + cx] = 1;
      const pts = [[cx, cy]];
      let hz = Math.random() < .5, segs = 2 + ri(4);
      for (let s = 0; s < segs; s++) {
        const len = 2 + ri(9), dir = Math.random() < .5 ? -1 : 1;
        let moved = 0;
        for (let st = 0; st < len; st++) {
          const nx = cx + (hz ? dir : 0), ny = cy + (hz ? 0 : dir);
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || occ[ny * cols + nx]) break;
          occ[ny * cols + nx] = 1; cx = nx; cy = ny; moved++;
        }
        if (moved) pts.push([cx, cy]);
        hz = !hz;
        if (moved < len) break;
      }
      if (pts.length < 2) continue;
      const P = pts.map(([x, y]) => [x * G + G / 2, y * G + G / 2]);
      const cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]));
      if (cum[cum.length - 1] < G * 4) continue;
      traces.push({ P, cum, len: cum[cum.length - 1] });
    }
  }
  function paint(c, bright) {
    c.width = W * d; c.height = H * d;
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    if (!bright) {
      x.fillStyle = rgba(C.ink, C.light ? .12 : .07);
      for (let gy = G / 2; gy < H; gy += G) for (let gx = G / 2; gx < W; gx += G) x.fillRect(gx - .5, gy - .5, 1, 1);
    }
    for (const m of macros) {
      x.save();
      x.beginPath(); x.rect(m.x + .5, m.y + .5, m.w - 1, m.h - 1); x.clip();
      x.strokeStyle = rgba(C.acc2, bright ? .35 : .07); x.lineWidth = 1;
      x.beginPath(); for (let k = -m.h; k < m.w; k += 7) { x.moveTo(m.x + k, m.y + m.h); x.lineTo(m.x + k + m.h, m.y); } x.stroke();
      x.restore();
      x.strokeStyle = rgba(C.acc2, bright ? .95 : .22); x.lineWidth = 1.2;
      x.strokeRect(m.x + .5, m.y + .5, m.w - 1, m.h - 1);
      x.fillStyle = rgba(bright ? C.acc2 : C.dim, bright ? 1 : .5); x.font = '10px "JetBrains Mono", monospace';
      x.fillText(m.n, m.x + 6, m.y + 14);
    }
    x.lineWidth = bright ? 1.6 : 1; x.lineJoin = 'miter';
    x.strokeStyle = rgba(C.acc, bright ? .95 : (C.light ? .28 : .17));
    x.beginPath();
    for (const t of traces) { x.moveTo(t.P[0][0], t.P[0][1]); for (let i = 1; i < t.P.length; i++) x.lineTo(t.P[i][0], t.P[i][1]); }
    x.stroke();
    x.fillStyle = rgba(C.acc, bright ? 1 : .35);
    for (const t of traces) for (const p of [t.P[0], t.P[t.P.length - 1]]) x.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5);
  }
  function build() {
    d = DPR(); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d; mk.width = W * d; mk.height = H * d;
    gen(); paint(dimL, false); paint(brL, true); pk = [];
  }
  skinHooks.push(() => { paint(dimL, false); paint(brL, true); });
  const at = (t, s) => {
    s = clamp(s, 0, t.len);
    let i = 1; while (i < t.cum.length - 1 && t.cum[i] < s) i++;
    const a = t.P[i - 1], b = t.P[i], seg = t.cum[i] - t.cum[i - 1] || 1, f = (s - t.cum[i - 1]) / seg;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const spawn = (t, fast) => pk.push({ t, s: 0, v: (fast ? 4 : 1.4) + Math.random() * 2.4, tail: 40 + Math.random() * 70, c: Math.random() < .7 ? 'acc' : 'acc2' });

  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top, on: true }; });
  hero.addEventListener('pointerleave', () => { mouse.on = false; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a,button')) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    rings.push({ x, y, r: 0 });
    traces.map(t => [t, Math.hypot(t.P[0][0] - x, t.P[0][1] - y)]).sort((a, b) => a[1] - b[1]).slice(0, 14).forEach(([t]) => spawn(t, true));
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(3, (now - last) / 16.67); last = now;
    if (visible.get(cv) === false) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(dimL, 0, 0);
    // probe spotlight
    let px = mouse.x, py = mouse.y;
    if (!mouse.on) { const T = now / 1000; px = W * (.5 + .34 * Math.sin(T * .31)); py = H * (.5 + .3 * Math.sin(T * .47 + 1)); }
    const R = Math.max(180, Math.min(W, H) * .28);
    const m = mk.getContext('2d');
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mk.width, mk.height); m.drawImage(brL, 0, 0);
    m.globalCompositeOperation = 'destination-in';
    const g = m.createRadialGradient(px * d, py * d, 0, px * d, py * d, R * d);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = g; m.fillRect(0, 0, mk.width, mk.height);
    ctx.drawImage(mk, 0, 0);

    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!RM && traces.length) {
      if (pk.length < Math.min(70, traces.length) && Math.random() < .55 * dt) {
        let t = traces[ri(traces.length)];
        if (Math.random() < .5) { // bias toward the probe
          let best = null, bd = 1e9;
          for (let k = 0; k < 12; k++) { const c = traces[ri(traces.length)], dd = Math.hypot(c.P[0][0] - px, c.P[0][1] - py); if (dd < bd) { bd = dd; best = c; } }
          t = best;
        }
        spawn(t);
      }
      ctx.globalCompositeOperation = C.light ? 'source-over' : 'lighter';
      ctx.lineCap = 'round';
      for (let i = pk.length - 1; i >= 0; i--) {
        const p = pk[i]; p.s += p.v * dt;
        if (p.s - p.tail > p.t.len) { pk.splice(i, 1); continue; }
        const col = C[p.c], a = Math.max(0, p.s - p.tail), b = Math.min(p.s, p.t.len);
        ctx.strokeStyle = rgba(col, .55); ctx.lineWidth = 2;
        ctx.beginPath(); const s0 = at(p.t, a); ctx.moveTo(s0[0], s0[1]);
        for (let k = 1; k < p.t.P.length; k++) if (p.t.cum[k] > a && p.t.cum[k] < b) ctx.lineTo(p.t.P[k][0], p.t.P[k][1]);
        const s1 = at(p.t, b); ctx.lineTo(s1[0], s1[1]); ctx.stroke();
        if (p.s <= p.t.len) {
          ctx.shadowColor = rgba(col, 1); ctx.shadowBlur = 12; ctx.fillStyle = rgba(C.light ? col : mix(col, [255, 255, 255], .5), 1);
          ctx.beginPath(); ctx.arc(s1[0], s1[1], 2.4, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
        }
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.r += 7 * dt; const a = 1 - r.r / 320;
        if (a <= 0) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = rgba(C.acc, a * .7); ctx.lineWidth = 1.5;
        ctx.strokeRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  build(); visObs.observe(cv);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ project mini visuals */
const LUT = n => { const a = []; for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1; a.push(rgba(v > 0 ? mix(C.bg, C.acc, Math.pow(v, .8)) : mix(C.bg, C.acc2, Math.pow(-v, .8)), 1)); } return a; };
let waveLut = LUT(33); skinHooks.push(() => { waveLut = LUT(33); });
const MN = ['ADD R1,R2,R3', 'LDW R4,R1,#2', 'AND R5,R4,x1F', 'BRz LOOP', 'STW R5,R6,#0', 'LSHF R2,R2,#1', 'XOR R3,R3,R1', 'JSR FUNC', 'LEA R0,DATA', 'NOT R7,R7', 'RSHFA R1,R1,#3', 'TRAP x25'];
const hash = i => { let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) % 997; };
const PIPE = (() => { const a = []; let s = 0; for (let i = 0; i < 600; i++) { const st = hash(i) % 4 === 0 ? 1 : 0; a.push({ s, st, m: MN[hash(i + 7) % MN.length] }); s += 1 + st; } return a; })();
const STG = ['IF', 'ID', 'EX', 'MEM', 'WB'];

const VIS = {
  wave(ctx, w, h, t) {
    const cs = w > 900 ? 10 : 8, nx = Math.ceil(w / cs), ny = Math.ceil(h / cs);
    const s1 = [w * .36, h * .5], s2 = [w * .64, h * .5], k = .085, om = t * 4.2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * cs + cs / 2, y = j * cs + cs / 2;
      const r1 = Math.hypot(x - s1[0], y - s1[1]) + 1, r2 = Math.hypot(x - s2[0], y - s2[1]) + 1;
      const v = (Math.sin(k * r1 - om) * 9 / Math.sqrt(r1) + Math.sin(k * r2 - om) * 9 / Math.sqrt(r2)) * .5;
      ctx.fillStyle = waveLut[clamp(Math.round((clamp(v, -1, 1) + 1) * 16), 0, 32)];
      ctx.fillRect(i * cs, j * cs, cs - 1, cs - 1);
    }
    ctx.fillStyle = rgba(C.ink, .9);
    for (const s of [s1, s2]) { ctx.beginPath(); ctx.arc(s[0], s[1], 3, 0, 6.283); ctx.fill(); }
  },
  mac(ctx, w, h, t) {
    ctx.fillStyle = rgba(C.bg, 1); ctx.fillRect(0, 0, w, h);
    const cols = 8, rows = 5, s = Math.min(w * .72 / cols, h * .7 / rows), ox = (w - s * cols) / 2 + s * .3, oy = (h - s * rows) / 2;
    ctx.lineWidth = 1;
    for (let i = 0; i < rows; i++) {
      const y = oy + i * s + s / 2;
      ctx.strokeStyle = rgba(C.acc, .18); ctx.beginPath(); ctx.moveTo(ox - s * .9, y); ctx.lineTo(ox + cols * s, y); ctx.stroke();
      const xx = ((t * 70 + i * 23) % (cols * s + s)) - s * .6;
      ctx.fillStyle = rgba(C.acc, .95); ctx.fillRect(ox + xx - 3, y - 3, 6, 6);
    }
    for (let j = 0; j < cols; j++) {
      const x = ox + j * s + s / 2;
      ctx.strokeStyle = rgba(C.acc2, .18); ctx.beginPath(); ctx.moveTo(x, oy - s * .6); ctx.lineTo(x, oy + rows * s); ctx.stroke();
      const yy = ((t * 55 + j * 17) % (rows * s + s)) - s * .5;
      ctx.fillStyle = rgba(C.acc2, .95); ctx.fillRect(x - 3, oy + yy - 3, 6, 6);
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const a = Math.pow(Math.max(0, Math.sin(t * 2.6 - (i + j) * .42)), 6);
      const x = ox + j * s + s * .14, y = oy + i * s + s * .14, z = s * .72;
      ctx.fillStyle = rgba(mix(C.bg, C.acc, a), 1); ctx.fillRect(x, y, z, z);
      ctx.strokeStyle = rgba(C.acc, .3 + a * .6); ctx.strokeRect(x + .5, y + .5, z - 1, z - 1);
      if (s > 34) { ctx.fillStyle = rgba(a > .5 ? C.bg : C.dim, .9); ctx.font = '9px "JetBrains Mono",monospace'; ctx.fillText('MAC', x + 5, y + 12); }
    }
    ctx.fillStyle = rgba(C.dim, 1); ctx.font = '11px "JetBrains Mono",monospace';
    ctx.fillText('act →', ox - s * .9, oy - 8); ctx.fillText('w ↓', ox + cols * s - 22, oy - 8);
  },
  pipeline(ctx, w, h, t) {
    ctx.fillStyle = rgba(C.bg, 1); ctx.fillRect(0, 0, w, h);
    const cw = Math.max(38, w / 13), rh = Math.max(20, h / 9), cyc = t * 1.4, nowX = w * .58, y0 = h * .44;
    ctx.font = '10px "JetBrains Mono",monospace'; ctx.textBaseline = 'middle';
    const first = Math.max(0, Math.floor(cyc) - 14);
    for (let i = first; i < first + 26 && i < PIPE.length; i++) {
      const I = PIPE[i], y = y0 + (I.s - cyc) * rh;
      if (y < -rh || y > h + rh) continue;
      const stages = I.st ? ['IF', 'ID', '··', 'EX', 'MEM', 'WB'] : STG;
      stages.forEach((sg, k) => {
        const x = nowX + (I.s + k - cyc) * cw;
        if (x < -cw || x > w + cw) return;
        const hot = Math.abs(x + cw / 2 - nowX) < cw / 2;
        const bub = sg === '··';
        ctx.fillStyle = bub ? rgba(C.acc3, hot ? .5 : .16) : rgba(hot ? C.acc : C.acc, hot ? .9 : .1 + k * .03);
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
        ctx.fillStyle = hot && !bub ? rgba(C.bg, 1) : rgba(bub ? C.acc3 : C.ink, .8);
        ctx.fillText(bub ? 'stall' : sg, x + 6, y + rh / 2);
      });
      const lx = nowX + (I.s - cyc) * cw - 6;
      ctx.fillStyle = rgba(C.dim, .9); ctx.textAlign = 'right'; ctx.fillText(I.m, lx, y + rh / 2); ctx.textAlign = 'left';
    }
    ctx.strokeStyle = rgba(C.acc, .8); ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(nowX, 0); ctx.lineTo(nowX, h); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = rgba(C.acc, 1); ctx.fillText('cycle ' + Math.floor(cyc), nowX + 6, h - 12);
    ctx.textBaseline = 'alphabetic';
  },
  rays(ctx, w, h, t, st) {
    if (!st.init || st.w !== w) {
      st.init = 1; st.w = w; st.r = [];
      st.B = [[.48, .18, .1, .26], [.5, .6, .14, .2], [.7, .38, .08, .34], [.14, .14, .12, .16], [.2, .72, .16, .14]].map(([a, b, c, e]) => [a * w, b * h, c * w, e * h]);
      st.tx = [w * .3, h * .5]; st.rx = [w * .86, h * .22]; st.flash = 0; st.k = 0;
    }
    ctx.fillStyle = rgba(C.bg, C.light ? .35 : .22); ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(st.tx[0], st.tx[1], 0, st.tx[0], st.tx[1], w * .5);
    g.addColorStop(0, rgba(C.acc, .05)); g.addColorStop(1, rgba(C.acc, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (const b of st.B) { ctx.fillStyle = rgba(C.ink, .07); ctx.fillRect(...b); ctx.strokeStyle = rgba(C.acc3, .7); ctx.lineWidth = 1; ctx.strokeRect(b[0] + .5, b[1] + .5, b[2] - 1, b[3] - 1); }
    for (let n = 0; n < 2 && st.r.length < 60; n++) { const a = (st.k++) * 2.39996; st.r.push({ x: st.tx[0], y: st.tx[1], vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, life: 1 }); }
    const inB = (x, y) => st.B.some(b => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]);
    ctx.lineWidth = 1.4;
    for (let i = st.r.length - 1; i >= 0; i--) {
      const r = st.r[i], ox = r.x, oy = r.y;
      for (let s = 0; s < 3; s++) {
        const nx = r.x + r.vx, ny = r.y + r.vy;
        if (nx < 0 || nx > w) { r.vx *= -1; r.life -= .18; continue; }
        if (ny < 0 || ny > h) { r.vy *= -1; r.life -= .18; continue; }
        if (inB(nx, ny)) { if (!inB(nx, r.y)) r.vy *= -1; else r.vx *= -1; r.life -= .2; continue; }
        r.x = nx; r.y = ny;
        if (Math.hypot(r.x - st.rx[0], r.y - st.rx[1]) < 10) st.flash = 1;
      }
      r.life -= .006;
      if (r.life <= 0) { st.r.splice(i, 1); continue; }
      ctx.strokeStyle = rgba(C.acc, r.life * .9); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(r.x, r.y); ctx.stroke();
    }
    st.flash *= .93;
    ctx.fillStyle = rgba(C.acc, 1); ctx.beginPath(); ctx.arc(st.tx[0], st.tx[1], 5, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgba(C.acc2, .5 + st.flash * .5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(st.rx[0], st.rx[1], 6 + st.flash * 8, 0, 6.283); ctx.stroke();
    ctx.fillStyle = rgba(C.dim, 1); ctx.font = '10px "JetBrains Mono",monospace';
    ctx.fillText('TX', st.tx[0] + 9, st.tx[1] - 8); ctx.fillText('RX', st.rx[0] + 12, st.rx[1] + 4);
  }
};
{
  const cvs = $$('.ip-vis canvas');
  cvs.forEach(c => visObs.observe(c));
  const state = new WeakMap();
  const t0 = performance.now();
  let frameN = 0;
  const tick = now => {
    requestAnimationFrame(tick);
    frameN++;
    const t = RM ? 3 : (now - t0) / 1000;
    for (const c of cvs) {
      if (visible.get(c) === false) continue;
      if (RM && c.dataset.drawn) continue;
      const kind = c.dataset.vis;
      if (kind === 'wave' && frameN % 2) continue; // ~30fps is plenty
      const { ctx, w, h } = fit(c);
      if (!state.has(c)) state.set(c, {});
      VIS[kind] && VIS[kind](ctx, w, h, t, state.get(c));
      c.dataset.drawn = 1;
    }
  };
  requestAnimationFrame(tick);
  skinHooks.push(() => cvs.forEach(c => { delete c.dataset.drawn; const s = state.get(c); if (s) s.init = 0; }));
}

/* ------------------------------------------------------------------ card tilt + datasheet modal */
const ds = $('#ds'), dsBody = $('#ds-body');
let lastCard = null;
for (const card of $$('.ip')) {
  if (FINE && !RM) {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      const k = card.classList.contains('feat') ? 2.5 : 6;
      card.style.setProperty('--rx', ((.5 - y) * k).toFixed(2) + 'deg'); card.style.setProperty('--ry', ((x - .5) * k).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  }
  const open = e => openDS(+card.dataset.i, e, card);
  card.addEventListener('click', open);
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
}
function openDS(i, e, card) {
  const p = S.projects[i];
  lastCard = card;
  dsBody.innerHTML = `<header class="ds-head"><div class="pn">${esc(p.part)} · ${esc(p.kind)} · ${esc(p.when)}</div>
    <h2 id="ds-title">${esc(p.title)}</h2><p>${esc(p.summary)}</p></header>
    <div class="gal" id="gal" tabindex="0" aria-label="Media">${p.media.map(m => `<figure>${media(m)}<figcaption>${esc(m.label || '')}</figcaption></figure>`).join('')}</div>
    <div class="gal-nav"><span id="gal-c">1 / ${p.media.length}</span><div><button type="button" data-g="-1" aria-label="Previous">←</button><button type="button" data-g="1" aria-label="Next">→</button></div></div>
    <div class="ds-g">
      <div><h4>Description</h4><ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
      <div><h4>Key specs</h4><table class="spec">${p.specs.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
        <h4>Stack</h4><div class="chips" style="margin-bottom:26px">${p.stack.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
        <div class="ds-links">${p.links.map(l => `<a class="btn pri" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</div></div>
    </div>`;
  hydrate(dsBody);
  ds.hidden = false; ds.classList.add('opening');
  root.style.overflow = 'hidden';
  const cardEl = $('.ds-card'), r = cardEl.getBoundingClientRect();
  const cx = (e && e.clientX ? e.clientX : innerWidth / 2) - r.left, cy = (e && e.clientY ? e.clientY : innerHeight / 2) - r.top;
  cardEl.style.setProperty('--cx', cx + 'px'); cardEl.style.setProperty('--cy', cy + 'px');
  cardEl.scrollTop = 0;
  void cardEl.offsetWidth;
  requestAnimationFrame(() => ds.classList.remove('opening'));
  $('.ds-x').focus({ preventScroll: true });
  const gal = $('#gal'), cnt = $('#gal-c'), figs = $$(':scope > figure', gal);
  const cur = () => Math.round(gal.scrollLeft / Math.max(1, figs[0].offsetWidth + 14));
  gal.addEventListener('scroll', () => { cnt.textContent = `${Math.min(figs.length, cur() + 1)} / ${figs.length}`; }, { passive: true });
  const go = dir => { const k = clamp(cur() + dir, 0, figs.length - 1); gal.scrollTo({ left: figs[k].offsetLeft - gal.offsetLeft - parseFloat(getComputedStyle(gal).paddingLeft), behavior: 'smooth' }); };
  $$('[data-g]', dsBody).forEach(b => b.addEventListener('click', () => go(+b.dataset.g)));
  gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
}
function closeDS() {
  if (ds.hidden) return;
  ds.classList.add('opening');
  setTimeout(() => { ds.hidden = true; ds.classList.remove('opening'); root.style.overflow = ''; dsBody.innerHTML = ''; lastCard && lastCard.focus({ preventScroll: true }); }, RM ? 0 : 520);
}
ds.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDS(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDS(); root.classList.remove('menu-open'); } });

/* ------------------------------------------------------------------ live FDTD lab */
{
  const cv = $('#lab-cv'), ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
  const hud = $('#lab-hud');
  let NX, NY, u0, u1, u2, wall, damp, img, src = [], step = 0, preset = 'ripple', lut;
  const C2 = .24;
  const mkLut = () => {
    lut = new Uint8ClampedArray(257 * 3);
    for (let i = 0; i <= 256; i++) {
      const v = i / 128 - 1, c = v > 0 ? mix(C.bg2, C.acc, Math.pow(v, .7)) : mix(C.bg2, C.acc2, Math.pow(-v, .7));
      lut[i * 3] = c[0]; lut[i * 3 + 1] = c[1]; lut[i * 3 + 2] = c[2];
    }
  };
  mkLut(); skinHooks.push(mkLut);
  function setup() {
    const w = cv.clientWidth || 800, h = cv.clientHeight || 400;
    NX = w < 600 ? 160 : 240; NY = Math.max(60, Math.round(NX * h / w));
    const N = NX * NY;
    u0 = new Float32Array(N); u1 = new Float32Array(N); u2 = new Float32Array(N); wall = new Uint8Array(N); damp = new Float32Array(N);
    const B = 16;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const e = Math.min(x, y, NX - 1 - x, NY - 1 - y);
      damp[y * NX + x] = e >= B ? .9995 : .9995 - .09 * Math.pow((B - e) / B, 2);
    }
    off.width = NX; off.height = NY; img = octx.createImageData(NX, NY);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
    load(preset);
  }
  function load(p) {
    preset = p; u0.fill(0); u1.fill(0); u2.fill(0); wall.fill(0); src = []; step = 0;
    const W = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < NX && y < NY) wall[y * NX + x] = 1; };
    const cy = NY >> 1;
    if (p === 'ripple') { src = [{ x: Math.round(NX * .4), y: cy, w: .32 }, { x: Math.round(NX * .6), y: cy, w: .32 }]; }
    if (p === 'slit') {
      const wx = Math.round(NX * .38), g = Math.max(3, Math.round(NY * .05)), sep = Math.round(NY * .14);
      W(wx, 0, wx + 1, NY - 1);
      for (const c of [cy - sep, cy + sep]) for (let y = c - g; y <= c + g; y++) { wall[y * NX + wx] = 0; wall[y * NX + wx + 1] = 0; }
      for (let y = 18; y < NY - 18; y += 2) src.push({ x: 20, y, w: .3, a: .25 });
    }
    if (p === 'guide') {
      const a = Math.round(NY * .36), b = Math.round(NY * .64), x0 = Math.round(NX * .18), xm = Math.round(NX * .55), x1 = NX - 18;
      W(x0, a, xm, a + 1); W(x0, b, xm, b + 1);
      W(xm, a - Math.round(NY * .2), xm + 1, a); W(xm, b, xm + 1, b + Math.round(NY * .2));
      W(xm, a - Math.round(NY * .2), x1, a - Math.round(NY * .2) + 1); W(xm, b + Math.round(NY * .2) - 1, x1, b + Math.round(NY * .2));
      src = [{ x: x0 + 6, y: cy, w: .45 }];
    }
    $$('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === p));
  }
  function poke(gx, gy, amp) {
    const r = 3;
    for (let y = -r * 2; y <= r * 2; y++) for (let x = -r * 2; x <= r * 2; x++) {
      const X = gx + x, Y = gy + y;
      if (X < 1 || Y < 1 || X >= NX - 1 || Y >= NY - 1) continue;
      const v = amp * Math.exp(-(x * x + y * y) / (r * r));
      u1[Y * NX + X] += v; u0[Y * NX + X] += v;
    }
  }
  function sim() {
    for (const s of src) { const i = s.y * NX + s.x; u1[i] = Math.sin(step * s.w) * (s.a || 1) * 1.6; }
    for (let y = 1; y < NY - 1; y++) {
      let i = y * NX + 1;
      for (let x = 1; x < NX - 1; x++, i++) {
        if (wall[i]) { u2[i] = 0; continue; }
        const lap = u1[i - 1] + u1[i + 1] + u1[i - NX] + u1[i + NX] - 4 * u1[i];
        u2[i] = (2 * u1[i] - u0[i] + C2 * lap) * damp[i];
      }
    }
    const t = u0; u0 = u1; u1 = u2; u2 = t; step++;
  }
  function draw() {
    const d = img.data, N = NX * NY, wc = mix(C.bg2, C.ink, .55);
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      if (wall[i]) { d[j] = wc[0]; d[j + 1] = wc[1]; d[j + 2] = wc[2]; continue; }
      let v = u1[i] * 1.4; v = v > 1 ? 1 : v < -1 ? -1 : v;
      const k = ((v + 1) * 128) | 0, l = k * 3;
      d[j] = lut[l]; d[j + 1] = lut[l + 1]; d[j + 2] = lut[l + 2];
    }
    octx.putImageData(img, 0, 0);
    const { ctx: c, w, h } = fit(cv);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(off, 0, 0, w, h);
  }
  let drag = false;
  const toGrid = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * NX), Math.round((e.clientY - r.top) / r.height * NY)]; };
  cv.addEventListener('pointerdown', e => { drag = true; cv.setPointerCapture(e.pointerId); const [x, y] = toGrid(e); poke(x, y, 2.4); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = toGrid(e); poke(x, y, .7); });
  cv.addEventListener('pointerup', () => { drag = false; });
  cv.addEventListener('pointercancel', () => { drag = false; });
  $$('[data-preset]').forEach(b => b.addEventListener('click', () => load(b.dataset.preset)));
  $('#lab-clear').addEventListener('click', () => load(preset));
  setup(); visObs.observe(cv);
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(setup, 200); }).observe(cv);
  let fc = 0, ft = performance.now(), fps = 60;
  const loop = now => {
    requestAnimationFrame(loop);
    if (visible.get(cv) === false) return;
    if (!RM) { sim(); sim(); }
    else if (step < 400) for (let k = 0; k < 400; k++) sim();
    draw();
    fc++; if (now - ft > 500) { fps = Math.round(fc * 1000 / (now - ft)); fc = 0; ft = now; }
    hud.textContent = `${NX}×${NY} grid · 5-point stencil · step ${step} · ${fps} fps`;
  };
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------------ footer timing diagram */
{
  const svg = $('#td');
  const draw = () => {
    const w = svg.clientWidth, P = 240, L = w + P * 2;
    const lane = (y, gen) => { let d = ''; for (let x = 0; x < L; x += P) d += gen(x, y); return d; };
    const clk = lane(14, (x, y) => { let s = ''; for (let k = 0; k < 6; k++) { const a = x + k * 40; s += `M${a} ${y + 14}H${a + 20}V${y}H${a + 40}V${y + 14}`; } return s; });
    const vld = lane(64, (x, y) => `M${x} ${y + 14}H${x + 60}V${y}H${x + 140}V${y + 14}H${x + 180}V${y}H${x + 220}V${y + 14}H${x + 240}`);
    const HEX = ['A3', '1F', 'C0', '7E', '42', 'DE'];
    let bus = '', lbl = '';
    for (let x = 0, k = 0; x < L; x += 80, k++) {
      bus += `M${x} 46L${x + 5} 39H${x + 75}L${x + 80} 46L${x + 75} 53H${x + 5}Z`;
      lbl += `<text x="${x + 22}" y="50" style="fill:var(--acc2)">0x${HEX[k % 6]}</text>`;
    }
    svg.setAttribute('viewBox', `0 0 ${w} 92`);
    svg.innerHTML = `<g class="mv"><path class="sig" d="${clk}"/><path class="sig b" d="${bus}"/>${lbl}<path class="sig c" d="${vld}"/></g>
      <rect width="62" height="92" style="fill:var(--bg2)"/><text x="14" y="25">CLK</text><text x="14" y="50">DATA</text><text x="14" y="75">VALID</text>`;
  };
  draw();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
}

/* ------------------------------------------------------------------ email copy */
$('#mail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(S.email); toast('Copied ' + S.email); }
  catch (e) { toast(S.email); }
});
})();
