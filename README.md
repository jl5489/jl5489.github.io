# Teoh Jia Liang

Personal site.

- https://jl5489.github.io/ : full site
- https://jl5489.github.io/apps/ : apps only

## Editing

`index.html` is the only page to edit. `apps/index.html` is generated from it:

```bash
python3 build.py
```

Parts of `index.html` wrapped in `<!--full-->` … `<!--/full-->` (Work, Certificates and the links to them) are left out of the apps page. The apps page's title, description and share image are set in `build.py`. CI fails if `apps/index.html` is out of date.

## Files

- `assets/img/`: screenshots, app icons and the 3D icon textures
- `assets/crane.js`: the home scene, a mountain of paperwork that sorts itself into a flying paper crane
- `assets/fonts/`: Bodoni Moda, Hanken Grotesk, Source Serif 4, Barlow Condensed (SIL OFL)
- `assets/vendor/three/`: three.js 0.160.0 (MIT) and the add-ons the page imports
- `assets/og-home.jpg`, `assets/og-apps.jpg`: link preview images (1200×630)
- `assets/favicon.svg`, `assets/apple-touch-icon.png`: tab and home-screen icons
- `stride-3d.mp4`, `stride-3d.webm`: the Stride flyover video, loaded only when the Apps view is on screen
