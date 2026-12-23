/* Writes one real HTML file per page (about/index.html, projects/wavesim/index.html, ...),
   plus sitemap.xml and robots.txt, from index.html and js/content.js.
   Usage: node tools/build-pages.js */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const dir = path.join(__dirname, '..');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const put = (s, a, b) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw Error('index.html: cannot find ' + a); return s.replace(a, () => b); };
const text = h => h.replace(/\s*\[<a[^>]*>\d+<\/a>\]/g, '').replace(/<[^>]+>/g, '').replace(/&thinsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function brief(t) {   // whole sentences up to about 160 characters, else cut at a word
  t = text(t); let out = '';
  for (const s of t.match(/[^.!?]+(?:[.!?](?!\s)[^.!?]*)*[.!?]+\s*/g) || [t]) { if ((out + s).trim().length > 160) break; out += s; }
  out = out.trim();
  return out.length >= 60 ? out : t.length <= 160 ? t : t.slice(0, 157).replace(/[\s,;:]+\S*$/, '') + '…';
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(path.join(dir, 'index.html')).href);
  const site = await page.evaluate(() => {
    const S = SITE, D = S.sections, out = [];
    for (const [id, name] of S.pins) {
      const s = D[id];
      const about = id === 'about' ? s.abstract[0] : id === 'contact' ? s.text
        : id === 'skills' ? `The languages, chip design tools and methods ${S.name} has used in classes, research and industry.` : s.abstract || s.intro;
      out.push({ key: id, name, title: name, about, html: renderPage(id, null) });
      for (const p of s.pages || []) out.push({ key: `${id}-${p.id}`, name: p.short, parent: [id, name], title: p.title, about: p.abstract, html: renderPage(id, p.id) });
    }
    return { url: S.url, name: S.name, pins: document.querySelector('#pins').innerHTML.replace(/ (style|data-a[xy])="[^"]*"/g, '').replace(/ on"/g, '"'), tag: document.querySelector('#tagline').innerHTML, cap: S.caption, pages: out };
  });
  await browser.close();

  const addr = k => k ? k.replace('-', '/') + '/' : '';
  const links = (h, R) => h.replace(/href="#([^"]*)"/g, (_, k) => `href="${R + addr(k)}"`).replace(/url\('assets\//g, `url('${R}assets/`);
  // figures become plain images, so they are in the file too
  const images = (h, R) => h.replace(/data-src="([^"]+\.(?:jpg|png))"([\s\S]*?)<div class="ph">[\s\S]*?<\/div><\/div>(<\/div>\s*<figcaption>([\s\S]*?)<\/figcaption>)/g,
    (_, src, mid, end, cap) => `data-src="${src}"${mid}<img src="${R + src}" alt="${esc(text(cap))}" loading="lazy">${end}`);

  const posters = (h, R) => h.replace(/data-poster="([^"]+)"([^>]*)>\s*<div class="ph">[\s\S]*?<\/div><\/div>/g, (_, src, mid) => `data-poster="${src}"${mid}><img src="${R + src}" alt="Video" loading="lazy">`);

  let base = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const home = R => {
    let t = put(base, /<ol class="pins" id="pins">[\s\S]*?<\/ol>/, `<ol class="pins" id="pins">${links(site.pins, R)}</ol>`);
    t = put(t, /<span class="tag" id="tagline">[\s\S]*?<\/span><\/a>/, `<span class="tag" id="tagline">${site.tag}</span></a>`);
    return put(t, /<span id="cap">[^<]*<\/span>/, `<span id="cap">${site.cap}</span>`);
  };
  fs.writeFileSync(path.join(dir, 'index.html'), base = home('./'));

  for (const p of site.pages) {
    const a = addr(p.key), R = '../'.repeat(a.split('/').length - 1), url = site.url + a, title = `${p.title} · ${site.name}`, d = esc(brief(p.about));
    const crumbs = [[site.name, site.url], ...(p.parent ? [[p.parent[1], site.url + p.parent[0] + '/']] : []), [p.name, url]];
    let t = home(R);
    t = put(t, 'data-root="./"', `data-root="${R}" data-page="${p.key}"`);
    t = put(t, /<title>.*?<\/title>/, `<title>${esc(title)}</title>`);
    t = put(t, /(?<=<meta name="description" content=")[^"]*/, d);
    t = put(t, /(?<=<link rel="canonical" href=")[^"]*/, url);
    t = put(t, /(?<=<meta property="og:url" content=")[^"]*/, url);
    t = put(t, /(?<=<meta property="og:title" content=")[^"]*/, esc(title));
    t = put(t, /(?<=<meta property="og:description" content=")[^"]*/, d);
    t = put(t, /(?<=<script type="application\/ld\+json">)[\s\S]*?(?=<\/script>)/, '\n' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }) + '\n');
    t = t.replace(/(href|src)="(favicon|assets\/|css\/|js\/)/g, `$1="${R}$2`);
    t = put(t, /<h1 class="brand"><a href="\.\/"([\s\S]*?)<\/h1>/, `<div class="brand">${t.match(/<h1 class="brand">([\s\S]*?)<\/h1>/)[1].replace('href="./"', `href="${R}"`)}</div>`);
    t = put(t, '<body>', '<body class="open">');
    t = put(t, 'id="sheet" aria-hidden="true"', 'id="sheet" aria-hidden="false"');
    t = put(t, '<div class="paper" id="paper"></div>', `<div class="paper" id="paper">${posters(images(links(p.html, R), R), R)}</div>`);
    fs.mkdirSync(path.join(dir, a), { recursive: true });
    fs.writeFileSync(path.join(dir, a, 'index.html'), t);
    console.log(a.padEnd(26), d);
  }
  const urls = [site.url, ...site.pages.map(p => site.url + addr(p.key))];
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(dir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
})().catch(e => { console.error(e); process.exit(1); });
