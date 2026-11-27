/* Beautiful Women Style — main.js
   Ad-slot collapse for unfilled slots.
   Filter chips are plain navigation links to board pages (no JS
   filtering) — there is intentionally no filter code here.
   No-ops gracefully when elements are absent. */

(function () {
  'use strict';

  /* ---------- Ad-slot collapse ----------
     After 8s, hide any .ad-slot that has no rendered creative:
     no child iframe with height > 0. Unfilled slots vanish instead
     of leaving an empty 300x250 box. */
  window.addEventListener('load', function () {
    window.setTimeout(function () {
      var slots = document.querySelectorAll('.ad-slot');
      slots.forEach(function (slot) {
        var iframes = slot.querySelectorAll('iframe');
        var filled = false;
        iframes.forEach(function (frame) {
          var h = frame.getBoundingClientRect().height;
          if (h > 0) {
            filled = true;
          }
        });
        if (!filled) {
          slot.style.display = 'none';
        }
      });
    }, 8000);
  });
})();
