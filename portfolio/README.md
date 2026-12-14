# Krish Singh: portfolio

A static, no-build portfolio site with a chip-design theme. Open `index.html` through any static server:

```bash
cd portfolio && python3 -m http.server 8000
```

## Editing

- **All text** (bio, experience, projects, skills, links) is in `js/content.js`.
- **Media:** every image or video slot shows a dashed placeholder with the exact path it expects. Drop a file at that path and it appears on the next reload. To add more slots, add entries to a `media` array in `content.js`.
- **Project card art:** each card draws live generative art. To use a real picture instead, add `assets/img/<project id>-cover.jpg` (ids: `wavesim`, `armsoc`, `lc3b`, `utsim`).
- **Résumé:** put your PDF at `assets/resume.pdf`.

| Slot | Path |
|---|---|
| Portrait (4:5) | `assets/img/portrait.jpg` |
| Cadence layout shot | `assets/img/cadence-layout.jpg` |
| 6G demo video | `assets/video/6g-demo.mp4` |
| Wave sim video | `assets/video/wavesim.mp4` |
| ARM SoC layout, block diagram, waves | `assets/img/armsoc-layout.jpg`, `armsoc-block.png`, `armsoc-waves.png` |
| LC-3b datapath, trace | `assets/img/lc3b-datapath.png`, `lc3b-trace.png` |
| UtSIM video, coverage map | `assets/video/utsim.mp4`, `assets/img/utsim-coverage.png` |

Keep videos short, muted-friendly and under ~10 MB (H.264 .mp4 plays everywhere).

## What's in it

- Power-on boot sequence (once per browser session, click to skip)
- Hero: procedurally routed die with signal packets; the cursor acts as a probe that lights up the metal; click to fire a burst
- Layout-editor crosshair cursor with a µm readout and a "layer palette" section rail
- Scan-line section reveals, scrambled-text headings and self-drawing timing waveforms
- Experience as a bus with a scroll-driven signal packet
- Projects as IP blocks with live art (systolic MAC array, wave interference, pipeline diagram, ray tracing) and a datasheet modal with a media gallery
- Live 2D FDTD wave lab (two sources, double slit, waveguide, free field)
- Skills as a floorplan, plus a timing-diagram footer
- Four themes: Die shot, Oscilloscope, Thermal, Photomask (light). The choice is remembered.
- Respects `prefers-reduced-motion`; works on phones

## Hosting on GitHub Pages

Copy the contents of `portfolio/` into a repo named `ecflorui.github.io`, push, and turn on Pages (Settings → Pages → deploy from the main branch). The site is then live at `https://ecflorui.github.io`. Netlify, Vercel or Cloudflare Pages also work: drag the folder in.
