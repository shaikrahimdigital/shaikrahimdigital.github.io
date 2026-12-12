/* Creative Work — shared interactions
   - Gallery filtering (chips + selects)
   - Accessible preview modal: image lists / carousels / documents (slide paging)
   - HTML5 video player modal
   No dependencies, static-hosting friendly. */
(function () {
  'use strict';

  var doc = document;
  var SVG = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l4-4m-4 4l-4-4"/><path d="M4 21h16"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 13v6a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h6"/></svg>'
  };

  /* ------------------------------------------------------------------ */
  /* Filtering                                                          */
  /* ------------------------------------------------------------------ */
  function initFilters() {
    var controls = Array.prototype.slice.call(doc.querySelectorAll('[data-filter]'));
    if (!controls.length) return;

    var cards = Array.prototype.slice.call(doc.querySelectorAll('[data-cw-card]'));
    var sections = Array.prototype.slice.call(doc.querySelectorAll('[data-cw-section]'));
    var countEl = doc.querySelector('[data-result-count]');
    var emptyEl = doc.querySelector('[data-cw-empty]');

    function attrKey(k) { return { group: 'group', brand: 'brand', format: 'format', campaign: 'campaign', category: 'category' }[k] || k; }

    function state() {
      var s = {};
      controls.forEach(function (c) {
        if (c.tagName === 'SELECT') {
          s[c.getAttribute('data-filter')] = c.value;
        } else {
          var k = c.getAttribute('data-filter');
          if (c.getAttribute('aria-pressed') === 'true') s[k] = c.getAttribute('data-value');
        }
      });
      return s;
    }

    function apply() {
      var s = state();
      var visible = 0;
      cards.forEach(function (card) {
        var ok = true;
        Object.keys(s).forEach(function (k) {
          var v = s[k];
          if (!v || v === 'all') return;
          var actual = card.getAttribute('data-' + attrKey(k)) || '';
          if (actual !== v) ok = false;
        });
        card.style.display = ok ? '' : 'none';
        if (ok) visible++;
      });
      sections.forEach(function (sec) {
        var any = sec.querySelector('[data-cw-card]:not([style*="display: none"])');
        sec.hidden = !any;
      });
      if (countEl) countEl.textContent = visible;
      if (emptyEl) emptyEl.hidden = visible !== 0 || cards.length === 0;
    }

    controls.forEach(function (c) {
      if (c.tagName === 'SELECT') {
        c.addEventListener('change', apply);
      } else {
        c.addEventListener('click', function () {
          var group = c.getAttribute('data-filter');
          controls.forEach(function (o) {
            if (o.getAttribute('data-filter') === group) o.setAttribute('aria-pressed', 'false');
          });
          c.setAttribute('aria-pressed', 'true');
          apply();
        });
      }
    });

    apply();
  }

  /* ------------------------------------------------------------------ */
  /* Modal                                                              */
  /* ------------------------------------------------------------------ */
  var modal, stage, elBrand, elTitle, elCount, elMeta, elActions, btnPrev, btnNext;
  var lastFocus = null;
  var current = null; // { type, images, index, download, filename, meta, title, brand, autoplay }

  function buildModal() {
    modal = doc.createElement('div');
    modal.className = 'cw-scope cw-modal';
    modal.setAttribute('data-open', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Creative preview');
    modal.innerHTML =
      '<div class="cw-modal-dialog">' +
        '<div class="cw-modal-head">' +
          '<div><div class="cw-m-brand"></div><div class="cw-m-title"></div></div>' +
          '<div class="cw-m-count"></div>' +
          '<button class="cw-modal-close" type="button" aria-label="Close preview">' + SVG.close + '</button>' +
        '</div>' +
        '<div class="cw-modal-stage">' +
          '<button class="cw-nav-btn cw-nav-prev" type="button" aria-label="Previous item">' + SVG.prev + '</button>' +
          '<button class="cw-nav-btn cw-nav-next" type="button" aria-label="Next item">' + SVG.next + '</button>' +
        '</div>' +
        '<div class="cw-modal-foot">' +
          '<div class="cw-m-meta"></div>' +
          '<div class="cw-m-actions"></div>' +
        '</div>' +
      '</div>';
    doc.body.appendChild(modal);

    stage = modal.querySelector('.cw-modal-stage');
    elBrand = modal.querySelector('.cw-m-brand');
    elTitle = modal.querySelector('.cw-m-title');
    elCount = modal.querySelector('.cw-m-count');
    elMeta = modal.querySelector('.cw-m-meta');
    elActions = modal.querySelector('.cw-m-actions');
    btnPrev = modal.querySelector('.cw-nav-prev');
    btnNext = modal.querySelector('.cw-nav-next');

    modal.querySelector('.cw-modal-close').addEventListener('click', close);
    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });
    modal.addEventListener('mousedown', function (e) { if (e.target === modal) close(); });
    doc.addEventListener('keydown', onKey);
  }

  function clearStage() {
    while (stage.querySelector('.cw-media') || stage.querySelector('video') || stage.querySelector('iframe')) {
      var el = stage.querySelector('.cw-media') || stage.querySelector('video') || stage.querySelector('iframe');
      if (el) el.remove(); else break;
    }
  }

  function step(dir) {
    if (!current || current.type !== 'images' || current.images.length < 2) return;
    current.index = (current.index + dir + current.images.length) % current.images.length;
    renderImage();
  }

  function renderImage() {
    clearStage();
    var img = doc.createElement('img');
    img.className = 'cw-media';
    img.alt = (current.brand ? current.brand + ' — ' : '') + (current.title || 'Creative work preview');
    img.src = current.images[current.index];
    stage.appendChild(img);

    var multi = current.images.length > 1;
    btnPrev.style.display = multi ? '' : 'none';
    btnNext.style.display = multi ? '' : 'none';
    btnPrev.disabled = !multi ? true : false;
    btnNext.disabled = !multi ? true : false;
    elCount.textContent = multi ? (current.index + 1) + ' / ' + current.images.length : '';
    elCount.style.display = multi ? '' : 'none';

    // preload neighbours
    if (multi) {
      [current.index - 1, current.index + 1].forEach(function (i) {
        var j = (i + current.images.length) % current.images.length;
        var pre = new Image(); pre.src = current.images[j];
      });
    }
  }

  function renderVideo() {
    clearStage();
    var v = doc.createElement('video');
    v.className = 'cw-media';
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = 'metadata';
    if (current.poster) v.poster = current.poster;
    v.src = current.video;
    stage.appendChild(v);
    btnPrev.style.display = 'none';
    btnNext.style.display = 'none';
    elCount.style.display = 'none';
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* autoplay may be blocked; controls remain */ });
  }

  function renderActions() {
    elActions.innerHTML = '';
    if (current && current.download) {
      var a = doc.createElement('a');
      a.className = 'cw-btn cw-download';
      a.href = current.download;
      a.setAttribute('download', current.filename || '');
      a.innerHTML = SVG.download + '<span>' + (current.downloadLabel || 'Download original') + '</span>';
      elActions.appendChild(a);
    }
  }

  function open(config) {
    if (!modal) buildModal();
    current = config;
    elBrand.textContent = config.brand || '';
    elTitle.textContent = config.title || '';
    elMeta.textContent = config.meta || '';
    elCount.textContent = '';
    renderActions();

    if (config.type === 'video') {
      renderVideo();
    } else {
      config.index = config.index || 0;
      renderImage();
    }

    modal.setAttribute('data-open', 'true');
    modal.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('cw-lock');
    emFocus(modal.querySelector('.cw-modal-close'));
  }

  function emFocus(el) { if (el && el.focus) el.focus({ preventScroll: true }); }

  function close() {
    if (!modal) return;
    var v = stage.querySelector('video');
    if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
    modal.setAttribute('data-open', 'false');
    modal.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('cw-lock');
    clearStage();
    current = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (!modal || modal.getAttribute('data-open') !== 'true') return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'Tab') {
      // basic focus containment
      var f = modal.querySelectorAll('button, a[href], video, [tabindex]:not([tabindex="-1"])');
      var list = Array.prototype.filter.call(f, function (n) { return n.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Triggers                                                           */
  /* ------------------------------------------------------------------ */
  function base(trigger, key) { return trigger.getAttribute(key) || ''; }

  function buildImageList(trigger) {
    var b = trigger.getAttribute('data-slides-base');
    if (b) {
      var count = parseInt(trigger.getAttribute('data-slides-count') || '0', 10);
      var ext = trigger.getAttribute('data-slides-ext') || 'webp';
      var out = [];
      for (var i = 1; i <= count; i++) out.push(b + i + '.' + ext);
      return out;
    }
    var full = trigger.getAttribute('data-full');
    return full ? [full] : [];
  }

  function onClick(e) {
    var trigger = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!trigger) return;
    lastFocus = trigger;
    var action = trigger.getAttribute('data-action');
    if (action === 'video') {
      e.preventDefault();
      open({
        type: 'video',
        video: trigger.getAttribute('data-video'),
        poster: trigger.getAttribute('data-poster') || '',
        title: trigger.getAttribute('data-title') || '',
        brand: trigger.getAttribute('data-brand') || '',
        meta: trigger.getAttribute('data-meta') || '',
        download: trigger.getAttribute('data-download') || trigger.getAttribute('data-video'),
        filename: trigger.getAttribute('data-filename') || '',
        downloadLabel: trigger.getAttribute('data-download-label') || 'Download video'
      });
    } else if (action === 'doc') {
      e.preventDefault();
      var images = buildImageList(trigger);
      if (!images.length) return;
      open({
        type: 'images',
        images: images,
        index: 0,
        title: trigger.getAttribute('data-title') || '',
        brand: trigger.getAttribute('data-brand') || '',
        meta: trigger.getAttribute('data-meta') || '',
        download: trigger.getAttribute('data-download') || '',
        filename: trigger.getAttribute('data-filename') || '',
        downloadLabel: trigger.getAttribute('data-download-label') || 'Download original'
      });
    } else if (action === 'lightbox') {
      e.preventDefault();
      open({
        type: 'images',
        images: buildImageList(trigger),
        index: 0,
        title: trigger.getAttribute('data-title') || '',
        brand: trigger.getAttribute('data-brand') || '',
        meta: trigger.getAttribute('data-meta') || '',
        download: trigger.getAttribute('data-download') || '',
        filename: trigger.getAttribute('data-filename') || '',
        downloadLabel: trigger.getAttribute('data-download-label') || 'Download original'
      });
    }
  }

  function init() {
    initFilters();
    doc.addEventListener('click', onClick);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
