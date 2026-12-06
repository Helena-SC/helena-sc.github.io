# Shichang Lian · Personal Website

Hi! Thanks for discovering my personal web!

**Live site:** https://helena-sc.github.io/

I'm a Ph.D. student at Rochester Institute of Technology (Computational Biomedicine Laboratory) working on
physics-informed machine learning for ECG analysis, cardiac imaging and digital twins.

## About this repo

A static site with no build step and no external requests, served by GitHub Pages from the `main` branch.

| Path | What it holds |
|---|---|
| `index.html` | All page content, one `<section>` per part |
| `assets/css/site.css` | Styles, light/dark themes |
| `assets/js/site.js` | Interactions: theme toggle, scroll spy, reveal, lightbox, copy email, and the hero's interactive tissue model |
| `assets/img/` | Photos and screenshots |
| `assets/cv/` | CV PDF, compiled from the Overleaf CV project (`main.tex`) |
| `assets/fonts/` | Self-hosted Inter for body text (SIL OFL, license included); headings use the system stack ("Segoe UI", system-ui), same as TFT Beginner Hub |

The hero's tissue panel is a toy excitable-medium model (Greenberg–Hastings cellular automaton) with
fibre-aligned neighbourhoods; it pauses when off screen and respects reduced-motion settings. It adapts to light and dark mode, works on phones, and prints cleanly.

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Updating content

All content lives in `index.html`, one `<section>` per part of the page:
About, Research Focus, Experience, Projects, Publications, Education, Skills, Service & Honors.
Update the "Last updated" date in the footer when you edit.
