import { draw, pick, type Scene } from "./engine";

export function giro(el: HTMLElement): Scene {
  const path = pick<SVGPathElement>(el, "path");
  return {
    el,
    update(f, box) {
      draw(path, f.still ? 1 : (f.pos - box.top + f.H * 0.85) / (f.H * 0.5));
    },
  };
}
