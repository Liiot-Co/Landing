import { clamp, lerp, pick, pickAll, progress, seg, type Scene } from "./engine";

type Point = [number, number];

/** Nudo inicial del hilo, en fracciones del panel. Al ordenarse queda una línea vertical. */
const KNOT: Point[] = [
  [0.02, 0.16], [0.4, 0.02], [0.62, 0.3], [0.3, 0.4], [0.02, 0.5], [0.2, 0.2], [0.55, 0.22],
  [0.86, 0.4], [0.6, 0.66], [0.34, 0.6], [0.1, 0.62], [0.24, 0.92], [0.46, 0.86],
];
/** Desorden inicial de cada ficha: left %, top %, giro en grados. */
const MESS = [[4, 10, -7], [36, 27, 5], [8, 46, 4], [40, 63, -6], [14, 80, 8]];

export function custom(el: HTMLElement): Scene {
  const demo = pick(el, ".demo");
  const report = pick(el, ".reporte");
  const status = pick(el, ".reporte span");
  const thread = pick<SVGPathElement>(el, ".tz path");
  const chips = pickAll(el, ".ficha").map((node) => ({
    node,
    dot: pick(node, "i"),
    before: pick(node, ".antes"),
    after: pick(node, ".despues"),
  }));
  let w = 0;
  let h = 0;
  let demoTop = 0;

  return {
    el,
    measure() {
      w = demo.clientWidth;
      h = demo.clientHeight;
      demoTop = demo.getBoundingClientRect().top - el.getBoundingClientRect().top;
    },
    update(f, box) {
      const n = f.mobile;
      const p = f.still
        ? 1
        : n
          ? clamp((f.pos + f.H * 0.75 - box.top - demoTop) / (f.H * 0.6))
          : // El reporte queda listo al 70 % y el resto del scroll es para leerlo.
            clamp(progress(f, box) / 0.7);

      chips.forEach(({ node, dot, before, after }, i) => {
        const t = seg(p, 0.12 + i * 0.07, 0.5 + i * 0.07);
        const [left, top, turn] = MESS[i];
        node.style.left = `${lerp(left, n ? 12 : 21, t)}%`;
        node.style.top = `${lerp(top, 25 + i * 11, t)}%`;
        node.style.width = `${lerp(n ? 56 : 44, n ? 76 : 58, t)}%`;
        node.style.transform = `rotate(${turn * (1 - t)}deg)`;
        dot.style.background = t > 0.95 ? "#5A228B" : "#E04B66";
        before.style.opacity = String(1 - seg(t, 0.6, 0.8));
        after.style.opacity = String(seg(t, 0.8, 1));
      });

      const order = seg(p, 0.15, 0.8);
      const x = (n ? 0.12 : 0.21) * w + 26;
      const points = KNOT.map(([kx, ky], i) => {
        const y = 0.29 + (0.447 * i) / 12;
        return `${lerp(kx * w, x, order).toFixed(1)} ${(lerp(ky, y, order) * h).toFixed(1)}`;
      });
      thread.setAttribute("d", `M${points[0]}C${points.slice(1).join(" ")}`);
      const tint = seg(p, 0.35, 0.6);
      const rgb = [[251, 90], [249, 34], [246, 139]].map(([a, b]) => Math.round(lerp(a, b, tint)));
      thread.style.stroke = `rgb(${rgb.join(",")})`;

      report.style.opacity = String(seg(p, 0.1, 0.45));
      status.style.opacity = String(seg(p, 0.8, 0.92));
    },
  };
}
