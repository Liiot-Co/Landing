import { clamp, lerp, pickAll, progress, seg, type Scene } from "./engine";

/**
 * Avance en escritorio: cada mensaje se queda quieto un buen tramo de scroll y
 * los cambios ocurren entre medio. 0, 1 y 2 son los tres mensajes en reposo.
 */
const paced = (raw: number) => clamp((raw - 0.24) / 0.14) + clamp((raw - 0.6) / 0.14);

export function que(el: HTMLElement): Scene {
  const photos = pickAll(el, ".capa img");
  const layers = pickAll(el, ".capa");
  const beats = pickAll(el, ".mensaje");

  return {
    el,
    update(f, box) {
      const raw = progress(f, box);
      // Con movimiento reducido se salta de un mensaje al siguiente, sin mezcla.
      const p = f.still ? Math.round(Math.min(1, raw * 1.25) * 2) : f.mobile
          ? raw * 2.5
          : paced(raw);
      const toSecond = seg(p, 0.45, 1);
      const toThird = seg(p, 1.4, 2);

      layers[1].style.clipPath = `inset(0 0 0 ${100 - toSecond * 100}%)`;
      layers[2].style.clipPath = `inset(${100 - toThird * 100}% 0 0 0)`;
      if (f.still) for (const photo of photos) photo.style.transform = "none";
      else {
        const shift = `translate(${-f.mx * 18}px,${-f.my * 14}px)`;
        [raw, raw - 0.35, raw - 0.7].forEach((t, i) => {
          photos[i].style.transform = `${shift} scale(${lerp(1.05, 1.14, clamp(t / 0.45))})`;
        });
      }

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
