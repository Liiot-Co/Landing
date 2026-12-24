import { clamp, draw, ease, frameBox, lerp, pick, pickAll, progress, seg, type Scene } from "./engine";

/** Misión y visión: la foto crece y el texto se ilumina palabra por palabra al bajar. */
export function proposito(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const words = pickAll(el, ".texto span");
  const right = el.dataset.lado === "der";

  return {
    el,
    update(f, box) {
      const { W, H } = f;
      const p = progress(f, box);
      const e = f.still ? 1 : ease((f.pos - box.top + H * 0.6) / (H * 0.9));
      if (f.mobile) {
        const w = lerp(W * 0.5, W * 0.88, e);
        frameBox(shot, right ? W * 0.94 - w : W * 0.06, H * 0.11, w, H * 0.3, 28);
      } else {
        const w = lerp(W * 0.16, W * 0.36, e);
        const h = lerp(H * 0.4, H * 0.72, e);
        frameBox(shot, right ? W * 0.96 - w : W * 0.04, H * 0.51 - h / 2, w, h, 28);
      }
      // El texto termina de encenderse al 75 % y el resto es para leerlo completo.
      const lit = (f.still ? 1 : p / 0.75) * (words.length + 6);
      words.forEach((word, i) => {
        word.style.opacity = String(lerp(0.28, 1, clamp((lit - i) / 6)));
      });
    },
  };
}

/** Equipo: cada retrato se abre y su dibujo se traza. */
export function equipo(el: HTMLElement): Scene {
  const cards = pickAll(el, ".persona").map((card) => ({
    card,
    portrait: pick(card, ".retrato"),
    line: card.querySelector<SVGPathElement>(".retrato path"),
    top: 0,
  }));

  return {
    el,
    measure() {
      for (const item of cards) item.top = item.card.offsetTop;
    },
    update(f, box) {
      cards.forEach(({ portrait, line, top }, i) => {
        const start = box.top + top - f.H * 0.95 + (f.mobile ? 0 : i * f.H * 0.12);
        const p = f.still ? 1 : (f.pos - start) / (f.H * 0.6);
        portrait.style.clipPath = `inset(${50 * (1 - seg(p, 0, 0.6))}% round 28px)`;
        if (line) draw(line, seg(p, 0.35, 1.1));
      });
    },
  };
}

/** Cómo trabajamos: el trazo une los tres pasos y cada uno aparece a su llegada. */
export function pasos(el: HTMLElement): Scene {
  const path = pick<SVGPathElement>(el, ".tz path");
  const steps = pickAll(el, "li");
  return {
    el,
    update(f, box) {
      const p = f.still ? 1 : clamp((f.pos - box.top + f.H * 0.7) / (box.height * 0.8));
      draw(path, p);
      steps.forEach((step, i) => {
        const open = f.still ? 1 : seg(p, 0.05 + i * 0.28, 0.25 + i * 0.28);
        step.style.opacity = String(open);
        step.style.translate = `0 ${lerp(40, 0, open)}px`;
      });
    },
  };
}
