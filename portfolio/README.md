# Krish Singh: portfolio

A static portfolio. The home page is a 3D chip package (three.js) with your name etched on top, labelled like a datasheet pinout. Each of the six labelled pins opens a section typeset like a LaTeX paper, in Computer Modern.

## Open it

Double-click `index.html`. Everything it needs, fonts and three.js included, lives in this folder, so it works offline. To serve it instead:

```bash
python3 -m http.server 8000
```

## Edit it

- **All text** is in `js/content.js`: bio, experience, research, projects, skills, links and the six pins.
- **Media:** every figure frame that shows "Image to be added" also shows the path it expects, such as `assets/img/portrait.jpg`. Put a file at that path and it appears. Videos (`.mp4` / `.webm`) play muted and looped.
- **CV:** put your PDF at `assets/resume.pdf`.
- **Publication:** replace the placeholder citation in `sections.research.publications` once the paper is public.

Every figure slot is filled: the portrait, DFT die plots, ARM SoC architecture, waveform and routed layout, WaveSim live-view captures, the TI-Tanks PCB and sprites, the robot photo, and the UtSIM demo video (`assets/video/utsim-demo.mp4`, which plays with controls and has a poster frame). The Cadence page has no images by design: its designs are confidential, so it shows the flow, the tools and a results chart only.

## Pages

Experience and Projects are split into pages. Each section opens on a contents page, and each role or project has its own page and address, e.g. `/experience/longhorn/` or `/projects/wavesim/`. To add a project, add an entry to `sections.projects.pages` in `js/content.js`. Its `body` is a list of blocks (headings, paragraphs, lists, tables, figures, equations, bar charts, animations, a flow strip); the comment at the top of the file lists them.

## Details

- Themes: **Ceramic** (white ceramic with a gold lid), **Epoxy** (black package, tin leads) and **Blueprint** (a hidden-line technical drawing). Epoxy is the default; the others are behind the small half-circle icon, and a visitor's choice is remembered.
- The chip turns slowly on its own. Drag or flick it to spin it. Hover a label and the chip turns that pin's lead toward it; hover a lead to light it. Click either to open that section. Keys 1–6 jump to sections, ← / → step through pages, and Esc closes.
- Click any figure to enlarge it.
- **Theme-matched figures:** a figure with `plate: true` (white-background plots) is tinted to the theme: multiplied onto the paper in Ceramic, inverted onto the dark sheet in Epoxy and Blueprint. Charts are drawn as SVG from data in `content.js` and follow the theme on their own.
- **Animations** (`js/anim.js`): a live 3D wave simulation on the WaveSim page (drag to turn, click for a new pulse), a scan chain shifting and capturing on the Longhorn Silicon page, and the JSCM feedback loop on the Research page. They pause when you leave the page and respect reduced-motion settings.
- Each section and page has its own address. Old `#projects-wavesim` style links still work, and are also what the site uses when opened from disk.
- The WaveSim page includes a live 2D FDTD figure: click or drag to excite the field.
- Fonts: Computer Modern Unicode (SIL OFL), subset and embedded in `css/fonts.css`. three.js r128 (MIT) is in `js/vendor/`.

## After editing: rebuild the page files

`about/`, `experience/`, `research/`, `projects/`, `skills/`, `contact/` and `sitemap.xml` are generated from `index.html` and `js/content.js`, so search engines can read every page. Don't edit them by hand. After changing text, run this (it needs Node and Playwright):

```bash
node tools/build-pages.js
```

If you skip it, visitors still see your new text, but the copy search engines read first is out of date.

## Put it online

The site is served by GitHub Pages from the `ecflorui.github.io` repo at `https://singhkrish.com`. Keep the `CNAME` file there: it holds the domain.
