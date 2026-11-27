# Beautiful Women Style — Tracking System

First-party tracking beacon: `assets/js/track.js`, included on every
page. It collects only what the site itself can observe; country is
resolved server-side from the visitor's IP at deploy — the beacon never
attempts client-side geo.

## Events collected

| Event | When it fires | Extra fields |
|---|---|---|
| `pageview` | On every page load | — |
| `look_open` | On look pages only; reads the `data-look` attribute on `<body>` | `look` (the look slug) |
| `ad_impression` | Once per slot, when an `.ad-slot` is >=50% visible (IntersectionObserver) | `slot` (slot name) |
| `ad_click` | Any click inside an `.ad-slot` | `slot` (slot name) |
| `outbound` | Any click on a link to `pinterest.com` | `href` (the link URL) |

## Fields on every event

- `page` — full page URL
- `referrer` — `document.referrer` (traffic source: Pinterest, Google, direct, …)
- `device` — `mobile` / `tablet` / `desktop` (screen width + touch)
- `os` — parsed from `navigator.userAgent` (Windows / macOS / Android / iOS / Linux / Other)
- `browser` — parsed from `navigator.userAgent` (Edge / Opera / Chrome / Firefox / Safari / Other)
- `screen` — screen size, e.g. `360x800`
- `language` — browser language
- `timezone` — IANA timezone from `Intl.DateTimeFormat`
- `ts` — ISO timestamp
- `country` — **not** collected client-side; resolved server-side from IP by the collector

## Ad slots

Five slot names, matching the `data-slot` attribute on each `.ad-slot`
in the pages:

| Slot | Where it lives |
|---|---|
| `infeed` | Inside the homepage photo grid; also after the look grid (or empty state) on board pages |
| `below-grid` | Below the homepage photo grid |
| `look-top` | Top of a look page |
| `look-mid` | Middle of a look page |
| `look-bottom` | Bottom of a look page |

## Our-vs-Adsterra comparison

Adsterra reports its own impression/click counts per ad unit, and those
numbers have been seen to undercount. Our beacon gives an independent
count to check against:

- **Our side:** `ad_impression` events per slot (a slot counted once
  per page view, only when >=50% visible) and `ad_click` events per slot.
  Our CTR per slot = `ad_click` / `ad_impression`.
- **Adsterra side:** the impressions and clicks Adsterra reports for the
  same unit in its publisher dashboard.
- **Comparison:** per slot, compare our impressions vs Adsterra's
  reported impressions, and our CTR vs Adsterra's CTR. A persistent gap
  (our impressions materially higher than Adsterra's) is the undercount
  signal this system exists to catch. The owner panel shows this
  side-by-side per slot.

Note the counting difference: our `ad_impression` fires only when the
slot is actually >=50% visible to the visitor; Adsterra counts a served
creative. The two will never match exactly — the comparison is about
trend and scale, not exact equality.

## Delivery

- Events are batched (1-second flush window, plus a `pagehide` flush)
  and sent with `navigator.sendBeacon` when `TRACK_URL` is set, with a
  `fetch(..., { keepalive: true })` fallback.
- `TRACK_URL` is the empty placeholder `const TRACK_URL = '';` at the
  top of `assets/js/track.js`. **It must be set to the live collector
  endpoint at deploy.** Until then, events are kept in
  `window.__bwsTrack` (per-visit only, never persisted) and nothing is
  sent anywhere.
- The beacon never throws: every send/track path is wrapped so a
  tracking failure can never break the page.
- The collector (server side, set up at deploy) stores events and
  resolves `country` from the request IP; the owner panel reads from
  that store.
