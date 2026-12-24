import { clamp, ease, pick, pickAll, seg, type Scene } from "./engine";

/** Opacidad de cada palabra antes de que pase la línea: conserva 3:1 sobre la foto. */
const DIM = "0.75";
/** Momento en que la línea llega a cada palabra. */
const ARRIVALS = [0.02, 0.21, 0.49];

type Point = [number, number];
interface Word {
  l: number;
  r: number;
  y: number;
}

/** Recorrido de la línea por la base de las tres palabras hasta el isotipo. */
function route([a, b, c]: Word[], g: number, width: number, [fx, fy]: Point): string {
  const curves: Point[][] = [];
  const to = (...points: Point[]) => curves.push(points);
  const edge = (x: number) => Math.min(width - 6, x);

  if (b.l < a.r + g * 0.1) {
    // Palabras apiladas (celular): la línea dobla por los bordes.
    const xr = width - 7;
    const xl = 7;
    to([a.l + g * 0.6, a.y - g * 0.04], [a.r - g * 0.5, a.y + g * 0.03], [a.r, a.y]);
    to([xr - g * 0.2, a.y - g * 0.03], [xr, a.y + g * 0.05], [xr, a.y + g * 0.4]);
    to([xr, b.y - g * 0.05], [b.r - g * 0.1, b.y], [b.r - g * 0.5, b.y]);
    to([b.r - g * 1.3, b.y - g * 0.04], [b.l + g * 0.9, b.y + g * 0.04], [b.l + g * 0.1, b.y]);
    to([b.l - g * 0.5, b.y - g * 0.02], [xl, b.y + g * 0.05], [xl, b.y + g * 0.55]);
    to([xl, c.y - g * 0.02], [c.l + g * 0.1, c.y + g * 0.02], [c.l + g * 0.5, c.y]);
    to([c.l + g * 1.1, c.y - g * 0.04], [c.r - g * 0.6, c.y + g * 0.03], [c.r - g * 0.1, c.y]);
    to([c.r + g * 0.5, c.y - g * 0.02], [c.r + g * 0.5, c.y + g * 0.55], [c.r - g * 0.2, c.y + g * 0.6]);
    to([c.l + g * 0.9, c.y + g * 0.68], [fx - g * 0.12, c.y + g * 0.6], [fx - g * 0.08, c.y + g * 1.7]);
    to([fx - g * 0.05, c.y + g * 2.6], [fx - g * 0.2, fy - g * 0.6], [fx, fy]);
  } else {
    to([a.l + g * 0.6, a.y - g * 0.05], [a.r - g * 0.5, a.y + g * 0.03], [a.r - g * 0.05, a.y]);
    to([a.r + g * 0.22, a.y - g * 0.02], [b.l - g * 0.34, b.y + g * 0.02], [b.l + g * 0.12, b.y + g * 0.02]);
    to([b.l + g * 1.1, b.y + g * 0.02], [b.r - g * 0.9, b.y - g * 0.05], [b.r - g * 0.12, b.y]);
    to([edge(b.r + g * 0.16), b.y + g * 0.03], [edge(b.r + g * 0.1), b.y + g * 0.3], [b.r - g * 0.5, b.y + g * 0.36]);
    to([b.r - g * 1.5, b.y + g * 0.46], [c.r + g * 0.7, c.y + g * 0.06], [c.r - g * 0.05, c.y + g * 0.02]);
    to([c.r - g * 0.8, c.y - g * 0.04], [c.l + g * 0.7, c.y + g * 0.05], [c.l + g * 0.1, c.y + g * 0.03]);
    to([c.l - g * 0.35, c.y + g * 0.02], [fx - g * 0.12, fy - g * 0.3], [fx, fy]);
  }

  const text = (points: Point[]) => points.flat().map((v) => v.toFixed(1)).join(" ");
  return `M${text([[-10, a.y + g * 0.04]])}${curves.map((points) => `C${text(points)}`).join("")}`;
}

export function cierre(el: HTMLElement): Scene {
  const frame = pick(el, ".marco");
  const line = pick<SVGPathElement>(el, ".linea path");
  const mark = pick<SVGSVGElement>(el, ".firma");
  const pieces = pickAll<SVGPathElement>(mark, "path");
  const words = [".z1", ".z2", ".z3"].map((selector) => pick(el, selector));

  return {
    el,
    // Mide la posición real de las palabras; se repite al cambiar tamaño y al cargar fuentes.
    measure() {
      const size = parseFloat(getComputedStyle(words[0]).fontSize);
      const boxes = words.map((word) => ({
        l: word.offsetLeft,
        r: word.offsetLeft + word.offsetWidth,
        y: word.offsetTop + size * 0.93,
      }));
      const outer = frame.getBoundingClientRect();
      const inner = mark.getBoundingClientRect();
      const scale = inner.height / 48;
      line.setAttribute(
        "d",
        route(boxes, size, frame.clientWidth, [
          inner.left - outer.left + 2.52 * scale,
          inner.top - outer.top + 6.08 * scale,
        ]),
      );
    },
    update(f, box) {
      const u = f.still ? 1 : clamp((f.pos - box.top - f.H * (f.mobile ? 0.04 : 0.18)) / (f.H * 1.1));

      // La cabeza avanza hasta el isotipo y luego la cola se recoge.
      const head = clamp(u / 0.7);
      const tail = f.still ? 1 : ease((u - 0.64) / 0.27);
      line.style.strokeDasharray = `${Math.max(0, head - tail)} 3`;
      line.style.strokeDashoffset = String(-tail);
      line.style.opacity = head - tail < 0.004 ? "0" : "1";

      words.forEach((word, i) => {
        word.style.opacity = u >= ARRIVALS[i] ? "1" : DIM;
      });

      const fill = seg(u, 0.88, 0.98);
      pieces.forEach((piece, i) => {
        const v = clamp((u - 0.69 - i * 0.045) / 0.1);
        piece.style.strokeDashoffset = String(1 - v);
        piece.style.opacity = v < 0.01 ? "0" : "1";
        piece.style.fillOpacity = String(fill);
        piece.style.strokeOpacity = String(1 - fill);
      });
    },
  };
}
