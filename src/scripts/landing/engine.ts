/**
 * Motor de la landing: un solo `requestAnimationFrame` para todas las escenas.
 *
 * - Cada escena recibe su avance a partir del scroll suavizado de la página.
 * - Las escenas fuera de pantalla no se calculan.
 * - El ciclo se detiene cuando nada cambia y despierta con scroll, puntero o tamaño.
 */
export interface Box {
  top: number;
  height: number;
}

export interface Frame {
  /** Scroll suavizado, en px. */
  pos: number;
  /** Ancho útil y alto de una pantalla de escena (100svh). */
  W: number;
  H: number;
  /** Alto visible real: crece cuando el navegador móvil esconde su barra. */
  visibleH: number;
  mobile: boolean;
  /** `prefers-reduced-motion: reduce` */
  still: boolean;
  /** Puntero suavizado, de -0.5 a 0.5. */
  mx: number;
  my: number;
  /** Segundos desde el inicio. */
  time: number;
}

export interface Scene {
  el: HTMLElement;
  /** Lee medidas del DOM. Corre al iniciar, al cambiar el tamaño y al cargar fuentes. */
  measure?(frame: Frame): void;
  update(frame: Frame, box: Box): void;
  /** Animación propia, independiente del scroll: mantiene vivo el ciclo mientras se ve. */
  alive?: boolean;
}

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));

/** Avance de una escena fija, de 0 a 1. */
export const progress = (f: Frame, box: Box) =>
  clamp((f.pos - box.top) / Math.max(1, box.height - f.H));

export const move = (el: HTMLElement, x: number, y: number) => {
  el.style.transform = `translate(${x}px,${y}px)`;
};

export const frameBox = (
  el: HTMLElement,
  left: number,
  top: number,
  width: number,
  height: number,
  radius: number,
) => {
  Object.assign(el.style, {
    inset: "auto",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    borderRadius: `${radius}px`,
  });
};

/** Dibuja un trazo con `pathLength="1"` hasta `v` (0 a 1). */
export const draw = (path: SVGElement, v: number) => {
  const u = clamp(v);
  path.style.strokeDashoffset = String(1 - u);
  path.style.opacity = u < 0.005 ? "0" : "1";
};

export const pick = <T extends Element = HTMLElement>(root: ParentNode, selector: string): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Landing: falta ${selector}`);
  return el;
};

export const pickAll = <T extends Element = HTMLElement>(root: ParentNode, selector: string) =>
  Array.from(root.querySelectorAll<T>(selector));

/** Suavizado de la referencia (por cuadro a 60 Hz), independiente de los Hz de la pantalla. */
const damp = (perFrame: number, dt: number) => 1 - Math.pow(1 - perFrame, dt / (1000 / 60));

export function startEngine(root: HTMLElement, scenes: Scene[]) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = window.matchMedia("(max-width: 760px)");
  const controller = new AbortController();
  const { signal } = controller;
  const boxes = new Map<Scene, Box>();
  const wasVisible = new Map<Scene, boolean>();

  let raf = 0;
  let last = 0;
  let dirty = true;
  let targetX = 0;
  let targetY = 0;
  const start = performance.now();

  const frame: Frame = {
    pos: window.scrollY,
    W: 0,
    H: 0,
    visibleH: 0,
    mobile: narrow.matches,
    still: reduced.matches,
    mx: 0,
    my: 0,
    time: 0,
  };

  const measure = () => {
    frame.W = document.documentElement.clientWidth;
    // Las páginas de servicio no tienen escenas fijas.
    frame.H = root.querySelector(".pin")?.clientHeight ?? window.innerHeight;
    frame.visibleH = Math.max(frame.H, window.innerHeight);
    frame.mobile = narrow.matches;
    frame.still = reduced.matches;
    for (const scene of scenes) {
      const rect = scene.el.getBoundingClientRect();
      boxes.set(scene, { top: rect.top + window.scrollY, height: rect.height });
      scene.measure?.(frame);
    }
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(100, now - last) : 1000 / 60;
    last = now;
    const force = dirty;
    if (dirty) {
      dirty = false;
      measure();
    }

    const y = window.scrollY;
    frame.time = (now - start) / 1000;
    if (frame.still) {
      frame.pos = y;
      frame.mx = frame.my = 0;
    } else {
      frame.pos += (y - frame.pos) * damp(0.14, dt);
      frame.mx += (targetX - frame.mx) * damp(0.08, dt);
      frame.my += (targetY - frame.my) * damp(0.08, dt);
      if (Math.abs(y - frame.pos) < 0.1) frame.pos = y;
    }

    const from = Math.min(frame.pos, y) - frame.H * 0.25;
    const to = Math.max(frame.pos, y) + frame.visibleH + frame.H * 0.25;
    let alive = false;
    for (const scene of scenes) {
      const box = boxes.get(scene)!;
      const visible = box.top < to && box.top + box.height > from;
      // Un último cuadro al salir deja la escena en su estado final.
      if (visible || wasVisible.get(scene) || force) scene.update(frame, box);
      wasVisible.set(scene, visible);
      if (visible && scene.alive) alive = true;
    }

    const settling =
      frame.pos !== y ||
      (!frame.still &&
        (Math.abs(targetX - frame.mx) > 0.001 || Math.abs(targetY - frame.my) > 0.001));
    if (settling || dirty || (alive && !frame.still)) wake();
    else last = 0;
  };

  const wake = () => {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(tick);
  };
  const remeasure = () => {
    dirty = true;
    wake();
  };

  window.addEventListener("scroll", wake, { passive: true, signal });
  window.addEventListener("resize", remeasure, { signal });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = e.clientY / window.innerHeight - 0.5;
      wake();
    },
    { passive: true, signal },
  );
  reduced.addEventListener("change", remeasure, { signal });
  narrow.addEventListener("change", remeasure, { signal });
  document.fonts?.ready.then(remeasure);
  document.fonts?.addEventListener("loadingdone", remeasure, { signal });
  const observer = new ResizeObserver(remeasure);
  observer.observe(root);
  wake();

  return () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}
