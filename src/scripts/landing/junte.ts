import { ease, frameBox, lerp, move, pick, progress, seg, type Scene } from "./engine";

export function junte(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const title = pick(el, "h2");
  const body = pick(el, "p");

  return {
    el,
    update(f, box) {
      const { W, H } = f;
      const p = progress(f, box);
      const rest = 1 - ease(p / (f.mobile ? 0.6 : 0.4));
      const m = W * 0.012;
      const side = f.mobile ? 0.12 : 0.3;
      frameBox(
        shot,
        lerp(m, W * side, rest),
        lerp(m, H * 0.24, rest),
        lerp(W - 2 * m, W * (1 - 2 * side), rest),
        lerp(H - 2 * m, H * 0.52, rest),
        28,
      );
      body.style.opacity = String(f.mobile ? seg(p, 0.45, 0.7) : seg(p, 0.3, 0.5));
      move(title, f.still || f.mobile ? 0 : rest * W * 0.2, 0);
    },
  };
}
