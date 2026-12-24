import { ease, frameBox, lerp, move, pick, progress, seg, type Scene } from "./engine";

export function hero(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const first = pick(el, ".w1");
  const last = pick(el, ".w3");
  const hint = pick(el, ".bajar");
  const eyes = pick<SVGGElement>(el, ".ojos");
  const hand = pick<SVGGElement>(el, ".mano");

  return {
    el,
    alive: true,
    update(f, box) {
      const { W, H } = f;
      const e = ease(progress(f, box) / 0.85);
      // El icono de scroll se va en cuanto se empieza a bajar.
      const hidden = seg(progress(f, box), 0.04, 0.22);
      hint.style.opacity = String(1 - hidden);
      hint.style.visibility = hidden > 0.99 ? "hidden" : "visible";
      const full = lerp(f.visibleH, H, e);
      if (f.mobile) {
        frameBox(shot, W * 0.1 * e, H * 0.33 * e, lerp(W, W * 0.8, e), lerp(full, H * 0.36, e), 28 * e);
      } else {
        frameBox(shot, W * 0.3 * e, H * 0.2 * e, lerp(W, W * 0.36, e), lerp(full, H * 0.66, e), 28 * e);
      }
      if (f.still) {
        first.style.transform = last.style.transform = "none";
        eyes.removeAttribute("transform");
        hand.removeAttribute("transform");
        return;
      }
      move(first, 0, -e * H * 0.02);
      move(last, 0, e * H * 0.02);

      // Lii mira hacia el puntero, parpadea cada 4,2 s y saluda.
      const blink = f.time % 4.2 < 0.13 ? 0.1 : 1;
      const x = (f.mx * 9).toFixed(1);
      const y = (100 + f.my * 7).toFixed(1);
      eyes.setAttribute("transform", `translate(${x} ${y}) scale(1 ${blink}) translate(0 -100)`);
      hand.setAttribute("transform", `translate(0 ${(Math.sin(f.time * 2) * 3).toFixed(1)})`);
    },
  };
}
