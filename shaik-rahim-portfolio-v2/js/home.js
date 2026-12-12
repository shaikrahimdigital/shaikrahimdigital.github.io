/* Homepage-only interactions: scroll reveal for .lp-reveal elements.
   Loaded only on index.html; does not touch the shared header/footer. */
(function () {
  'use strict';
  var els = document.querySelectorAll('.lp-reveal');
  if (!els.length) return;

  function showAll() {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  if (!('IntersectionObserver' in window)) { showAll(); return; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { showAll(); return; }

  var groups = '.lp-skill-grid, .lp-proj-grid, .lp-stat-strip, .lp-proof-stats, ' +
               '.lp-cert-grid, .lp-soft-grid, .lp-ap-grid, .lp-gallery-grid, .lp-tool-clusters';

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, i) {
      if (!entry.isIntersecting) return;
      var delay = entry.target.closest(groups) ? i * 55 : 0;
      window.setTimeout(function () { entry.target.classList.add('in'); }, delay);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(function (el) { obs.observe(el); });
})();
