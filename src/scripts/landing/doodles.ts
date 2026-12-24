/**
 * Garabatos de un solo trazo, siempre con curvas, como la línea de la página.
 * Cada figura recibe `s`, su radio en px, y queda centrada en el origen.
 */
type Doodle = (s: number) => string;

/** Une puntos calculados en un trazo; `t` va de 0 a 1. */
const plot = (steps: number, at: (t: number) => [number, number]) =>
  `M${Array.from({ length: steps + 1 }, (_, i) =>
    at(i / steps)
      .map((v) => v.toFixed(1))
      .join(" "),
  ).join("L")}`;

/** Escala un trazo dibujado a mano en una caja de -1 a 1 (solo comandos M y C absolutos). */
const drawn =
  (d: string): Doodle =>
  (s) =>
    d.replace(/-?\d*\.?\d+/g, (n) => ` ${(Number(n) * s).toFixed(1)}`);

const flor: Doodle = (s) => {
  const petals = plot(160, (t) => {
    const a = Math.PI / 2 + t * Math.PI;
    const r = s * 0.8 * Math.cos(5 * t * Math.PI - Math.PI / 2);
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  return `${petals}C${s * 0.25} ${s * 0.7} ${-s * 0.3} ${s * 1.1} ${s * 0.1} ${s * 1.8}`;
};

/** Como el nudo del que sale el trazo. */
const rizos: Doodle = (s) =>
  plot(200, (t) => {
    const a = t * Math.PI * 2 * 4;
    const r = s * 0.42 * Math.sin(Math.PI * t) ** 1.7;
    return [(t - 0.5) * s * 3.4 - r * Math.sin(a) * 1.3, r * Math.cos(a)];
  });

const corazon: Doodle = (s) =>
  plot(120, (t) => {
    const a = t * Math.PI * 2;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return [(s / 18) * 16 * Math.sin(a) ** 3, (-s / 18) * y];
  });

const infinito: Doodle = (s) =>
  plot(120, (t) => {
    const a = Math.PI / 2 + t * Math.PI * 2;
    const k = (s * 1.3) / (1 + Math.sin(a) ** 2);
    return [k * Math.cos(a), k * Math.sin(a) * Math.cos(a) * 1.25];
  });

const estrella: Doodle = (s) =>
  plot(160, (t) => {
    const a = t * Math.PI * 2 - Math.PI / 2;
    const r = s * (0.62 + 0.3 * Math.cos(5 * t * Math.PI * 2) + 0.06 * Math.cos(10 * t * Math.PI * 2));
    return [r * Math.cos(a), r * Math.sin(a)];
  });

const mariposa = drawn(
  "M0 .75C-.04 .4 .04 .1 0 -.2C.25 -.95 1.05 -.95 .95 -.3C.88 .1 .4 .12 0 .05C.5 .1 .75 .45 .55 .7C.38 .9 .1 .6 0 .2C-.1 .6 -.38 .9 -.55 .7C-.75 .45 -.5 .1 0 .05C-.4 .12 -.88 .1 -.95 -.3C-1.05 -.95 -.25 -.95 0 -.2C.02 -.5 .12 -.8 .3 -.95",
);

const nube = drawn(
  "M-.9 .4C-1.3 .35 -1.25 -.2 -.8 -.2C-.8 -.68 -.2 -.85 0 -.45C.2 -.85 .82 -.68 .76 -.15C1.2 -.18 1.25 .38 .85 .4C.4 .44 -.4 .44 -.95 .38",
);

const ave = drawn(
  "M-1.25 .05C-.95 -.6 -.35 -.6 -.05 .1C.06 .42 .32 .3 .2 .06C.1 -.12 -.08 0 -.02 .14C.3 -.62 .95 -.65 1.25 -.1",
);

const hoja = drawn(
  "M-.85 .95C-.35 .75 .05 .05 .55 -.75C-.35 -.75 -.8 -.15 -.42 .5C.3 .55 .72 .05 .55 -.75",
);

const luna = drawn("M.35 -.88C-.8 -.95 -1.15 .75 .1 .92C.5 .97 .82 .75 .92 .48C.1 .7 -.42 -.25 .38 -.9");

/** Lii: su silueta, y la misma línea entra a sonreír. */
const lii = drawn(
  "M-.75 .1C-.76 -.1 -.75 -.28 -.75 -.42C-.75 -.64 -.65 -.74 -.44 -.74C-.25 -.74 -.1 -.74 .02 -.74C.46 -.74 .8 -.38 .8 .05C.8 .48 .44 .84 .02 .84C-.4 .84 -.74 .52 -.75 .1C-.7 .34 -.42 .46 -.08 .44C.22 .42 .42 .26 .44 -.02",
);

export const FIGURAS = {
  flor,
  mariposa,
  rizos,
  corazon,
  nube,
  hoja,
  ave,
  estrella,
  infinito,
  luna,
  lii,
};

/** Dibujos con significado para las páginas de servicio. */
export const ICONOS = {
  libro: drawn(
    "M0 .6C-.3 .35 -.7 .35 -1 .5C-1.03 .1 -1.03 -.3 -1 -.6C-.7 -.75 -.3 -.7 0 -.45C.3 -.7 .7 -.75 1 -.6C1.03 -.3 1.03 .1 1 .5C.7 .35 .3 .35 0 .6C.02 .3 .02 -.1 0 -.45",
  ),
  video: drawn(
    "M-.5 -.9C-.2 -1 .2 -1 .5 -.9C.62 -.4 .62 .4 .5 .9C.2 1 -.2 1 -.5 .9C-.62 .4 -.62 -.4 -.5 -.9M-.2 -.32C-.22 -.1 -.22 .1 -.2 .32C0 .22 .2 .1 .34 0C.2 -.1 0 -.22 -.2 -.32",
  ),
  charla: drawn(
    "M-.7 .85C-.5 .7 -.45 .6 -.45 .42C-1.15 .1 -1.05 -.8 0 -.8C1.05 -.8 1.1 .5 0 .5C-.15 .5 -.35 .72 -.7 .85M-.35 -.25C-.2 .08 .2 .08 .35 -.25",
  ),
  lupa: drawn(
    "M.35 .3C.9 -.2 .5 -.95 -.15 -.9C-.85 -.85 -.95 .1 -.35 .4C-.1 .52 .15 .48 .35 .3C.55 .5 .75 .7 .95 .92",
  ),
  carta: drawn(
    "M-1 -.6C-.4 -.66 .4 -.66 1 -.6C1.04 -.2 1.04 .2 1 .6C.4 .66 -.4 .66 -1 .6C-1.04 .2 -1.04 -.2 -1 -.6C-.6 -.2 -.3 .1 0 .1C.3 .1 .6 -.2 1 -.6",
  ),
  taza: drawn(
    "M-.7 -.3C-.7 .4 -.5 .8 0 .8C.5 .8 .7 .4 .7 -.3C.3 -.4 -.3 -.4 -.7 -.3M.68 -.1C1.15 -.2 1.1 .45 .58 .4M-.2 -.55C-.4 -.72 .02 -.82 -.18 -1M.2 -.55C0 -.72 .42 -.82 .22 -1",
  ),
  firma: drawn(
    "M-1.6 .2C-1.2 -.9 -.9 -.8 -1.1 .1C-1.2 .6 -.8 .3 -.6 -.1C-.5 .4 -.3 .3 -.1 -.1C0 .4 .2 .3 .3 -.05C.5 .5 .7 -.6 .9 -.2C1 .2 1.2 .1 1.7 -.1",
  ),
};

export const DOODLES: Doodle[] = Object.values(FIGURAS);
export const STROKES = ["#FF6A33", "#FFD6C2", "#B48AE8"];
