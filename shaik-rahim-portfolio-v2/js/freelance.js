/* ==========================================================================
   Freelance Experience — page interactions
   Reveal-on-scroll only. All other behaviour is native HTML/CSS.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".fl-reveal"));
  if (!revealItems.length) { return; }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) { return; }
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

  revealItems.forEach(function (item) { observer.observe(item); });
})();
