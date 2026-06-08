/* FOUNDRY-BUILT · Photo to Cartoon / Art Filter — Foundry Tools (web). Uses FilterCore.
   Apply our own filters (grayscale/sepia/invert/blur/sharpen/edge/emboss/threshold) to a
   local image and download. Pixels processed in the browser; nothing uploaded. */
(function () {
  "use strict";
  const { el, download, dropzone, readFile } = RW;
  const app = document.getElementById("app");
  let img = null, original = null, w = 0, h = 0;

  const FILTERS = ["grayscale", "sepia", "invert", "blur", "sharpen", "edge", "emboss", "threshold", "brightness", "contrast"];

  function render() {
    const dz = el("div.rw-drop", null, "Drop an image, or click to choose.");
    dropzone(dz, load, { accept: "image/*" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-row", { id: "filters", style: { marginTop: ".8rem", flexWrap: "wrap" } },
        ...FILTERS.map(f => el("button.rw-btn.ghost", { onclick: () => apply(f) }, f)),
        el("button.rw-btn", { onclick: reset }, "↺ Reset")),
      el("div", { id: "wrap", style: { textAlign: "center", margin: "1rem 0" } }),
      el("div.rw-row", { style: { justifyContent: "center" } }, el("button.rw-btn", { onclick: save }, "Download PNG"))));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    document.getElementById("wrap").replaceChildren(el("p.rw-note", null, "Add an image to start."));
  }

  async function load(files) {
    const url = await readFile(files[0], "url"); const im = new Image();
    await new Promise(r => { im.onload = r; im.src = url; }); img = im;
    const max = 900, scale = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    w = Math.round(im.naturalWidth * scale); h = Math.round(im.naturalHeight * scale);
    const cv = canvas(); cv.getContext("2d").drawImage(im, 0, 0, w, h);
    original = cv.getContext("2d").getImageData(0, 0, w, h);
    show(original);
  }
  function canvas() { let cv = document.getElementById("cv"); if (!cv) { cv = el("canvas", { id: "cv", style: { maxWidth: "100%", height: "auto", borderRadius: "8px", border: "1px solid var(--rw-line)" } }); } cv.width = w; cv.height = h; return cv; }
  function show(imageData) { const cv = canvas(); cv.getContext("2d").putImageData(imageData, 0, 0); document.getElementById("wrap").replaceChildren(cv); }

  let current = null;
  function apply(name) {
    if (!original) return;
    const base = current || original;
    const out = FilterCore.apply(base.data, w, h, name);
    current = new ImageData(out, w, h);
    show(current);
  }
  function reset() { if (original) { current = null; show(original); } }
  function save() { const cv = document.getElementById("cv"); if (cv) cv.toBlob(b => download(b, "filtered.png"), "image/png"); }
  render();
})();
