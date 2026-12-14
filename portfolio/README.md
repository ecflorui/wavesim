# Krish Singh: portfolio

A static portfolio with no build step. The home page is a 3D chip package (three.js) with your name etched on top, labelled like a datasheet pinout. Each of the six labelled pins opens a section typeset like a LaTeX paper, in Computer Modern.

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

| Slot | Path |
|---|---|
| Portrait (4:5) | `assets/img/portrait.jpg` |
| Cadence layout | `assets/img/cadence-layout.jpg` |
| 6G demo video | `assets/video/6g-demo.mp4` |
| UtSIM coverage map | `assets/img/utsim-coverage.png` |
| ARM SoC block diagram, layout | `assets/img/armsoc-block.png`, `assets/img/armsoc-layout.jpg` |
| LC-3b datapath | `assets/img/lc3b-datapath.png` |

## Details

- Themes: **Ceramic** (white ceramic with a gold lid), **Epoxy** (black package, tin leads) and **Blueprint** (a hidden-line technical drawing). The choice is remembered, and the first visit follows the system's light/dark setting.
- Drag the chip to rotate it. Hover a lead or label to light it, and click either to open that section. Keys 1–6 jump to sections and Esc closes one.
- Each section has a stable link (`#about`, `#experience`, `#research`, `#projects`, `#skills`, `#contact`).
- The Projects section includes a live 2D FDTD figure: click or drag to excite the field.
- Fonts: Computer Modern Unicode (SIL OFL), subset and embedded in `css/fonts.css`. three.js r128 (MIT) is in `js/vendor/`.

## Put it online

Copy this folder into a repo named `ecflorui.github.io`, push, and enable GitHub Pages. The site is then live at `https://ecflorui.github.io`.
