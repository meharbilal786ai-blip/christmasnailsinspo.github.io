/* Beautiful Women Style — first-party tracking beacon.
   Included on every page. Country is resolved server-side from IP
   at deploy — no client-side geo here. */

const TRACK_URL = ''; // Set to the live collector endpoint at deploy.

(function () {
  'use strict';

  /* Per-visit queue when TRACK_URL is empty. Never throws. */
  window.__bwsTrack = window.__bwsTrack || [];

  function deviceType() {
    var w = window.screen ? window.screen.width : 0;
    var touch =
      'ontouchstart' in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
    if (w <= 767) return 'mobile';
    if (w <= 1024) return touch ? 'tablet' : 'desktop';
    return 'desktop';
  }

  function parseOS(ua) {
    if (/Windows NT/i.test(ua)) return 'Windows';
    if (/Mac OS X/i.test(ua)) return 'macOS';
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Other';
  }

  function parseBrowser(ua) {
    if (/Edg\//i.test(ua)) return 'Edge';
    if (/OPR\/|Opera/i.test(ua)) return 'Opera';
    if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'Chrome';
    if (/Firefox\//i.test(ua)) return 'Firefox';
    if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return 'Safari';
    return 'Other';
  }

  function baseFields() {
    var ua = navigator.userAgent || '';
    return {
      page: location.href,
      referrer: document.referrer || '',
      device: deviceType(),
      os: parseOS(ua),
      browser: parseBrowser(ua),
      screen: (window.screen ? window.screen.width + 'x' + window.screen.height : ''),
      language: navigator.language || '',
      timezone: (function () {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        } catch (e) {
          return '';
        }
      })(),
    };
  }

  var queue = [];

  function send(events) {
    if (!TRACK_URL) {
      /* No collector configured: keep per-visit only, never throw. */
      window.__bwsTrack.push.apply(window.__bwsTrack, events);
      return;
    }
    try {
      var payload = JSON.stringify({ events: events });
      if (navigator.sendBeacon) {
        var ok = navigator.sendBeacon(
          TRACK_URL,
          new Blob([payload], { type: 'application/json' })
        );
        if (ok) return;
      }
      /* Fallback when sendBeacon is unavailable or declines. */
      fetch(TRACK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(function () {});
    } catch (e) {
      /* Tracking must never break the page. */
    }
  }

  function track(event, extra) {
    try {
      var data = baseFields();
      data.event = event;
      data.ts = new Date().toISOString();
      if (extra) {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k)) {
            data[k] = extra[k];
          }
        }
      }
      queue.push(data);
      flush();
    } catch (e) {
      /* Never throw. */
    }
  }

  var flushTimer = null;
  function flush() {
    if (flushTimer) return;
    flushTimer = window.setTimeout(function () {
      flushTimer = null;
      if (queue.length === 0) return;
      var batch = queue.splice(0, queue.length);
      send(batch);
    }, 1000);
  }

  /* Flush any remaining events when the page is left. */
  window.addEventListener('pagehide', function () {
    if (queue.length === 0) return;
    var batch = queue.splice(0, queue.length);
    send(batch);
  });

  /* ---------- Events ---------- */

  /* Pageview on load. */
  track('pageview', {});

  /* Look page open: <body data-look="<slug>">. */
  var look = document.body && document.body.getAttribute('data-look');
  if (look) {
    track('look_open', { look: look });
  }

  /* Ad impression: once per slot when >=50% visible. */
  var slots = document.querySelectorAll('.ad-slot');
  if (slots.length > 0 && 'IntersectionObserver' in window) {
    var seen = new Set();
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var slot = entry.target.getAttribute('data-slot') || '';
          if (seen.has(slot)) return;
          seen.add(slot);
          track('ad_impression', { slot: slot });
        });
      },
      { threshold: 0.5 }
    );
    slots.forEach(function (slot) {
      observer.observe(slot);
    });
  }

  /* Ad click: any click inside an .ad-slot. */
  document.addEventListener('click', function (e) {
    var slotEl = e.target && e.target.closest ? e.target.closest('.ad-slot') : null;
    if (slotEl) {
      track('ad_click', { slot: slotEl.getAttribute('data-slot') || '' });
    }

    /* Outbound click: any link to pinterest.com. */
    var link = e.target && e.target.closest ? e.target.closest('a[href*="pinterest.com"]') : null;
    if (link) {
      track('outbound', { href: link.getAttribute('href') || '' });
    }
  });
})();
