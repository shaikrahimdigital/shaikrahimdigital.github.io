/* ==========================================================================
   LinkedIn B2B Campaigns — page-scoped interactions
   1. Accessible <dialog> image lightbox for [data-li-zoom] triggers.
   Loaded only on pages/b2b-projects.html. Scroll reveal comes from
   js/meta-ads-campaigns.js, shared navigation from js/main.js.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var dialog = doc.getElementById("li-lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var stageImg = dialog.querySelector("[data-li-lb-img]");
  var caption = dialog.querySelector("[data-li-lb-caption]");
  var counter = dialog.querySelector("[data-li-lb-counter]");
  var titleEl = dialog.querySelector("[data-li-lb-title]");
  var btnPrev = dialog.querySelector("[data-li-lb-prev]");
  var btnNext = dialog.querySelector("[data-li-lb-next]");
  var btnClose = dialog.querySelector("[data-li-lb-close]");

  /* Collect every zoomable item and keep its group (galleries stay separate). */
  var items = Array.prototype.slice.call(doc.querySelectorAll("[data-li-zoom]"));
  if (!items.length) return;

  var index = 0;
  var currentList = items;
  var lastTrigger = null;

  function groupOf(el) {
    return el.getAttribute("data-li-group") || "general";
  }
  function fullSrc(el) {
    return el.getAttribute("data-full") || el.getAttribute("href") || "";
  }
  function captionOf(el) {
    return el.getAttribute("data-caption") || "";
  }
  function titleOf(el) {
    return el.getAttribute("data-title") || "Creative preview";
  }
  function labelOf(el) {
    return el.getAttribute("data-counter-label") || "Image";
  }

  /* Items that share the clicked item's group, in document order. */
  function groupItems(el) {
    var g = groupOf(el);
    return items.filter(function (n) {
      return groupOf(n) === g;
    });
  }

  function render() {
    var el = currentList[index];
    if (!el) return;
    var src = fullSrc(el);
    if (stageImg.getAttribute("src") !== src) stageImg.setAttribute("src", src);
    stageImg.setAttribute("alt", el.getAttribute("data-alt") || captionOf(el) || titleOf(el));
    caption.textContent = captionOf(el);
    titleEl.textContent = titleOf(el);
    var total = currentList.length;
    counter.textContent = labelOf(el) + " " + (index + 1) + " / " + total;
    var single = total < 2;
    btnPrev.hidden = single;
    btnNext.hidden = single;
    /* Keep focus inside the dialog on the active control. */
    if (!single) {
      btnPrev.disabled = false;
      btnNext.disabled = false;
    }
  }

  function open(el) {
    lastTrigger = el;
    currentList = groupItems(el);
    index = currentList.indexOf(el);
    if (index < 0) index = 0;
    render();
    if (!dialog.open) dialog.showModal();
    doc.documentElement.classList.add("li-lb-open");
    if (btnClose) btnClose.focus();
  }
  function close() {
    if (dialog.open) dialog.close();
  }
  function step(dir) {
    if (currentList.length < 2) return;
    index = (index + dir + currentList.length) % currentList.length;
    render();
  }

  /* Open from any element carrying data-li-zoom (thumbnails, links). */
  items.forEach(function (el) {
    el.addEventListener("click", function (event) {
      var href = el.getAttribute("href");
      /* Real links to external product pages keep normal behaviour. */
      if (el.tagName === "A" && href && !el.hasAttribute("data-full")) return;
      event.preventDefault();
      open(el);
    });
  });

  if (btnPrev) btnPrev.addEventListener("click", function () { step(-1); });
  if (btnNext) btnNext.addEventListener("click", function () { step(1); });
  if (btnClose) btnClose.addEventListener("click", close);

  /* Clicking the dimmed backdrop closes the dialog. */
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) close();
  });

  dialog.addEventListener("close", function () {
    doc.documentElement.classList.remove("li-lb-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
    else if (event.key === "Escape") { event.preventDefault(); close(); }
  });

  /* Expose a tiny API for the optional gallery "view all" buttons. */
  doc.querySelectorAll("[data-li-open-first]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var g = btn.getAttribute("data-li-open-first");
      var first = items.filter(function (n) { return groupOf(n) === g; })[0];
      if (first) open(first);
    });
  });
})();
