# Lokhiii Anu · 2027 New Year Experience

An original, mobile-first New Year celebration page for static hosting (GitHub Pages). It uses plain HTML, CSS and JavaScript; no build step or backend is required.

## Important: designed for your current GitHub layout

Keep your twelve existing monthly photo files in the repository root, beside `index.html`, `main.js` and `style.css`. They must keep these exact `.jpeg` names:

`january.jpeg`, `february.jpeg`, `march.jpeg`, `april.jpeg`, `may.jpeg`, `june.jpeg`, `july.jpeg`, `august.jpeg`, `september.jpeg`, `october.jpeg`, `november.jpeg`, `december.jpeg`.

This update does not include or overwrite the 12 photos. Keep your own photos already uploaded to GitHub.

## Run locally

Open this folder in VS Code and use Live Server, or run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Publish on GitHub Pages

Replace the existing root `index.html`, `main.js`, and `style.css` with the files from this update. Keep the 12 `.jpeg` photos and your existing `favicon.svg`. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then Save.

## Included interactions

- Intro screen and enter/replay controls
- IST countdown to 1 January 2027
- Two illustrated characters: wave, walk, dance and spin actions
- Fireworks, confetti and rooftop-light effects
- Twelve-photo gallery with touch swipes, arrows and dots
- Personal note dialog
- Optional synthesized ambient chimes (starts only after a tap)
- Full-screen control
- Responsive mobile and desktop layouts
- Gallery/note dialogs close with the X button, outside tap or Escape. Rooftop controls close any open dialog before playing, so the scene is not blocked.

This is an original implementation inspired by broad New Year rooftop, countdown and memory-story ideas. It is not a 1:1 copy of another site's protected template, code, artwork or text. The supplied demo is dynamically rendered, so not all of its live behavior could be independently inspected.
