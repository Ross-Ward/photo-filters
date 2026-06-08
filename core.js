/* FOUNDRY-BUILT · Photo Filters — shared core engine (pure, zero dependencies).
   Our own point operations (grayscale/sepia/invert/brightness/contrast/threshold) and
   3x3 convolution (blur/sharpen/edge/emboss) over RGBA pixel arrays from canvas.
   UMD: window.FilterCore / require. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FilterCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;

  // point ops return a NEW array (Uint8ClampedArray-compatible)
  function point(data, fn) {
    const out = new Uint8ClampedArray(data.length);
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = fn(data[i], data[i + 1], data[i + 2]);
      out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = data[i + 3];
    }
    return out;
  }
  const grayscale = d => point(d, (r, g, b) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; return [y, y, y]; });
  const invert = d => point(d, (r, g, b) => [255 - r, 255 - g, 255 - b]);
  const sepia = d => point(d, (r, g, b) => [0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b]);
  const brightness = (d, amt) => point(d, (r, g, b) => [r + amt, g + amt, b + amt]);
  const contrast = (d, c) => { const f = (259 * (c + 255)) / (255 * (259 - c)); return point(d, (r, g, b) => [f * (r - 128) + 128, f * (g - 128) + 128, f * (b - 128) + 128]); };
  const threshold = (d, t) => point(d, (r, g, b) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; const v = y >= t ? 255 : 0; return [v, v, v]; });

  // 3x3 convolution; kernel = [9], divisor + bias optional
  function convolve(data, w, h, kernel, divisor, bias) {
    divisor = divisor || kernel.reduce((a, v) => a + v, 0) || 1;
    bias = bias || 0;
    const out = new Uint8ClampedArray(data.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) for (let kx = -1; kx <= 1; kx++) {
        const px = Math.min(w - 1, Math.max(0, x + kx)), py = Math.min(h - 1, Math.max(0, y + ky));
        const k = kernel[(ky + 1) * 3 + (kx + 1)], idx = (py * w + px) * 4;
        r += data[idx] * k; g += data[idx + 1] * k; b += data[idx + 2] * k;
      }
      const o = (y * w + x) * 4;
      out[o] = clamp(r / divisor + bias); out[o + 1] = clamp(g / divisor + bias); out[o + 2] = clamp(b / divisor + bias); out[o + 3] = data[o + 3];
    }
    return out;
  }
  const KERNELS = {
    blur: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
    edge: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
    emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2]
  };

  function apply(data, w, h, name, amt) {
    switch (name) {
      case "grayscale": return grayscale(data);
      case "invert": return invert(data);
      case "sepia": return sepia(data);
      case "brightness": return brightness(data, amt == null ? 30 : amt);
      case "contrast": return contrast(data, amt == null ? 40 : amt);
      case "threshold": return threshold(data, amt == null ? 128 : amt);
      case "blur": return convolve(data, w, h, KERNELS.blur);
      case "sharpen": return convolve(data, w, h, KERNELS.sharpen);
      case "edge": return convolve(data, w, h, KERNELS.edge, 1, 0);
      case "emboss": return convolve(data, w, h, KERNELS.emboss, 1, 128);
      default: return data;
    }
  }

  return { apply, point, convolve, grayscale, invert, sepia, brightness, contrast, threshold, KERNELS };
});
