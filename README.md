# Anu • 2027 Memory Garden

A static, GitHub Pages-ready 3D New Year memory garden. It uses Three.js from a pinned CDN version and does not require Node.js, a build step, a server, or a database.

## Replace the 12 photos

Open the `photos` folder. Replace the sample images with your own photos, keeping **the exact same filenames**:

1. `january.jpg`
2. `february.jpg`
3. `march.jpg`
4. `april.jpg`
5. `may.jpg`
6. `june.jpg`
7. `july.jpg`
8. `august.jpg`
9. `september.jpg`
10. `october.jpg`
11. `november.jpg`
12. `december.jpg`

Use JPG/JPEG images. You can use portrait or landscape photos; the website crops them neatly to fit the photo frame. For best results, use images that are at least 1200 pixels wide. The sample images are placeholders and are intended to be overwritten.

The month names and captions are in `src/main.js` in the `MONTHS` array. The name and year are in `index.html` and `src/main.js` (search for `Anu` and `2027` if you want to edit the wording).

## Preview on your computer

Because this project uses JavaScript modules, open it through a local static server instead of double-clicking `index.html`.

With Python installed, open a terminal in the project folder and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Sign in to GitHub and create a new **public** repository, for example `anu-2027-memory-garden`.
2. Upload the complete contents of this folder to the repository root. Keep `index.html`, `favicon.svg`, `src/`, and `photos/` together.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for GitHub Pages to publish the site. The published URL will look like `https://YOUR-USERNAME.github.io/anu-2027-memory-garden/`.

Whenever you replace one or more photos, commit the updated files to the same repository. GitHub Pages will publish the updates automatically.

## Controls

- **Enter**: begin the garden journey.
- **Left / Right arrows**: previous / next month.
- **E**: next memory.
- **1–8**: wave, dance, spin, high five, fireworks, confetti, light the garden, and take a walk.
- **Escape**: close the note or mobile action drawer.
- **R** on the finale screen: return to the memories.

The site is responsive and includes a fullscreen control, optional sound effects, a New Year finale, and a closing note. No personal photos are included; replace the 12 sample placeholders before sharing the site.

## Project structure

```text
anu-2027-memory-garden/
├── index.html
├── favicon.svg
├── README.md
├── src/
│   ├── main.js
│   └── style.css
└── photos/
    ├── january.jpg
    ├── february.jpg
    ├── march.jpg
    ├── april.jpg
    ├── may.jpg
    ├── june.jpg
    ├── july.jpg
    ├── august.jpg
    ├── september.jpg
    ├── october.jpg
    ├── november.jpg
    └── december.jpg
```
