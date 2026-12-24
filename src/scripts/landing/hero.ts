import { ease, frameBox, lerp, move, pick, progress, type Scene } from "./engine";

export function hero(el: HTMLElement): Scene {
  const shot = pick(el, ".shot");
  const photo = pick(shot, "img");
  const first = pick(el, ".w1");
  const last = pick(el, ".w3");
  const eyes = pick<SVGGElement>(el, ".ojos");
  const hand = pick<SVGGElement>(el, ".mano");

  return {
    el,
    alive: true,
    update(f, box) {
      const { W, H } = f;
      const e = ease(progress(f, box) / 0.6);
      const m = W * 0.012 * e;
      frameBox(shot, m, m, W - 2 * m, lerp(f.visibleH, H, e) - 2 * m, 28 * e);
      photo.style.transform = f.still ? "none" : `scale(${lerp(1.1, 1, e)})`;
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
