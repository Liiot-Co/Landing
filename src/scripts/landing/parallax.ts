import { move, pickAll, type Scene } from "./engine";

/** Escenas de collage: cada `[data-par]` se desplaza según su distancia al centro. */
export function parallax(el: HTMLElement): Scene {
  const items = pickAll(el, "[data-par]").map((node) => ({
    node,
    travel: Number(node.dataset.par),
    center: 0,
  }));

  const pinned = el.querySelector(".pin") !== null;

  return {
    el,
    measure() {
      for (const item of items) item.center = item.node.offsetTop + item.node.offsetHeight / 2;
    },
    update(f, box) {
      // Escena fija (escritorio): el recorrido sigue el avance y se centra a la mitad.
      const d = f.pos - box.top;
      const range = Math.max(1, box.height - f.H);
      const p = d < 0 ? d / f.H : d > range ? 1 + (d - range) / f.H : d / range;
      const fixed = pinned && !f.mobile;

      for (const { node, travel, center } of items) {
        if (f.still) {
          node.style.transform = "none";
          continue;
        }
        // Acotado: una escena lejana no debe salirse de su sitio y tapar a otra.
        const c = Math.max(-1.5, Math.min(1.5, fixed ? (0.5 - p) * 0.6 : (box.top + center - f.pos - f.H / 2) / f.H));
        move(node, -f.mx * travel * 0.25, -c * travel * (f.mobile ? 0.4 : 1) - f.my * travel * 0.2);
      }
    },
  };
}
