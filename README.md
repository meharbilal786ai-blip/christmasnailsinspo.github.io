# Beautiful Women Style — Static Site

Pure static site: HTML + CSS + JS + images. No build step, no framework,
no server-side code. White theme only (no dark mode anywhere).

## File tree

```
site/
├── README.md                 ← this file
├── TRACKING.md               ← tracking system documentation
├── index.html                ← homepage (photo grid + filter chips)
├── boards/
│   └── <slug>.html           ← one page per board (11 boards)
├── looks/
│   └── <slug>.html           ← one page per look
└── assets/
    ├── css/
    │   └── style.css         ← the site's only stylesheet
    ├── js/
    │   ├── main.js           ← ad-slot collapse
    │   └── track.js          ← first-party tracking beacon
    └── img/
        ├── img-01.jpg
        ├── ... (img-02..11.jpg)
        └── img-12.jpg        ← 12 images, 1152x2048 each
```

Path contract (root-relative, used by every page):

- `/assets/css/style.css`
- `/assets/js/main.js`
- `/assets/js/track.js`
- `/assets/img/img-NN.jpg`
- `/looks/<slug>.html`
- `/boards/<slug>.html`
- `/index.html`

## Deploy on Render (exact steps)

Repo creation is a SEPARATE step, not part of this site work. The repo
lives in a NEW GitHub account under trendsalisha@gmail.com — separate
from the NovelNama / FaithStories accounts. The owner creates that
GitHub account himself. Once the repo exists and contains this `site/`
tree:

1. Sign in to Render (render.com) with the trendsalisha account.
2. Dashboard → **New +** → **Static Site**.
3. Connect the GitHub repo (the new trendsalisha repo holding this site).
4. Settings:
   - **Publish Directory:** the site root (the directory containing
     `index.html` — leave blank if the repo root IS the site root, or
     point it at the `site/` folder if the repo contains more than the site).
   - **Build Command:** leave EMPTY (none — pure static, nothing to build).
   - **Branch:** `main` (or whichever branch holds the site).
5. Click **Create Static Site**. Render serves the site as-is.
6. Note the live URL (e.g. `https://beautiful-women-style.onrender.com`).

## After deploy — two settings to finish

1. **Live domain in meta/canonical tags:** add the live Render domain
   to the `<link rel="canonical">` and any `og:url` meta tags on every
   page (`index.html`, `boards/*.html`, `looks/*.html`), replacing any
   placeholder domain. Do this once the live URL is known.
2. **Tracking collector:** set `TRACK_URL` at the top of
   `assets/js/track.js` to the live collector endpoint
   (currently `const TRACK_URL = '';` — empty placeholder). Until it is
   set, events are kept in `window.__bwsTrack` per visit only and are
   not sent anywhere. See `TRACKING.md` for the event list.

## Ads

Each ad slot on a page contains the Adsterra snippet (atOptions key
`b48302e270e7c32d0f8275a29268b922`, format `iframe`, 300x250, script
from `www.highperformanceformat.com` (highperformanceformat invoke.js
only). Ad markup lives in the pages, not in these assets.
Slot names: `infeed`, `below-grid`, `look-top`, `look-mid`, `look-bottom`.
Unfilled slots are hidden by `main.js` after 8 seconds.

## Notes

- No owner-panel UI anywhere on the public site. The owner panel is a
  separate, owner-only artifact — never linked from this site.
- No external fonts, no frameworks, no ad-label text on the site.
- Images are lazy-loaded (`loading="lazy"` on `<img>` in the pages).
