import { lerp, pickAll, progress, type Scene } from "./engine";

/** El ojo acompaña al puntero. */
export function bleepy(el: HTMLElement): Scene {
  const photos = pickAll(el, ".cuadro img");
  return {
    el,
    update(f, box) {
      const zoom = lerp(1.14, 1.06, progress(f, box));
      const transform = f.still
        ? "none"
        : `translate(${f.mx * 34}px,${f.my * 26}px) scale(${zoom})`;
      for (const photo of photos) photo.style.transform = transform;
    },
  };
}
