import { ease, frameBox, move, pick, progress, seg, type Scene } from "./engine";

export function junte(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const title = pick(el, "h2");
  const body = pick(el, "p");

  return {
    el,
    update(f, box) {
      const { W, H } = f;
      const p = progress(f, box);
      const rest = 1 - ease(p / (f.mobile ? 0.7 : 0.55));
      frameBox(
        shot,
        W * (f.mobile ? 0.12 : 0.3) * rest,
        H * 0.24 * rest,
        W * (1 - (f.mobile ? 0.24 : 0.6) * rest),
        f.visibleH - (f.visibleH - H * 0.52) * rest,
        28 * rest,
      );
      body.style.opacity = String(f.mobile ? seg(p, 0.45, 0.7) : seg(p, 0.3, 0.5));
      move(title, f.still || f.mobile ? 0 : rest * W * 0.2, 0);
    },
  };
}
