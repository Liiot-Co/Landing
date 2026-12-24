import { clamp, ease, lerp, move, pick, pickAll, progress, type Scene } from "./engine";

export function repetir(el: HTMLElement): Scene {
  const rows = pickAll(el, ".filas > div");
  const photo = pick(el, ".ph");
  const texts = [pick(el, "h2"), pick(el, "p")];

  return {
    el,
    update(f, box) {
      const { W, H } = f;
      const p = progress(f, box);
      const k = f.still ? 0.3 : clamp((f.pos - box.top + H) / (3 * H));
      const opacity = String(1 - 0.6 * ease((p - 0.45) / 0.5));
      rows.forEach((row, i) => {
        const x = i % 2 ? -W * 0.9 + k * W * 0.8 : -k * W * 0.8;
        row.style.transform = `translateX(${x}px)`;
        row.style.opacity = opacity;
      });
      if (f.still) {
        for (const node of [photo, ...texts]) node.style.transform = "none";
        return;
      }
      move(photo, -f.mx * 26, lerp(H * 0.1, -H * 0.05, p) - f.my * 20);
      for (const text of texts) move(text, 0, lerp(H * 0.1, 0, ease(p / 0.5)));
    },
  };
}
