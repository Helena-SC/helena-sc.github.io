# Shichang Lian · Personal Website

Hi! Thanks for discovering my personal web!

**Live site:** https://helena-sc.github.io/Personal-Web/

I'm a Ph.D. student at Rochester Institute of Technology (Computational Biomedicine Laboratory) working on
physics-informed machine learning for ECG analysis, cardiac imaging and digital twins.

## About this repo

A single static page (`index.html`, images in `assets/img/`) with no build step and no external dependencies,
served by GitHub Pages from the `main` branch. On wide screens a sidebar table of contents follows the scroll. It adapts to light and dark mode, works on phones, and prints cleanly.

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Updating content

All content lives in `index.html`, one `<section>` per part of the page:
About, Research Focus, Experience, Projects, Publications, Education, Skills, Service & Honors.
Update the "Last updated" date in the footer when you edit.
