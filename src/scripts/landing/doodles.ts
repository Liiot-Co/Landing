/** Une puntos calculados en un trazo; `t` va de 0 a 1. */
const plot = (steps: number, at: (t: number) => [number, number]) =>
  Array.from({ length: steps + 1 }, (_, i) => at(i / steps).map((v) => v.toFixed(1)).join(" "));

export const STROKES = ["#FF6A33", "#FFD6C2", "#B48AE8"];

/** Figuras de una sola línea, centradas en el toque. `s` es su radio en px. */
export const DOODLES: ((s: number) => string)[] = [
  // Flor con tallo.
  (s) => {
    const petals = plot(160, (t) => {
      const a = Math.PI / 2 + t * Math.PI;
      const r = s * 0.8 * Math.cos(5 * (a - Math.PI / 2) - Math.PI / 2);
      return [r * Math.cos(a), r * Math.sin(a)];
    });
    return `M${petals.join("L")}C${s * 0.25} ${s * 0.7} ${-s * 0.3} ${s * 1.1} ${s * 0.1} ${s * 1.8}`;
  },
  // Rizos, como el nudo del que sale el trazo.
  (s) =>
    `M${plot(200, (t) => {
      const a = t * Math.PI * 2 * 4;
      const r = s * 0.42 * Math.sin(Math.PI * t);
      return [(t - 0.5) * s * 3.4 - r * Math.sin(a) * 1.3, r * Math.cos(a)];
    }).join("L")}`,
  // Corazón.
  (s) =>
    `M${plot(120, (t) => {
      const a = t * Math.PI * 2;
      const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      return [(s / 18) * 16 * Math.sin(a) ** 3, (-s / 18) * y];
    }).join("L")}`,
  // Sol en espiral.
  (s) =>
    `M${plot(260, (t) => {
      const a = t * Math.PI * 2 * 4;
      const rays = t > 0.75 ? 0.22 * Math.sin((t - 0.75) * 4 * Math.PI * 24) * Math.min(1, (t - 0.75) * 20) : 0;
      const r = s * (Math.min(t / 0.75, 1) * 0.6 + rays);
      return [r * Math.cos(a), r * Math.sin(a)];
    }).join("L")}`,
];
