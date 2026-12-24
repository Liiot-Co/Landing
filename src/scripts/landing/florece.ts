import { clamp, ease, lerp, pickAll, type Scene } from "./engine";
import { parallax } from "./parallax";

/** Orden en que se abre el collage en escritorio: cada frase llega con su foto. */
const PHOTOS_AT = [-0.55, -0.1, 0.36, 0.14];
const WORDS_AT = [-0.5, 0.04, 0.4];
const BODY_AT = 0.52;
const SPAN = 0.26;

/** Escena 4: las fotos se abren una por una, desde su centro, y luego flotan. */
export function florece(el: HTMLElement): Scene {
  const drift = parallax(el);
  const photos = pickAll(el, ".ph");
  const words = pickAll(el, ".w");
  const body = pickAll(el, "p");
  let tops: number[] = [];

  return {
    el,
    measure(f) {
      drift.measure?.(f);
      tops = [...photos, ...words, ...body].map((node) => node.offsetTop);
    },
    update(f, box) {
      drift.update(f, box);
      // Antes de fijarse avanza de -1 a 0; fija, de 0 a 1.
      const d = f.pos - box.top;
      const p = d < 0 ? d / f.H : d / Math.max(1, box.height - f.H);
      const at = [...PHOTOS_AT, ...WORDS_AT, BODY_AT];

      [...photos, ...words, ...body].forEach((node, i) => {
        const open = f.still
          ? 1
          : f.mobile
            ? ease((d + f.H * 0.98 - tops[i]) / (f.H * 0.32))
            : ease(clamp((p - at[i]) / SPAN));
        if (i < photos.length) {
          node.style.clipPath = `inset(${50 * (1 - open)}% round 28px)`;
          node.style.scale = String(lerp(0.8, 1, open));
        } else {
          node.style.opacity = String(open);
          node.style.translate = `0 ${lerp(48, 0, open)}px`;
        }
      });
    },
  };
}
