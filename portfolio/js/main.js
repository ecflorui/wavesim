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
let live = null, anims = [];

/* ------------------------------------------------------------ addresses
   On the web each page has its own address (/projects/wavesim/). Opened from
   disk or in a preview there is only index.html, so pages use #projects-wavesim.
   A page's key is "section" or "section-page"; old # links still work online. */
const ROOT = new URL(root.dataset.root || './', location.href).href;
const PATHS = ['singhkrish.com', 'www.singhkrish.com', 'ecflorui.github.io', 'localhost', '127.0.0.1'].includes(location.hostname);
if (!PATHS && root.dataset.page) return location.replace(ROOT + 'index.html#' + root.dataset.page);
const link = k => PATHS ? ROOT + (k ? k.replace('-', '/') + '/' : '') : '#' + k;
const asset = u => /^(https?|data|mailto):/.test(u) ? u : ROOT + u;
const localize = h => h.replace(/href="#([^"]*)"/g, (_, k) => `href="${link(k)}"`).replace(/url\('assets\//g, `url('${ROOT}assets/`);
const keyOf = path => path.slice(new URL(ROOT).pathname.length).replace(/(index\.html)?$/, '').replace(/\/$/, '').replace('/', '-');
const plain = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
function go(k) {
  if (!PATHS) { location.hash = k; return; }
  history.pushState(null, '', link(k)); route();
}

/* ------------------------------------------------------------ static bits */
$('#cap').innerHTML = S.caption;
$('#cv').href = asset(S.cv);
$('.me').href = link('');
$('#tagline').innerHTML = S.tagline.map(t => `<span>${t}</span>`).join('<i> · </i>');
$('#pins').innerHTML = localize(S.pins.map(([id, t, d], i) =>
  `<li class="${i < 3 ? 'l' : 'r'}" data-i="${i}"><a href="#${id}"><span class="n">PIN ${String(i + 1).padStart(2, '0')}</span><span class="t">${t}</span><span class="d">${d}</span></a></li>`).join(''));
const pinEls = $$('#pins li');

/* ------------------------------------------------------------ chip */
const cv = $('#chip');
const gl = !!(window.Chip && Chip.init && Chip.init(cv));
if (!gl) $('#chipwrap').innerHTML = `<div class="nogl"><div><b>${esc(S.name)}</b><span>${esc(S.part)}</span></div></div>`;

const svg = $('#leads');
svg.innerHTML = S.pins.map(() => '<g><path/><circle r="3.2"/></g>').join('');
const paths = $$('#leads path'), dots = $$('#leads circle'), groups = $$('#leads g');

function setHover(i, aim) {
  pinEls.forEach((el, k) => el.classList.toggle('on', k === i));
  groups.forEach((g, k) => g.classList.toggle('on', k === i));
  if (gl) Chip.hover(i, aim);
}
pinEls.forEach((el, i) => {
  el.addEventListener('pointerenter', () => setHover(i, true));
  el.addEventListener('pointerleave', () => setHover(-1));
  el.querySelector('a').addEventListener('focus', () => setHover(i, true));
  el.querySelector('a').addEventListener('blur', () => setHover(-1));
});
if (gl) {
  Chip.on('hover', i => setHover(i, false));
  Chip.on('click', i => go(IDS[i]));
}

