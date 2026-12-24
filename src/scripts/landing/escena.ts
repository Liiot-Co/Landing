import { clamp, draw, ease, move, pick, pickAll, progress, seg, type Frame, type Scene } from "./engine";

/** Posición en la página sin contar transformaciones, para no medir lo que la propia escena mueve. */
const place = (node: Element) => {
  let el = node instanceof HTMLElement ? node : node.closest<HTMLElement>("div,li,figure,section");
  const height = el?.offsetHeight ?? 0;
  let top = 0;
  while (el) {
    top += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }
  return { top, height };
};

/**
 * Largo en pantalla de un trazo con `non-scaling-stroke`: su SVG se estira y `pathLength`
 * dejaría la línea cortada. Devuelve 0 para los demás.
 */
const stretched = (path: SVGPathElement) => {
  const svg = path.ownerSVGElement;
  if (!svg || path.hasAttribute("pathLength")) return 0;
  const { width, height } = svg.viewBox.baseVal;
  const sx = svg.clientWidth / width;
  const sy = svg.clientHeight / height;
  const total = path.getTotalLength();
  let length = 0;
  let last = path.getPointAtLength(0);
  for (let i = 1; i <= 80; i++) {
    const point = path.getPointAtLength((total * i) / 80);
    length += Math.hypot((point.x - last.x) * sx, (point.y - last.y) * sy);
    last = point;
  }
  return length;
};

/**
 * Escena de las páginas de servicio, según los atributos de cada elemento:
 * - `data-par="-60"`: se desplaza con el scroll.
 * - `data-in="4"`: entra desde abajo girado esos grados.
 * - `data-draw`: trazo que se dibuja al pasar.
 */
export function escena(el: HTMLElement): Scene {
  const track = <T extends Element>(selector: string) =>
    pickAll<T>(el, selector).map((node) => ({ node, top: 0, height: 0 }));
  const floats = track<HTMLElement>("[data-par]");
  const entries = track<HTMLElement>("[data-in]");
  const strokes = track<SVGPathElement>("[data-draw]").map((item) => ({ ...item, length: 0 }));

  return {
    el,
    measure() {
      for (const item of [...floats, ...entries, ...strokes]) Object.assign(item, place(item.node));
      // Primero todas las lecturas y después las escrituras, para no recalcular la página en cada trazo.
      for (const item of strokes) item.length = stretched(item.node);
      for (const item of strokes) {
        if (item.length) item.node.style.strokeDasharray = `${item.length} ${item.length * 1.2}`;
      }
    },
    update(f) {
      for (const { node, top, height } of floats) {
        const c = Math.max(-1.5, Math.min(1.5, (top + height / 2 - f.pos - f.H / 2) / f.H));
        const travel = f.still ? 0 : Number(node.dataset.par) * (f.mobile ? 0.4 : 1);
        move(node, -f.mx * travel * 0.25, -c * travel - f.my * travel * 0.2);
      }
      for (const { node, top } of entries) {
        const t = f.still ? 1 : ease((f.pos + f.H - top) / (f.H * 0.4));
        node.style.transform =
          t === 1 ? "none" : `translateY(${(1 - t) * 70}px) rotate(${(1 - t) * Number(node.dataset.in)}deg)`;
      }
      for (const { node, top, height, length } of strokes) {
        const v = f.still ? 1 : clamp((f.pos + f.H * 0.9 - top) / Math.max(height, f.H * 0.4));
        draw(node, v);
        if (length) node.style.strokeDashoffset = String(length * (1 - v));
      }
    },
  };
}

/** Bleepy: un teléfono fijo cuya pantalla cambia con el scroll. En móvil los pasos van uno tras otro. */
export function historia(el: HTMLElement): Scene {
  const steps = pickAll(el, ".paso");
  const line = pick<SVGPathElement>(el, ".tz path");
  const last = steps.length - 1;
  const at = (f: Frame, i: number, p: number) => {
    const x = p * steps.length;
    const enter = i === 0 ? 1 : seg(x, i - 0.12, i + 0.12);
    const leave = i === last ? 0 : seg(x, i + 0.88, i + 1.12);
    return f.mobile ? 1 : clamp(enter - leave);
  };
  return {
    el,
    update(f, box) {
      const p = progress(f, box);
      draw(line, f.still ? 1 : 0.2 + p * 0.8);
      steps.forEach((step, i) => {
        const v = at(f, i, p);
        step.style.opacity = String(v);
        step.style.visibility = v < 0.01 ? "hidden" : "visible";
      });
    },
  };
}
