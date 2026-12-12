/* Landing Pages & Product Experiences — filters, live search and project
   detail modal. Scoped to the landing-pages gallery; does not affect other
   pages. Project detail content lives in <template> elements so it stays out
   of the visible document until a card is opened. */
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('lpGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.lp-card'));
  const filters = Array.from(document.querySelectorAll('.lp-filter'));
  const search = document.getElementById('lpSearch');
  const empty = document.getElementById('lpEmpty');
  let active = 'all';

  /* Live category counts ------------------------------------------------- */
  filters.forEach((btn) => {
    const key = btn.dataset.filter;
    const count = key === 'all' ? cards.length : cards.filter((c) => c.dataset.category === key).length;
    const slot = btn.querySelector('[data-count]');
    if (slot) slot.textContent = String(count).padStart(2, '0');
  });

  function update() {
    const q = (search ? search.value : '').trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const matchesFilter = active === 'all' || card.dataset.category === active;
      const matchesSearch = !q || (card.dataset.name || '').includes(q);
      const ok = matchesFilter && matchesSearch;
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      active = btn.dataset.filter || 'all';
      filters.forEach((f) => {
        const on = f === btn;
        f.classList.toggle('active', on);
        f.setAttribute('aria-pressed', String(on));
      });
      update();
    });
  });

  if (search) search.addEventListener('input', update);

  /* Project detail modal ------------------------------------------------- */
  const modal = document.getElementById('lpModal');
  const panel = modal ? modal.querySelector('.lp-modal-panel') : null;
  const content = document.getElementById('lpModalContent');
  const closeBtn = document.getElementById('lpModalClose');
  let lastFocus = null;

  if (modal && content && closeBtn) {
    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lp-modal-open');
      content.innerHTML = '';
      if (lastFocus) lastFocus.focus();
      lastFocus = null;
    }

    function openModal(key) {
      const tpl = document.getElementById('lp-detail-' + key);
      if (!tpl) return;
      content.innerHTML = '';
      content.appendChild(tpl.content.cloneNode(true));
      lastFocus = document.activeElement;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lp-modal-open');
      modal.scrollTop = 0;
      const scroller = modal.querySelector('.lp-modal-content');
      if (scroller) scroller.scrollTop = 0;
      closeBtn.focus();
    }

    document.querySelectorAll('[data-project]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.project));
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    content.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-detail]')) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
      if (e.key === 'Tab' && modal.classList.contains('open') && panel) {
        const focusables = Array.from(
          panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }
});