/* labels + leader lines, laid out like a datasheet pinout */
function layout() {
  const wrap = $('.chip-wrap');
  if (innerWidth <= 900) {
    // phones: fit the chip into the space between the header and the pin list
    pinEls.forEach(el => { el.style.transform = ''; });
    const top = $('.top').getBoundingClientRect().bottom, pins = $('.pins').getBoundingClientRect().top;
    if (wrap && pins > top + 120) { wrap.style.top = top + 'px'; wrap.style.bottom = (innerHeight - pins + 6) + 'px'; }
    return;
  }
  if (wrap) wrap.style.top = wrap.style.bottom = '';
  if (!gl) return;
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
  const r = cv.getBoundingClientRect(), c0 = Chip.center(), c = { x: c0.x + r.left, y: c0.y + r.top };
  const pts = S.pins.map((_, i) => Chip.pinScreen(i));
  const rad = Math.max(40, ...pts.map(p => p ? Math.hypot(p.x + r.left - c.x, p.y + r.top - c.y) : 0));
  S.pins.forEach((_, i) => {
    const p = pts[i]; if (!p) return;
    const px = p.x + r.left, py = p.y + r.top, el = pinEls[i];
    const ax = +el.dataset.ax, ay = +el.dataset.ay, left = i < 3;
    const out = (left ? c.x - px : px - c.x) / rad;
    groups[i].style.opacity = Math.max(0, Math.min(1, (out - .2) / .4)).toFixed(3);
    const ex = left ? Math.max(ax + 10, Math.min(px - 34, ax + 90)) : Math.min(ax - 10, Math.max(px + 34, ax - 90));
    paths[i].setAttribute('d', `M${ax} ${ay}H${ex}L${px} ${py}`);
    dots[i].setAttribute('cx', px); dots[i].setAttribute('cy', py);
  });
}
if (gl) { Chip.on('frame', leads); Chip.on('fit', layout); }   // place the labels again whenever the camera is refitted
addEventListener('resize', layout);
layout();
if (document.fonts) document.fonts.ready.then(layout);

