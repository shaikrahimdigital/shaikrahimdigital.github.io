/* Website Designs — filters, live search and screenshot lightbox.
   Scoped to the gallery page; does not affect other pages. */
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('wdGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.wd-card'));
  const filters = Array.from(document.querySelectorAll('.wd-filter'));
  const search = document.getElementById('wdSearch');
  const empty = document.getElementById('wdEmpty');
  let active = 'all';

  function update() {
    const q = (search ? search.value : '').trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const matchesFilter = active === 'all' || card.dataset.category === active;
      const matchesSearch = (card.dataset.name || '').includes(q);
      const ok = matchesFilter && matchesSearch;
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      active = btn.dataset.filter;
      update();
    });
  });

  if (search) search.addEventListener('input', update);

  /* Lightbox */
  const lb = document.getElementById('wdLightbox');
  const lbImg = document.getElementById('wdLightboxImage');
  const closeBtn = document.getElementById('wdCloseLightbox');
  if (!lb || !lbImg || !closeBtn) return;

  let lastFocus = null;

  function openLightbox(src, alt, trigger) {
    lastFocus = trigger || null;
    lbImg.src = src;
    lbImg.alt = alt;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    lbImg.removeAttribute('src');
    lbImg.alt = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  grid.querySelectorAll('.wd-zoom').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(btn.dataset.image, btn.dataset.title + ' website screenshot', btn);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (event) => {
    if (event.target === lb) closeLightbox();
  });
  lb.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      closeBtn.focus();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lb.classList.contains('open')) closeLightbox();
  });
});
