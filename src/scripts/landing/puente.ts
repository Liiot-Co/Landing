import { draw, ease, lerp, move, pick, progress, seg, type Scene } from "./engine";

/** Trazo del puente, en px porque depende de la pantalla. `wave` lo hace vibrar como una cuerda. */
export function bridgePath(W: number, H: number, mobile: boolean, wave = 0): string {
  const at = (x: number, y: number, k = 0) => `${x} ${H * (y + wave * k)}`;
  return mobile
    ? `M${at(-10, 0.47)}C${at(W * 0.25, 0.42, 1)} ${at(W * 0.35, 0.55, 1)} ${at(W * 0.5, 0.5, -1)}S${at(W * 0.8, 0.44, 1)} ${at(W + 10, 0.5)}`
    : `M${at(W * 0.04, 0.47)}C${at(W * 0.16, 0.41, 1)} ${at(W * 0.3, 0.6, 1)} ${at(W * 0.42, 0.53, -1)}S${at(W * 0.56, 0.42, 1)} ${at(W * 0.66, 0.47, 1)}S${at(W * 0.86, 0.52, -1)} ${at(W * 0.96, 0.45)}`;
}

export function puente(el: HTMLElement): Scene {
  const photo = pick(el, ".cuadro img");
  const path = pick<SVGPathElement>(el, ".tz path");
  const left = pick(el, ".p1");
  const right = pick(el, ".p2");

  return {
    el,
    measure({ W, H, mobile }) {
      path.setAttribute("d", bridgePath(W, H, mobile));
    },
    update(f, box) {
      const { W } = f;
      const p = progress(f, box);
      const e = ease(p / 0.75);
      photo.style.transform = f.still ? "none" : `scale(${lerp(1.22, 1.02, e)})`;
      draw(path, f.still ? 1 : seg(p, 0.15, 0.85));
      const gap = f.still || f.mobile ? 0 : (1 - e) * W * 0.03;
      move(left, gap, 0);
      move(right, -gap, 0);
    },
  };
}
