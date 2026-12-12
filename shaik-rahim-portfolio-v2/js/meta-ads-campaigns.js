/* ==========================================================================
   Meta Ads Campaigns — page interactions
   Scroll reveal · creative gallery filters
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  doc.documentElement.classList.add("mc-js");

  /* ------------------------------------------------------------------
     Scroll reveal (same behaviour as the shared gallery script)
     ------------------------------------------------------------------ */
  var items = Array.prototype.slice.call(doc.querySelectorAll(".mc-reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (item) { observer.observe(item); });
  } else {
    items.forEach(function (item) { item.classList.add("is-in"); });
  }

  /* ------------------------------------------------------------------
     Creative gallery filters
     ------------------------------------------------------------------ */
  var filters = Array.prototype.slice.call(doc.querySelectorAll("[data-filter]"));
  var filterItems = Array.prototype.slice.call(doc.querySelectorAll("#creative-showcase [data-cat]"));
  var blocks = Array.prototype.slice.call(doc.querySelectorAll("#creative-showcase .ma-showcase-block"));
  var status = doc.getElementById("filter-status");
  if (!filters.length || !filterItems.length) { return; }

  function applyFilter(key) {
    var shown = 0;

    filterItems.forEach(function (item) {
      var cats = (item.getAttribute("data-cat") || "").split(/\s+/);
      var visible = key === "all" || cats.indexOf(key) !== -1;
      item.hidden = !visible;
      if (visible) { shown++; }
    });

    blocks.forEach(function (block) {
      var candidates = Array.prototype.slice.call(block.querySelectorAll("[data-cat]"));
      var anyVisible = candidates.some(function (item) { return !item.hidden; });
      block.hidden = !anyVisible;
    });

    filters.forEach(function (button) {
      var active = button.getAttribute("data-filter") === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (status) {
      var label = (filters.filter(function (b) { return b.getAttribute("data-filter") === key; })[0] || {}).textContent || "All Campaign Creatives";
      var unit = shown === 1 ? " item" : " items";
      status.textContent = key === "all"
        ? "Showing all campaign creatives (" + shown + unit + ")."
        : "Showing " + label.trim() + " (" + shown + unit + ").";
    }
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.getAttribute("data-filter"));
    });
  });
})();