/* ------------------------------------------------------------ themes */
function theme(t, quiet) {   // quiet: applied at load, so don't record it as the visitor's choice
  root.dataset.pkg = t;
  if (!quiet) try { localStorage.setItem('ks-look', t); } catch (e) {}
  $$('.themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  if (gl) Chip.setTheme(t, quiet);
  if (live) live.recolor();
  anims.forEach(a => a.recolor());
}
$$('.themes button').forEach(b => b.addEventListener('click', () => { theme(b.dataset.t); looks(false); $('#look').focus(); }));

/* the color options sit behind a small icon */
function looks(on) { $('#themes').hidden = !on; $('#look').setAttribute('aria-expanded', on); }
$('#look').addEventListener('click', () => looks($('#themes').hidden));
document.addEventListener('click', e => { if (!e.target.closest('.look-wrap')) looks(false); });

/* ------------------------------------------------------------ media */
function frame(f, num) {
  const cls = f.wide ? ' class="wide"' : '';
  const cap = `<figcaption><b>Fig. ${num}.</b>${f.caption || ''}</figcaption>`;
  if (f.type === 'embed') {
    const url = f.src.replace('/embed/', '/shorts/');
    return `<figure${cls}><a class="frame watch${f.poster ? ' poster' : ''}" href="${esc(url)}" target="_blank" rel="noopener" style="--r:${esc(f.ratio || '16/9')}${f.poster ? `;background-image:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.6)),url('${esc(f.poster)}')` : ''}">
      <span class="play" aria-hidden="true"></span><span class="wl">Watch on YouTube ↗</span></a>${cap}</figure>`;
  }
  const isV = f.type === 'video' || /\.(mp4|webm)$/i.test(f.src);
  return `<figure${cls}><div class="frame${f.pixel ? ' px' : ''}${f.plate ? ' plate' : ''}" data-src="${esc(f.src)}" data-v="${isV ? 1 : ''}" ${f.controls ? 'data-controls' : ''} ${f.poster ? `data-poster="${esc(f.poster)}"` : ''} ${f.ratio ? `data-fixed style="--r:${esc(f.ratio)}"` : ''}>
    <div class="ph"><div>${isV ? 'Video' : 'Image'} to be added<code>${esc(f.src)}</code></div></div></div>${cap}</figure>`;
}
function hydrate(scope) {
  for (const f of $$('.frame[data-src]', scope)) {
    const src = asset(f.dataset.src);
    if (f.dataset.v) {
      const v = document.createElement('video'), ctl = 'controls' in f.dataset;
      Object.assign(v, { muted: true, loop: !ctl, playsInline: true, autoplay: !RM && !ctl, controls: RM || ctl, preload: 'metadata' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      if (f.dataset.poster) v.poster = asset(f.dataset.poster);
      v.addEventListener('loadedmetadata', () => { f.innerHTML = ''; f.append(v); if (!RM && !ctl) v.play().catch(() => {}); }, { once: true });
      v.src = src;
    } else {
      const i = new Image(); i.alt = ($('figcaption', f.parentElement) || {}).textContent || ''; i.decoding = 'async';
      i.onload = () => {
        if (!('fixed' in f.dataset)) f.style.setProperty('--r', `${i.naturalWidth}/${i.naturalHeight}`);
        f.innerHTML = ''; f.append(i); f.classList.add('img'); f.tabIndex = 0;
        f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Enlarge figure');
      };
      i.src = src;
    }
  }
}
/* click a figure to see it full size */
const lb = document.createElement('div');
lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Figure'); lb.tabIndex = -1;
lb.innerHTML = '<img alt=""><p></p>';
body.append(lb);
function zoom(f) {
  const img = $('img', f); if (!img) return;
  $('img', lb).src = img.src;
  const cap = f.parentElement.querySelector('figcaption');
  $('p', lb).innerHTML = cap ? cap.innerHTML : '';
  lb.classList.toggle('px', f.classList.contains('px')); lb.classList.toggle('plate', f.classList.contains('plate'));
  lb.classList.add('on'); lb.focus();
}
const unzoom = () => lb.classList.remove('on');
lb.addEventListener('click', unzoom);
document.addEventListener('click', e => { const f = e.target.closest('.frame.img'); if (f) zoom(f); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.frame.img')) { e.preventDefault(); zoom(e.target); } });

const tableHTML = (tb, n, wrap) => {
  const cols = tb.head.length;
  return `<div class="tab${wrap ? ' wrap' : ''}"><div class="cap"><b>Table ${ROMAN[n - 1]}</b>${tb.caption || ''}</div>
  <table><thead><tr>${tb.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${tb.rows.map(r => typeof r === 'string' ? `<tr class="grp"><td colspan="${cols}">${r}</td></tr>` : `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};
const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const meta = (l, r) => `<div class="meta"><em>${l}</em><span>${r}</span></div>`;

/* small charts, typeset like paper figures. One series each, so no legend; values are labelled directly. */
function niceStep(range, want) { const raw = range / want, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
const fmtN = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(+v.toFixed(2));
function chart(c, num) {
  const u = c.unit || '', lab = v => (c.signed && v > 0 ? '+' : '') + fmtN(v).replace('-', '−') + u;
  const capTxt = `<figcaption><b>Fig. ${num}.</b>${c.caption}${c.ref ? `. The dashed line marks break-even (${c.ref}${u})` : ''}.</figcaption>`;
  const aria = esc(c.caption.replace(/<[^>]+>/g, ''));
  const small = innerWidth <= 600;  // phones get a narrower drawing, so the text stays readable
  let g = '', W, H;
  if (c.kind === 'hbar') {
    const n = c.data.length, row = 34, L = small ? Math.max(172, Math.min(212, 14 + 6.6 * Math.max(...c.data.map(d => d[0].length)))) : 210, R = small ? 54 : 74, T = 8, B = 30; W = small ? 370 : 640; H = T + B + n * row;
    const lo = Math.min(0, ...c.data.map(d => d[1])), hi = Math.max(0, ...c.data.map(d => d[1]));
    const st = niceStep(hi - lo, small ? 2 : 5), a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st;
    const x = v => L + (W - L - R) * (v - a) / (b - a), x0 = x(0);
    for (let t = a; t <= b + 1e-9; t += st) g += `<line class="gr" x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${H - B}"/><text class="tk" x="${x(t)}" y="${H - B + 20}" text-anchor="middle">${small && c.signed && Math.abs(t) > 1e-6 ? '' : lab(+t.toFixed(6))}</text>`;
    c.data.forEach(([l, v], i) => {
      const yc = T + row * (i + .5), h = 16, xa = Math.min(x0, x(v)), w = Math.max(2, Math.abs(x(v) - x0)), r = Math.min(3, w / 2);
      const d = v >= 0 ? `M${xa} ${yc - h / 2}H${xa + w - r}q${r} 0 ${r} ${r}V${yc + h / 2 - r}q0 ${r} ${-r} ${r}H${xa}Z`
                       : `M${xa + w} ${yc - h / 2}H${xa + r}q${-r} 0 ${-r} ${r}V${yc + h / 2 - r}q0 ${r} ${r} ${r}H${xa + w}Z`;
      const lw = lab(v).length * 8.5, flip = v < 0 && xa - 7 - lw < L - 4;
      const vx = v >= 0 || flip ? (v >= 0 ? xa + w : x0) + 7 : xa - 7, va = v >= 0 || flip ? 'start' : 'end';
      g += `<g class="bar"><title>${esc(l)}: ${lab(v)}</title><rect x="0" y="${yc - row / 2}" width="${W}" height="${row}" fill="transparent"/><path d="${d}"/>
        <text class="tk lb" x="${L - 12}" y="${yc + 5}" text-anchor="end">${l}</text>
        <text class="vl" x="${vx}" y="${yc + 5}" text-anchor="${va}">${lab(v)}</text></g>`;
    });
    g += `<line class="ax" x1="${x0}" x2="${x0}" y1="${T}" y2="${H - B}"/>`;
  } else {
    const n = c.data.length, L = 54, R = 16, T = 26, B = 40; W = small ? 370 : 640; H = small ? 250 : 300;
    const max = c.max || Math.max(...c.data.map(d => d[1])), st = niceStep(max, 4), top = Math.ceil(max / st) * st;
    const y = v => T + (H - T - B) * (1 - v / top), bw = (W - L - R) / n, w = Math.min(64, bw * .5);
    for (let t = 0; t <= top + 1e-9; t += st) g += `<line class="gr" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${fmtN(t)}${u}</text>`;
    if (c.ref) g += `<line class="ref" x1="${L}" x2="${W - R}" y1="${y(c.ref)}" y2="${y(c.ref)}"/>`;
    c.data.forEach(([l, v], i) => {
      const cx = L + bw * (i + .5), yy = y(v), h = Math.max(1.5, H - B - yy), r = Math.min(4, h / 2);
      const d = `M${cx - w / 2} ${H - B}V${yy + r}q0 ${-r} ${r} ${-r}H${cx + w / 2 - r}q${r} 0 ${r} ${r}V${H - B}Z`;
      g += `<g class="bar"><title>${esc(l)}: ${lab(v)}</title><rect x="${cx - bw / 2}" y="${T}" width="${bw}" height="${H - B - T}" fill="transparent"/><path d="${d}"/>
        <text class="vl" x="${cx}" y="${yy - 7}" text-anchor="middle">${lab(v)}</text><text class="tk" x="${cx}" y="${H - B + 22}" text-anchor="middle">${l}</text></g>`;
    });
    g += `<line class="ax" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
  }
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${g}</svg>${capTxt}</figure>`;
}


const LIVE = (fig, eqn) => `<figure class="live"><div class="frame"><canvas id="live" aria-label="Interactive wave simulation"></canvas></div>
  <div class="ctl" role="group" aria-label="Initial condition"><button type="button" data-p="two" aria-pressed="true">Two sources</button><button type="button" data-p="slit" aria-pressed="false">Double slit</button><button type="button" data-p="free" aria-pressed="false">Free field</button><button type="button" data-p="reset">Reset</button></div>
  <figcaption><b>Fig. ${fig}.</b>A 2D version of Eq. (${eqn || 1}), running live in your browser on a <span id="live-n"></span> grid. Waves fade out at the edges instead of bouncing back. Click or drag to make your own.</figcaption></figure>`;

/* ------------------------------------------------------------ sections, typeset as a paper */
const PAGED = id => !!(D[id] && D[id].pages);
function render(id, pid) {
  const n = IDS.indexOf(id) + 1, title = S.pins[n - 1][1];
  let fig = 1, tab = 0, eqn = 0, h = '';
  const F = f => frame(f, ++fig), Tb = (t, w) => tableHTML(t, ++tab, w);
  const sub = (k, t) => `<h2><span class="no">${k}</span>${t}</h2>`;
  const blocks = (list, num) => {
    let s = 0, o = '';
    for (const b of list) {
      if (b.h) o += `<h3><span class="no">${num}.${++s}</span>${b.h}</h3>`;
      else if (b.p) o += `<p>${b.p}</p>`;
      else if (b.list) o += `<ul>${b.list.map(x => `<li>${x}</li>`).join('')}</ul>`;
      else if (b.table) o += Tb(b.table, b.wrap);
      else if (b.figs) o += figs(b.figs);
      else if (b.eq) o += `<div class="eq"><span class="m">${b.eq}</span><span>(${++eqn})</span></div>`;
      else if (b.chart) o += chart(b.chart, ++fig);
      else if (b.live) o += LIVE(++fig, eqn);
      else if (b.anim) o += `<figure class="anim"><div class="an-box"><div class="pan"><div class="frame an-${b.anim}" data-anim="${b.anim}"></div></div></div><figcaption><b>Fig. ${++fig}.</b>${b.caption}</figcaption></figure>`;
      else if (b.flow) o += `<ol class="flow">${b.flow.map((x, i) => `<li style="--k:${i}">${x}</li>`).join('')}</ol>`;
    }
    return o;
  };
  const figs = fs => `<div class="figs${fs.length === 3 ? ' three' : ''}">${fs.map(F).join('')}</div>`;

  if (PAGED(id)) {
    const sec = D[id], pages = sec.pages, k = pages.findIndex(p => p.id === pid);
    h += `<nav class="tabs" aria-label="${title} pages"><a href="#${id}" ${k < 0 ? 'aria-current="page"' : ''}>Contents</a>${pages.map((p, j) =>
      `<a href="#${id}-${p.id}" ${j === k ? 'aria-current="page"' : ''}><span class="no">${n}.${j + 1}</span>${p.short}</a>`).join('')}</nav>`;
    if (k < 0) {
      h += `<h1><span class="no">${n}</span>${title}</h1>`;
      if (sec.org) h += meta(sec.role + ', ' + sec.org, `${sec.where} · ${sec.when}`) + `<p class="abstract"><b>Abstract</b>—${sec.abstract}</p>`;
      h += `<p class="lede">${sec.intro}</p>`;
      h += `<ol class="toc big">${pages.map((p, j) => `<li><a href="#${id}-${p.id}"><span class="row"><span class="no">${n}.${j + 1}</span><span class="tt">${p.short}</span><span class="dots"></span><span class="pn">${p.when || (p.meta ? p.meta.split('·').pop().trim() : '')}</span></span>
        <span class="ds">${p.role ? `${p.role} · ${p.where}` : p.title}</span></a></li>`).join('')}</ol>`;
      if (sec.publications) h += sub(`${n}.${pages.length + 1}`, 'Publications and presentations') + `<ol class="refs" id="refs">${sec.publications.map((p, i) => `<li><span>[${i + 1}]</span><span>${p}</span></li>`).join('')}</ol>`;
      const prevS = n > 1 ? `<a href="#${IDS[n - 2]}">← ${n - 1}&ensp;${S.pins[n - 2][1]}</a>` : `<a href="#" data-home>← Figure 1</a>`;
      h += `<nav class="pager">${prevS}<span class="pg">— ${n} —</span><a href="#${id}-${pages[0].id}">${n}.1&ensp;${pages[0].short} →</a></nav>`;
      return h;
    }
    const p = pages[k], num = `${n}.${k + 1}`;
    let s = 0;
    h += `<h1 class="pt"><span class="no">${num}</span>${p.title}</h1>`;
    h += p.role ? meta(p.role, `${p.where} · ${p.when}`) : `<div class="meta"><span>${p.meta}</span></div>`;
    if (p.key) h += `<dl class="key" aria-label="Key results">${p.key.map(([v, t]) => `<div><dt>${v}</dt><dd>${t}</dd></div>`).join('')}</dl>`;
    h += `<p class="abstract"><b>Abstract</b>—${p.abstract}</p>`;
    h += blocks(p.body, num);
    if (p.links && p.links.length) h += `<p class="links">${p.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`).join('')}</p>`;
    const prev = k > 0 ? `<a href="#${id}-${pages[k - 1].id}">← ${n}.${k}&ensp;${pages[k - 1].short}</a>` : `<a href="#${id}">← ${n}&ensp;Contents</a>`;
    const next = k < pages.length - 1 ? `<a href="#${id}-${pages[k + 1].id}">${n}.${k + 2}&ensp;${pages[k + 1].short} →</a>`
      : (n < IDS.length ? `<a href="#${IDS[n]}">${n + 1}&ensp;${S.pins[n][1]} →</a>` : `<a href="#" data-home>Figure 1 →</a>`);
    h += `<nav class="pager">${prev}<span class="pg">— ${num} —</span>${next}</nav>`;
    return h;
  }

  h += `<h1><span class="no">${n}</span>${title}</h1>`;
  if (id === 'about') {
    const a = D.about;
    h += `<figure class="bio"><div class="frame" data-fixed style="--r:4/5" data-src="${esc(a.portrait.src)}"><div class="ph"><div>Portrait<code>${esc(a.portrait.src)}</code></div></div></div>
      <figcaption><b>Fig. ${++fig}.</b>${a.portrait.caption}</figcaption></figure>`;
    h += `<p class="abstract"><b>Abstract</b>—${a.abstract[0]}</p>` + a.abstract.slice(1).map(t => `<p class="abstract">${t}</p>`).join('');
    h += `<p class="abstract"><b>Looking for</b>—${a.seeking}</p>`;
    h += `<p class="abstract"><b>Index Terms</b>—${a.terms}.</p><div class="clear"></div>`;
    h += sub(`${n}.1`, 'Education');
    h += Tb({ caption: 'Degree', head: ['Institution', 'Degree', 'Expected'], rows: a.education });
    h += sub(`${n}.2`, 'Coursework');
    h += `<p>The math and engineering courses I’ve taken at UT Austin.</p>`;
    h += Tb(a.courses, true);
  }
  if (id === 'skills') {
    h += `<p>What I’ve used in classes, research and industry.</p>`;
    h += Tb({ caption: 'Technical skills', head: ['Area', 'Tools and languages'], rows: D.skills }, true);
  }
  if (id === 'contact') {
    h += `<p>${D.contact.text}</p>
      <button type="button" class="mail" id="mail">${esc(S.email)} <span>click to copy</span></button>
      <div class="contact-row">${[['Email', 'mailto:' + S.email], ...S.links, ['CV (PDF)', asset(S.cv)]].map(([t, u]) => `<a href="${esc(u)}" ${/^http/.test(u) ? 'target="_blank" rel="noopener"' : ''}>${t} ↗</a>`).join('')}</div>`;
  }
  const last = i => PAGED(IDS[i]) ? `#${IDS[i]}-${D[IDS[i]].pages.slice(-1)[0].id}` : `#${IDS[i]}`;
  const prev = n > 1 ? `<a href="${last(n - 2)}">← ${n - 1}&ensp;${S.pins[n - 2][1]}</a>` : `<a href="#" data-home>← Figure 1</a>`;
  const next = n < IDS.length ? `<a href="#${IDS[n]}">${n + 1}&ensp;${S.pins[n][1]} →</a>` : `<a href="#" data-home>Figure 1 →</a>`;
  h += `<nav class="pager">${prev}<span class="pg">— ${n} —</span>${next}</nav>`;
  return h;
}

/* ------------------------------------------------------------ routing */
const sheet = $('#sheet'), paper = $('#paper');
let current = null, currentKey = null;
function open(id, pid) {
  if (live) { live.stop(); live = null; }
  anims.forEach(a => a.stop()); anims = [];
  const key = id + '-' + (pid || ''), same = current === id;
  current = id; currentKey = key;
  const n = IDS.indexOf(id);
  paper.innerHTML = localize(render(id, pid));
  [...paper.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14)));
  paper.classList.toggle('turn', same);
  const pg = pid && D[id].pages.find(p => p.id === pid);
  $('#rh-l').textContent = pg ? `${n + 1}.${D[id].pages.indexOf(pg) + 1} ${S.pins[n][1]} · ${pg.short}` : `${n + 1} ${S.pins[n][1]}`;
  document.title = `${pg ? pg.title : S.pins[n][1]} · ${S.name}`;
  hydrate(paper);
  sheet.scrollTop = 0;
  pans();
  const t = $('.tabs [aria-current]', paper); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' });
  body.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  if (gl) Chip.select(n);
  setHover(-1);
  const lc = $('#live', paper); if (lc) live = wave(lc);
  if (window.ANIM) anims = $$('[data-anim]', paper).map(e => {
    const a = ANIM[e.dataset.anim] ? ANIM[e.dataset.anim](e) : null;
    if (a && a.toggle) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'an-pause'; b.setAttribute('aria-label', 'Pause animation'); b.textContent = '❚❚';
      b.addEventListener('click', ev => { ev.stopPropagation(); const p = a.toggle(); b.textContent = p ? '▶' : '❚❚'; b.setAttribute('aria-label', p ? 'Play animation' : 'Pause animation'); });
      e.closest('.an-box').append(b);
    }
    return a;
  }).filter(Boolean);
  const m = $('#mail', paper);
  if (m) m.addEventListener('click', async () => { try { await navigator.clipboard.writeText(S.email); toast('Copied to clipboard'); } catch (e) { toast(S.email); } });
  setTimeout(() => sheet.focus({ preventScroll: true }), 50);
}
/* figures wider than the screen scroll sideways; say so, and let the keyboard reach them */
function pans() {
  $$('.pan', paper).forEach(e => {
    const wide = e.scrollWidth > e.clientWidth + 2;
    e.closest('figure').classList.toggle('wide-fig', wide);
    if (wide) { e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Figure, scrolls sideways'); }
    else { e.removeAttribute('tabindex'); e.removeAttribute('role'); e.removeAttribute('aria-label'); }
  });
}
addEventListener('resize', pans);
function close() {
  current = currentKey = null;
  document.title = S.title;
  body.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true');
  if (gl) Chip.select(-1);
  setTimeout(() => { if (!current) { if (live) { live.stop(); live = null; } anims.forEach(a => a.stop()); anims = []; } }, 900);
  layout();
}
function parse() {
  const h = decodeURIComponent(location.hash.slice(1)) || (PATHS ? keyOf(location.pathname) : ''), i = h.indexOf('-');
  const id = i < 0 ? h : h.slice(0, i), pid = i < 0 ? null : h.slice(i + 1);
  if (!IDS.includes(id)) return null;
  if (pid && !(PAGED(id) && D[id].pages.some(p => p.id === pid))) return [id, null];
  return [id, pid];
}
function route() {
  const r = parse();
  if (r && PATHS && location.hash) history.replaceState(null, '', link(r.filter(Boolean).join('-')));
  if (r) open(r[0], r[1]); else if (current) close();
}
function step(d) {
  const r = parse(); if (!r || !PAGED(r[0])) return;
  const pages = D[r[0]].pages, k = r[1] ? pages.findIndex(p => p.id === r[1]) : -1, j = k + d;
  if (j < -1 || j >= pages.length) return;
  go(j < 0 ? r[0] : `${r[0]}-${pages[j].id}`);
}
function home(e) {
  if (e) e.preventDefault();
  if (!parse()) return close();
  try { history.pushState(null, '', PATHS ? ROOT : location.pathname + location.search); route(); }
  catch (err) { location.hash = ''; }
}
addEventListener('hashchange', route);
addEventListener('popstate', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || !plain(e)) return;
  if ('home' in a.dataset) return home(e);
  if (!PATHS || a.target || !a.href.startsWith(ROOT)) return;
  const k = keyOf(new URL(a.href).pathname);
  if (IDS.includes(k.split('-')[0])) { e.preventDefault(); go(k); }
});
$('#close').addEventListener('click', home);
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  if (e.key === 'Escape' && !$('#themes').hidden) { looks(false); return $('#look').focus(); }
  if (e.key === 'Escape') { if (lb.classList.contains('on')) return unzoom(); if (current) home(); }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[1-6]$/.test(e.key)) go(IDS[+e.key - 1]);
  if (e.target.closest('.wide-fig .pan')) return;
  if (current && e.key === 'ArrowRight') step(1);
  if (current && e.key === 'ArrowLeft') step(-1);
});
theme(root.dataset.pkg || 'epoxy', true);
window.renderPage = render;   // for tools/build-pages.js
route();

/* visitor counts (Cloudflare Web Analytics, no cookies), on the real site only */
if (location.hostname === 'singhkrish.com') {
  const b = document.createElement('script');
  b.type = 'module'; b.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  b.dataset.cfBeacon = '{"token": "b823356e6e4646e7a0b6851ef91dc568"}';
  body.append(b);
}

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
    sim(); sim();
    draw();
  };
  loop();
  return { stop() { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); }, recolor };
}
})();
