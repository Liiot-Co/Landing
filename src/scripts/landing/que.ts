import { clamp, frameBox, lerp, pick, pickAll, progress, seg, type Scene } from "./engine";

/**
 * Avance en escritorio: cada mensaje se queda quieto un buen tramo de scroll y
 * los cambios ocurren entre medio. 0, 1 y 2 son los tres mensajes en reposo.
 */
const paced = (raw: number) => clamp((raw - 0.24) / 0.14) + clamp((raw - 0.6) / 0.14);

export function que(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const shade = pick(el, ".shade");
  const layers = pickAll(el, ".capa");
  const beats = pickAll(el, ".mensaje");

  return {
    el,
    update(f, box) {
      const { W, H } = f;
      const raw = progress(f, box);
      // Con movimiento reducido se salta de un mensaje al siguiente, sin mezcla.
      const p = f.still ? Math.round(Math.min(1, raw * 1.25) * 2) : f.mobile
          ? raw * 2.5
          : paced(raw);
      const toSecond = seg(p, 0.45, 1);
      const toThird = seg(p, 1.4, 2);

      if (f.mobile) {
        frameBox(
          shot,
          lerp(W * 0.06, 0, toThird),
          lerp(H * 0.13, 0, toThird),
          lerp(W * 0.88, W, toThird),
          lerp(H * 0.46, f.visibleH, toThird),
          lerp(28, 0, toThird),
        );
      } else {
        const x = lerp(lerp(W * 0.04, W * 0.56, toSecond), W * 0.04, toThird);
        frameBox(shot, x, H * 0.15, lerp(W * 0.4, W * 0.92, toThird), H * 0.72, 28);
      }
      layers[1].style.clipPath = `inset(0 0 0 ${100 - toSecond * 100}%)`;
      layers[2].style.clipPath = `inset(${100 - toThird * 100}% 0 0 0)`;
      shade.style.opacity = String(toThird);

      const opacities = f.still
        ? [0, 1, 2].map((i) => (i === p ? 1 : 0))
        : [
            1 - seg(p, 0.35, 0.6),
            seg(p, 0.75, 1) * (1 - seg(p, 1.35, 1.55)),
            seg(p, 1.8, 2),
          ];
      opacities.forEach((opacity, i) => {
        beats[i].style.opacity = String(opacity);
        beats[i].style.transform = f.still ? "none" : `translateY(${(1 - opacity) * 26}px)`;
      });
    },
  };
}
