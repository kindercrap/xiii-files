const dialog = document.querySelector("#image-viewer");
const dialogImage = dialog?.querySelector("img");
const dialogCaption = dialog?.querySelector("figcaption");

document.querySelectorAll("[data-zoom]").forEach(button => {
  button.addEventListener("click", () => {
    const image = button.querySelector("img");
    if (!dialog || !dialogImage || !image) return;
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt;
    if (dialogCaption) dialogCaption.textContent = button.dataset.caption || image.alt;
    dialog.showModal();
  });
});

dialog?.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

dialog?.querySelector("button")?.addEventListener("click", () => dialog.close());

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && dialog?.open) dialog.close();
});
