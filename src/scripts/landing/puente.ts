import { draw, ease, frameBox, lerp, move, pick, progress, seg, type Scene } from "./engine";

/** Trazo del puente, en px porque depende de la pantalla. `wave` lo hace vibrar como una cuerda. */
export function bridgePath(W: number, H: number, mobile: boolean, wave = 0): string {
  const at = (x: number, y: number, k = 0) => `${x} ${H * (y + wave * k)}`;
  return mobile
    ? `M${at(-10, 0.47)}C${at(W * 0.25, 0.42, 1)} ${at(W * 0.35, 0.55, 1)} ${at(W * 0.5, 0.5, -1)}S${at(W * 0.8, 0.44, 1)} ${at(W + 10, 0.5)}`
    : `M${at(W * 0.04, 0.47)}C${at(W * 0.16, 0.41, 1)} ${at(W * 0.3, 0.6, 1)} ${at(W * 0.42, 0.53, -1)}S${at(W * 0.56, 0.42, 1)} ${at(W * 0.66, 0.47, 1)}S${at(W * 0.86, 0.52, -1)} ${at(W * 0.96, 0.45)}`;
}

export function puente(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const path = pick<SVGPathElement>(el, ".tz path");
  const left = pick(el, ".p1");
  const right = pick(el, ".p2");

  return {
    el,
    measure({ W, H, mobile }) {
      path.setAttribute("d", bridgePath(W, H, mobile));
    },
    update(f, box) {
      const { W, H } = f;
      const p = progress(f, box);
      const e = ease(p / 0.75);
      if (f.mobile) {
        frameBox(shot, lerp(W * 0.38, W * 0.06, e), H * 0.31, lerp(W * 0.24, W * 0.88, e), H * 0.38, 28);
      } else {
        const w = lerp(W * 0.05, W * 0.34, e);
        frameBox(shot, (W - w) / 2, lerp(H * 0.3, H * 0.12, e), w, lerp(H * 0.4, H * 0.78, e), 28);
      }
      draw(path, f.still ? 1 : seg(p, 0.15, 0.85));
      const gap = f.still || f.mobile ? 0 : (1 - e) * W * 0.145;
      move(left, gap, 0);
      move(right, -gap, 0);
    },
  };
}
