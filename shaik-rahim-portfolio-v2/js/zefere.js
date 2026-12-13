(() => {
  const main = document.querySelector(".zn-main");
  const dialog = main?.querySelector(".zn-lightbox");
  const image = dialog?.querySelector("img");
  const caption = dialog?.querySelector("figcaption");

  if (!main || !(dialog instanceof HTMLDialogElement) || !image || !caption) return;

  main.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target.closest("[data-zn-preview]") : null;
    if (!target) return;

    image.src = target.dataset.full;
    image.alt = target.dataset.alt || "";
    caption.textContent = target.dataset.title || image.alt;
    dialog.showModal();
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog || (event.target instanceof Element && event.target.closest("[data-zn-close]"))) {
      dialog.close();
    }
  });

  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => image.removeAttribute("src"));
})();
