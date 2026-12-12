/* ==========================================================================
   Meta Ads & Advertising Creatives — page interactions
   Lightbox · carousel deck · video player · reveal-on-scroll
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;

  /* ------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------ */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".ma-reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
  }

  /* ------------------------------------------------------------------
     Asset paths + carousel data
     ------------------------------------------------------------------ */
  var BASE = "../assets/Ad%20Creatives/VNR%20Meta%20ads/";
  var THUMB = "../assets/Ad%20Creatives/_thumbnails/";

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  function buildSlides(count, thumbPrefix, fullDir, fullName, label) {
    var slides = [];
    for (var i = 1; i <= count; i++) {
      slides.push({
        thumb: THUMB + thumbPrefix + i + ".jpg",
        full: BASE + fullDir + "/" + i + ".png",
        alt: label + " — slide " + i + " of " + count
      });
    }
    return slides;
  }

  var carousels = {
    btech: {
      title: "B.Tech Degree Completion Carousel",
      client: "VNR Educational Services · Carousel ad",
      desc: "A six-slide sequence that moves from the B.Tech-not-completed problem to credit transfer, eligibility and a completion enquiry.",
      note: "Six uploaded slides, displayed in order.",
      slides: buildSlides(6, "vnr-btech-carousel-", "Caroseul/B.Tech%20degree%20Carousel%20Ad", "B.Tech Degree Completion", "B.Tech degree completion carousel")
    },
    ug: {
      title: "UG Online & Distance Admissions Carousel",
      client: "Abhyasa Educational Services · Carousel ad",
      desc: "Seven slides introducing UG admission options, university choices, popular programmes, the case for online/distance study and the admission-support next step.",
      note: "Seven uploaded slides. The set includes a closing enquiry slide and a numbered alternate.",
      slides: buildSlides(7, "abhyasa-ug-carousel-", "Caroseul/UG%20-%20Online%20%26%20Distance%20Admissions%20Carousel%20-%20Ad%20post", "UG admissions", "Abhyasa UG admissions carousel")
    },
    pg: {
      title: "PG Online & Distance Admissions Carousel",
      client: "Abhyasa Educational Services · Carousel ad",
      desc: "Seven slides covering PG admissions, university options, popular PG courses, why online/distance education works, and the admission-support and enquiry sequence.",
      note: "Seven uploaded slides. The set includes a closing enquiry slide and a numbered alternate.",
      slides: buildSlides(7, "abhyasa-pg-carousel-", "Caroseul/PG%20-%20Online%20%26%20Distance%20Admissions%20Carousel%20-%20Ad%20post", "PG admissions", "Abhyasa PG admissions carousel")
    }
  };

  /* ------------------------------------------------------------------
     Carousel deck
     ------------------------------------------------------------------ */
  var deck = doc.getElementById("carousel-deck");
  var carImage = doc.getElementById("carousel-image");
  var carCaption = doc.getElementById("carousel-caption");
  var carClient = doc.getElementById("carousel-client");
  var carTitle = doc.getElementById("carousel-title");
  var carDesc = doc.getElementById("carousel-desc");
  var carIndexEl = doc.getElementById("carousel-index");
  var carTotalEl = doc.getElementById("carousel-total");
  var carDots = doc.getElementById("carousel-dots");
  var carThumbs = doc.getElementById("carousel-thumbs");
  var carNote = doc.getElementById("carousel-note");
  var tabs = Array.prototype.slice.call(doc.querySelectorAll("[data-carousel]"));
  var activeKey = "btech";
  var activeIndex = 0;

  function activeCarousel() { return carousels[activeKey]; }

  function renderDots() {
    var car = activeCarousel();
    carDots.innerHTML = "";
    carThumbs.innerHTML = "";
    car.slides.forEach(function (slide, i) {
      var dot = doc.createElement("button");
      dot.type = "button";
      dot.className = "ma-dot";
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
      dot.addEventListener("click", function () { goTo(i); });
      carDots.appendChild(dot);

      var thumb = doc.createElement("button");
      thumb.type = "button";
      thumb.className = "ma-thumb";
      thumb.setAttribute("aria-label", "Show slide " + (i + 1));
      thumb.setAttribute("aria-current", i === activeIndex ? "true" : "false");
      var img = doc.createElement("img");
      img.src = slide.thumb;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      thumb.appendChild(img);
      thumb.addEventListener("click", function () { goTo(i); });
      carThumbs.appendChild(thumb);
    });
  }

  function renderCarousel() {
    var car = activeCarousel();
    var slide = car.slides[activeIndex];
    if (!slide) { return; }
    carImage.src = slide.thumb;
    carImage.alt = slide.alt;
    carCaption.textContent = "Slide " + (activeIndex + 1) + " of " + car.slides.length;
    carClient.textContent = car.client;
    carTitle.textContent = car.title;
    carDesc.textContent = car.desc;
    carIndexEl.textContent = pad(activeIndex + 1);
    carTotalEl.textContent = "/ " + pad(car.slides.length);
    carNote.textContent = car.note;
    carDots.querySelectorAll(".ma-dot").forEach(function (dot, i) {
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
    carThumbs.querySelectorAll(".ma-thumb").forEach(function (thumb, i) {
      thumb.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
    // Keep the active thumbnail visible by scrolling the strip only — never the page.
    var currentThumb = carThumbs.querySelectorAll(".ma-thumb")[activeIndex];
    if (currentThumb) {
      var stripWidth = carThumbs.clientWidth;
      var thumbLeft = currentThumb.offsetLeft;
      var thumbWidth = currentThumb.offsetWidth;
      var target = thumbLeft - Math.max(0, (stripWidth - thumbWidth) / 2);
      carThumbs.scrollLeft = Math.max(0, target);
    }
  }

  function goTo(index) {
    var total = activeCarousel().slides.length;
    activeIndex = (index + total) % total;
    renderCarousel();
  }

  function setCarousel(key) {
    if (!carousels[key]) { return; }
    activeKey = key;
    activeIndex = 0;
    tabs.forEach(function (tab) {
      tab.setAttribute("aria-pressed", tab.getAttribute("data-carousel") === key ? "true" : "false");
    });
    renderDots();
    renderCarousel();
  }

  if (deck && carImage) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { setCarousel(tab.getAttribute("data-carousel")); });
    });
    doc.querySelectorAll("[data-car-prev]").forEach(function (btn) {
      btn.addEventListener("click", function () { goTo(activeIndex - 1); });
    });
    doc.querySelectorAll("[data-car-next]").forEach(function (btn) {
      btn.addEventListener("click", function () { goTo(activeIndex + 1); });
    });
    deck.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(activeIndex - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(activeIndex + 1); }
    });
    setCarousel("btech");

    doc.querySelectorAll("[data-open-carousel]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-open-carousel");
        setCarousel(key);
        var section = doc.getElementById("carousel-ads");
        if (section) { section.scrollIntoView({ behavior: "smooth", block: "start" }); }
        window.setTimeout(function () { deck.focus({ preventScroll: true }); }, 450);
      });
    });
  }

  /* ------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------ */
  var lightbox = doc.getElementById("lightbox");
  var lbImage = doc.getElementById("lb-image");
  var lbCaption = doc.getElementById("lb-caption");
  var lbCount = doc.getElementById("lb-count");
  var lbGroup = [];
  var lbIndex = 0;
  var lbLastFocus = null;

  function isVideo(item) {
    var full = item.getAttribute("data-full") || "";
    return /\.mp4($|\?)/i.test(full);
  }

  function openLightbox(item) {
    var groupName = item.getAttribute("data-lb-group");
    lbGroup = Array.prototype.slice.call(doc.querySelectorAll('[data-lb-group="' + groupName + '"]')).filter(function (entry) {
      return !isVideo(entry);
    });
    lbIndex = lbGroup.indexOf(item);
    if (lbIndex < 0) { lbIndex = 0; }
    lbLastFocus = doc.activeElement;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    syncScrollLock();
    var closeBtn = lightbox.querySelector("[data-lb-close]");
    if (closeBtn) { closeBtn.focus(); }
  }

  function renderLightbox() {
    var item = lbGroup[lbIndex];
    if (!item) { return; }
    var full = item.getAttribute("data-full");
    var caption = item.getAttribute("data-caption") || "";
    var meta = item.getAttribute("data-meta") || "";
    var sourceImg = item.querySelector("img");
    lbImage.src = full;
    lbImage.alt = sourceImg ? sourceImg.alt : caption;
    lbCaption.innerHTML = "";
    var text = doc.createElement("span");
    text.textContent = caption;
    lbCaption.appendChild(text);
    if (meta) {
      var small = doc.createElement("small");
      small.textContent = meta;
      lbCaption.appendChild(small);
    }
    lbCount.textContent = pad(lbIndex + 1) + " / " + pad(lbGroup.length);
  }

  function stepLightbox(direction) {
    if (!lbGroup.length) { return; }
    lbIndex = (lbIndex + direction + lbGroup.length) % lbGroup.length;
    renderLightbox();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lbImage.removeAttribute("src");
    syncScrollLock();
    if (lbLastFocus && typeof lbLastFocus.focus === "function") { lbLastFocus.focus({ preventScroll: true }); }
  }

  doc.querySelectorAll("[data-lb-group]").forEach(function (item) {
    item.addEventListener("click", function () {
      if (isVideo(item)) {
        openVideo(
          item.getAttribute("data-full"),
          (item.querySelector("img") || {}).src || "",
          item.getAttribute("data-caption") || "Video",
          item.getAttribute("data-meta") || ""
        );
      } else {
        openLightbox(item);
      }
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-lb-close]").forEach(function (btn) { btn.addEventListener("click", closeLightbox); });
    lightbox.querySelectorAll("[data-lb-prev]").forEach(function (btn) { btn.addEventListener("click", function () { stepLightbox(-1); }); });
    lightbox.querySelectorAll("[data-lb-next]").forEach(function (btn) { btn.addEventListener("click", function () { stepLightbox(1); }); });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) { closeLightbox(); }
    });
  }

  /* ------------------------------------------------------------------
     Video player
     ------------------------------------------------------------------ */
  var videoModal = doc.getElementById("video-modal");
  var videoPlayer = doc.getElementById("video-player");
  var vmTitle = doc.getElementById("vm-title");
  var vmClient = doc.getElementById("vm-client");
  var vmLastFocus = null;

  function openVideo(src, poster, title, client) {
    if (!videoModal || !videoPlayer || !src) { return; }
    vmLastFocus = doc.activeElement;
    videoPlayer.src = src;
    if (poster) { videoPlayer.poster = poster; }
    videoPlayer.load();
    vmTitle.textContent = title || "Video";
    vmClient.textContent = client || "";
    videoModal.classList.add("is-open");
    videoModal.setAttribute("aria-hidden", "false");
    syncScrollLock();
    var closeBtn = videoModal.querySelector("[data-vm-close]");
    if (closeBtn) { closeBtn.focus(); }
    var playPromise = videoPlayer.play();
    if (playPromise && typeof playPromise.catch === "function") { playPromise.catch(function () {}); }
  }

  function closeVideo() {
    if (!videoModal) { return; }
    videoModal.classList.remove("is-open");
    videoModal.setAttribute("aria-hidden", "true");
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.removeAttribute("src");
      videoPlayer.removeAttribute("poster");
      videoPlayer.load();
    }
    syncScrollLock();
    if (vmLastFocus && typeof vmLastFocus.focus === "function") { vmLastFocus.focus({ preventScroll: true }); }
  }

  doc.querySelectorAll("[data-video]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openVideo(
        btn.getAttribute("data-video"),
        btn.getAttribute("data-poster"),
        btn.getAttribute("data-title"),
        btn.getAttribute("data-client")
      );
    });
  });

  if (videoModal) {
    videoModal.querySelectorAll("[data-vm-close]").forEach(function (btn) { btn.addEventListener("click", closeVideo); });
    videoModal.addEventListener("click", function (event) {
      if (event.target === videoModal) { closeVideo(); }
    });
  }

  /* ------------------------------------------------------------------
     Shared modal helpers
     ------------------------------------------------------------------ */
  function syncScrollLock() {
    var anyOpen = (lightbox && lightbox.classList.contains("is-open")) || (videoModal && videoModal.classList.contains("is-open"));
    body.style.overflow = anyOpen ? "hidden" : "";
  }

  doc.addEventListener("keydown", function (event) {
    var videoOpen = videoModal && videoModal.classList.contains("is-open");
    var lbOpen = lightbox && lightbox.classList.contains("is-open");

    if (event.key === "Escape") {
      if (videoOpen) { closeVideo(); return; }
      if (lbOpen) { closeLightbox(); return; }
    }

    if (lbOpen && !videoOpen) {
      if (event.key === "ArrowLeft") { event.preventDefault(); stepLightbox(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); stepLightbox(1); }
      if (event.key === "Tab") { trapFocus(lightbox, event); }
    }

    if (videoOpen && event.key === "Tab") {
      trapFocus(videoModal, event);
    }
  });

  function trapFocus(container, event) {
    var focusables = Array.prototype.slice.call(container.querySelectorAll('button, [href], video, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (!focusables.length) { return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && doc.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && doc.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
})();
