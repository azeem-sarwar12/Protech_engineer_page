# Protech Engineer — Homepage

Static one-page website for **Protech Engineer** (plain HTML, CSS and JavaScript — no build step, no dependencies).

## Files

- `index.html` — page markup
- `styles.css` — all styles (responsive, 1440px desktop down to mobile)
- `app.js` — interactions and animations (hero pixel field, steppers, sliders, FAQ, menu)
- `favicon.svg` — site icon
- `.nojekyll` — tells GitHub Pages to serve files as-is

## Run locally

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Deploy

**GitHub Pages:** repo **Settings → Pages → Source: Deploy from a branch → Branch: `main`, folder `/ (root)`** → Save.

**Vercel:** **Add New → Project →** import this repo → Framework Preset **Other** → Deploy (no build command, output directory = root).

**Vercel without GitHub:** `npm i -g vercel` then run `vercel` in this folder, or drag this folder onto vercel.com/new.
