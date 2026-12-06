# Wheel of Names

A static, build-free spinning-wheel app (HTML + CSS + vanilla JS + Canvas). No backend, no dependencies.

## Features
- Add names one by one or paste lists (newline / comma separated); edit, delete, shuffle, sort, dedupe, clear (with confirmation), undo last removal
- Equal slices by default; per-entry **weights** give proportional slices
- Canvas wheel: HiDPI, auto-fitted labels, fixed top pointer; winner is read from the final angle under the pointer
- `crypto.getRandomValues` for randomness, variable spin time, ease-out deceleration
- Result modal (Spin again / Remove winner / Close), optional "Remove winner after each spin"
- Winner history with timestamps, CSV export of names and history, TXT/CSV import
- Quick random pick, shareable link (list encoded in the URL hash), fullscreen
- Light / dark theme, 4 palettes, spin-time slider; everything persists in LocalStorage
- Shortcuts: Space = spin, Enter = add, Esc = close dialog

## Run locally
Open `index.html` in a browser (no server needed).

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository.
2. Settings → Pages → Source: *Deploy from a branch*, choose `main` and `/ (root)`.
3. Open `https://<user>.github.io/<repo>/`.

## Customize
- Palettes: `PAL` in `js/wheel.js`
- Default names, theme and spin time: `defaults()` in `js/storage.js`
- Colors and spacing: CSS variables at the top of `css/style.css`
