/**
 * Easter eggs de la landing. Ninguno es necesario para leer el mensaje.
 *
 * - Hero: Lii salta; al quinto toque sale volando y dibuja su propio trazo.
 *   "humana." cambia de palabra.
 * - Hero, giro y florece: un clic en el fondo dibuja un garabato de una sola línea.
 * - Repetir: tocar el ojo rojo, o copiar cualquier texto, despierta las filas.
 * - Florece: cada foto suelta mariposas.
 * - Puente: el trazo vibra como una cuerda.
 * - Que: la luz sigue al puntero; en la tercera foto salen aves.
 * - Junte: flash y una polaroid.
 * - Custom: las fichas se desordenan y vuelven a su sitio.
 * - Bleepy: una gota de tinta intercambia las dos fotos.
 * - Cierre: se hace de noche.
 *
 * Con movimiento reducido solo quedan los cambios de estado, sin animación.
 */
import { burst } from "../liiot-burst";
import { pick, pickAll } from "./engine";
import { bridgePath } from "./puente";

const SVG_NS = "http://www.w3.org/2000/svg";
const COLORS = ["#FF6A33", "#B48AE8", "#FFD6C2", "#E04B66", "#E2B31C"];
const BUTTERFLY = "M0 0C-4 -14 -20 -14 -18 -2C-17 5 -6 6 0 0C-6 6 -10 16 -3 14C0 12 0 4 0 0C0 4 0 12 3 14C10 16 6 6 0 0C6 6 17 5 18 -2C20 -14 4 -14 0 0Z";
const BIRD = "M-14 0Q-7 -9 0 0Q7 -9 14 0";

const random = (a: number, b: number) => a + Math.random() * (b - a);
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Une puntos calculados en un trazo; `t` va de 0 a 1. */
const plot = (steps: number, at: (t: number) => [number, number]) =>
  Array.from({ length: steps + 1 }, (_, i) => at(i / steps).map((v) => v.toFixed(1)).join(" "));

const STROKES = ["#FF6A33", "#FFD6C2", "#B48AE8"];

/** Figuras de una sola línea, centradas en el toque. `s` es su radio en px. */
const DOODLES: ((s: number) => string)[] = [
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

export function initEggs(): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  const scene = (id: string) => document.getElementById(id);

  /** Clic en una escena, sin robarle el gesto a enlaces, botones ni a la selección de texto. */
  const onTap = (
    el: HTMLElement,
    run: (e: MouseEvent, x: number, y: number) => void,
    ignore = "",
  ) => {
    el.addEventListener(
      "click",
      (e) => {
        const skip = `a, button${ignore && `, ${ignore}`}`;
        const inner = (e.target as Element).closest(skip);
        if (inner && inner !== el) return;
        if (window.getSelection()?.toString()) return;
        const rect = el.getBoundingClientRect();
        run(e, e.clientX - rect.left, e.clientY - rect.top);
      },
      { signal },
    );
  };

  /** Anima un nodo temporal y lo retira al terminar. */
  const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    el.animate(frames, { fill: "both", ...options }).finished.then(
      () => el.remove(),
      () => el.remove(),
    );
  };

  /** Siluetas que salen volando desde un punto. */
  const release = (
    host: HTMLElement,
    x: number,
    y: number,
    shape: { d: string; count: number; stroke?: boolean; colors: string[] },
  ) => {
    if (reduced.matches || host.querySelectorAll(".huevo-vuelo").length > 24) return;
    for (let i = 0; i < shape.count; i++) {
      const svg = document.createElementNS(SVG_NS, "svg");
      const path = document.createElementNS(SVG_NS, "path");
      const color = any(shape.colors);
      svg.setAttribute("class", "huevo-vuelo");
      svg.setAttribute("width", "1");
      svg.setAttribute("height", "1");
      path.setAttribute("d", shape.d);
      path.setAttribute("fill", shape.stroke ? "none" : color);
      if (shape.stroke) {
        path.setAttribute("stroke", color);
        path.setAttribute("stroke-width", "3");
        path.setAttribute("stroke-linecap", "round");
      }
      svg.append(path);
      host.append(svg);
      // Aleteo: las aves mueven las alas en vertical, las mariposas las cierran.
      path.animate(
        [{ transform: "scale(1)" }, { transform: shape.stroke ? "scale(1, .25)" : "scale(.25, 1)" }],
        { duration: random(140, 240), iterations: Infinity, direction: "alternate" },
      );
      const dx = random(-260, 420);
      const dy = -random(320, 700);
      const size = random(0.7, 1.5);
      const at = (t: number, sway: number) =>
        `translate(${x + dx * t + sway}px, ${y + dy * t}px) scale(${size})`;
      play(
        svg,
        [
          { transform: at(0, 0), opacity: 0 },
          { transform: at(0.2, 24), opacity: 1, offset: 0.15 },
          { transform: at(0.6, -30), opacity: 1, offset: 0.6 },
          { transform: at(1, 20), opacity: 0 },
        ],
        { duration: random(2200, 3600), delay: i * 60, easing: "ease-out" },
      );
    }
  };

  /** Garabato: el trazo de la página dibuja una figura de una sola línea y se recoge. */
  let doodles = 0;
  const doodle = (host: HTMLElement, x: number, y: number) => {
    if (reduced.matches || host.querySelectorAll(".huevo-trazo").length >= 5) return;
    const size = Math.min(110, host.clientWidth * 0.17);
    const svg = document.createElementNS(SVG_NS, "svg");
    const line = document.createElementNS(SVG_NS, "path");
    svg.setAttribute("class", "huevo-trazo");
    svg.style.stroke = STROKES[doodles % STROKES.length];
    line.setAttribute("pathLength", "1");
    line.setAttribute("d", DOODLES[doodles % DOODLES.length](size));
    line.setAttribute("transform", `translate(${x} ${y}) rotate(${random(-14, 14)})`);
    line.style.strokeDasharray = "1 1.2";
    doodles += 1;
    svg.append(line);
    host.append(svg);
    // Se dibuja, descansa y se va por la misma punta por la que avanzaba.
    line.animate(
      [
        { strokeDashoffset: 1, easing: "cubic-bezier(.45,0,.3,1)" },
        { strokeDashoffset: 0, offset: 0.45 },
        { strokeDashoffset: 0, offset: 0.68, easing: "cubic-bezier(.6,0,.6,1)" },
        { strokeDashoffset: -1 },
      ],
      { duration: 3600, fill: "both" },
    );
    play(svg, [{ opacity: 1 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], { duration: 3600 });
  };

  const heroEl = scene("hero");
  if (heroEl) {
    const pin = pick(heroEl, ".pin");
    let lastLii = 0;
    onTap(
      pin,
      (_e, x, y) => {
        // Lii salta: un toque que cae justo donde estaba no cuenta como fondo.
        if (performance.now() - lastLii < 700) lii.click();
        else doodle(pin, x, y);
      },
      "[data-swap]",
    );

    const word = pick(heroEl, "[data-swap]");
    const options: string[] = JSON.parse(word.dataset.swap ?? "[]");
    const tints = ["", "#FFB25E", "#CDB0FF", "#FF9A9E"];
    let current = 0;
    word.addEventListener(
      "click",
      () => {
        current = (current + 1) % options.length;
        word.textContent = options[current];
        word.style.color = tints[current % tints.length];
        burst(word);
        if (reduced.matches) return;
        word.animate(
          [{ scale: "1.12 .8" }, { scale: ".94 1.1" }, { scale: "1.03 .97" }, { scale: "1 1" }],
          { duration: 480, easing: "ease-out" },
        );
      },
      { signal },
    );

    const lii = pick(heroEl, ".lii");
    let taps = 0;
    let flying = false;
    lii.addEventListener(
      "click",
      () => {
        lastLii = performance.now();
        if (reduced.matches || flying) return;
        taps += 1;
        burst(lii.parentElement);
        if (taps % 5) {
          lii.animate(
            [
              { transform: "scale(1.12,.84)" },
              { transform: "translateY(-46%) scale(.94,1.08) rotate(-8deg)" },
              { transform: "translateY(0) scale(1.1,.88)" },
              { transform: "none" },
            ],
            { duration: 620, easing: "ease-out" },
          );
          return;
        }
        flying = true;
        const home = lii.getBoundingClientRect();
        const area = pin.getBoundingClientRect();
        const x = home.left - area.left + home.width / 2;
        const y = home.top - area.top + home.height / 2;
        const W = area.width;
        const H = area.height;
        const svg = document.createElementNS(SVG_NS, "svg");
        const route = document.createElementNS(SVG_NS, "path");
        svg.setAttribute("class", "huevo-trazo");
        svg.style.stroke = COLORS[0];
        svg.style.zIndex = "0";
        route.setAttribute("pathLength", "1");
        route.setAttribute(
          "d",
          `M${x} ${y}C${W * 0.2} ${H * 0.3} ${W * 0.45} ${H * 0.2} ${W * 0.5} ${H * 0.45}S${W * 0.3} ${H * 0.75} ${W * 0.42} ${H * 0.5}S${W * 0.85} ${H * 0.25} ${W * 0.85} ${H * 0.5}S${W * 0.3} ${H * 0.95} ${x} ${y}`,
        );
        route.style.strokeDasharray = "1 1.2";
        svg.append(route);
        pin.append(svg);
        const total = route.getTotalLength();
        const steps = 48;
        const frames = Array.from({ length: steps + 1 }, (_, i) => {
          const point = route.getPointAtLength((total * i) / steps);
          const turn = i % steps ? Math.sin(i / 3) * 16 : 0;
          return { transform: `translate(${point.x - x}px,${point.y - y}px) rotate(${turn}deg)` };
        });
        const duration = 3400;
        lii.animate(frames, { duration }).finished.finally(() => {
          flying = false;
          burst(lii.parentElement);
        });
        route.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, fill: "both" });
        play(svg, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
          duration: duration + 900,
        });
      },
      { signal },
    );
  }

  const giroEl = scene("giro");
  if (giroEl) onTap(giroEl, (_e, x, y) => doodle(giroEl, x, y));

  const repetirEl = scene("repetir");
  if (repetirEl) {
    const rows = pickAll(repetirEl, "[data-despierta]");
    const wake = () => {
      repetirEl.classList.toggle("despierta");
      for (const row of rows) {
        const next = row.dataset.despierta ?? "";
        row.dataset.despierta = row.textContent ?? "";
        row.textContent = next;
      }
    };
    onTap(repetirEl, wake);
    document.addEventListener("copy", wake, { signal });
  }

  const floreceEl = scene("florece");
  if (floreceEl) {
    const pin = pick(floreceEl, ".pin");
    onTap(floreceEl, (e) => {
      // En celular el contenedor no está posicionado: las medidas salen de la escena.
      const host = getComputedStyle(pin).position === "static" ? floreceEl : pin;
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const photo = (e.target as Element).closest<HTMLElement>("figure");
      if (!photo) return doodle(host, x, y);
      release(host, x, y, { d: BUTTERFLY, count: 6, colors: COLORS });
      if (reduced.matches) return;
      photo.animate([{ rotate: "0deg" }, { rotate: "-4deg" }, { rotate: "3deg" }, { rotate: "0deg" }], {
        duration: 520,
        easing: "ease-out",
      });
    });
  }

  const puenteEl = scene("puente");
  if (puenteEl) {
    const pin = pick(puenteEl, ".pin");
    const path = pick<SVGPathElement>(puenteEl, ".tz path");
    let amplitude = 0;
    let raf = 0;
    let start = 0;
    let lastY = 0;
    const vibrate = (now: number) => {
      const t = (now - start) / 1000;
      const wave = amplitude * Math.exp(-t * 2.2) * Math.sin(t * 34);
      const done = t > 2.2 || signal.aborted;
      const narrow = window.matchMedia("(max-width: 760px)").matches;
      path.setAttribute("d", bridgePath(pin.clientWidth, pin.clientHeight, narrow, done ? 0 : wave));
      raf = done ? 0 : requestAnimationFrame(vibrate);
    };
    const pluck = (force: number) => {
      if (reduced.matches) return;
      amplitude = Math.min(0.07, force);
      start = performance.now();
      if (!raf) raf = requestAnimationFrame(vibrate);
    };
    pin.addEventListener(
      "pointermove",
      (e) => {
        // Cruzar la línea con el puntero la hace sonar; más rápido, más fuerte.
        const rect = pin.getBoundingClientRect();
        const y = (e.clientY - rect.top) / rect.height - 0.49;
        if (lastY && Math.sign(y) !== Math.sign(lastY)) pluck(0.015 + Math.abs(y - lastY));
        lastY = y;
      },
      { passive: true, signal },
    );
    onTap(pin, () => pluck(0.06));
  }

  const queEl = scene("que");
  if (queEl) {
    const frame = pick(queEl, ".shot");
    const glow = pick(queEl, ".luz");
    const beats = pickAll(queEl, ".mensaje");
    const showing = () => beats.findIndex((beat) => Number(beat.style.opacity || 0) > 0.5);
    frame.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const rect = frame.getBoundingClientRect();
        glow.style.translate = `${e.clientX - rect.left}px ${e.clientY - rect.top}px`;
        glow.style.opacity = showing() === 2 ? "0" : "1";
      },
      { passive: true, signal },
    );
    frame.addEventListener("pointerleave", () => (glow.style.opacity = "0"), { signal });
    onTap(frame, (_e, x, y) => {
      if (showing() === 2) {
        release(frame, x, y, { d: BIRD, count: 10, stroke: true, colors: ["#FBF9F6", "#D9D0EA"] });
        return;
      }
      if (reduced.matches) return;
      glow.style.translate = `${x}px ${y}px`;
      glow.animate(
        [{ opacity: 1, scale: "1" }, { opacity: 1, scale: "2.2", offset: 0.4 }, { scale: "1" }],
        { duration: 1200, easing: "ease-out" },
      );
    });
  }

  const junteEl = scene("junte");
  if (junteEl) {
    const pin = pick(junteEl, ".pin");
    const photo = pick<HTMLImageElement>(junteEl, ".shot img");
    onTap(pin, (_e, x, y) => {
      if (!photo.naturalWidth || pin.querySelectorAll(".huevo-polaroid").length >= 3) return;
      const print = document.createElement("div");
      print.className = "huevo-polaroid";
      print.setAttribute("aria-hidden", "true");
      // Clon de la foto en pantalla: reutiliza la imagen ya cargada.
      const copy = photo.cloneNode() as HTMLImageElement;
      copy.alt = "";
      copy.loading = "eager";
      // Encuadra la zona que se tocó.
      copy.style.objectPosition = `${(x / pin.clientWidth) * 100}% ${(y / pin.clientHeight) * 60}%`;
      print.append(copy);
      print.style.left = `${Math.min(pin.clientWidth - 220, Math.max(20, x - 100))}px`;
      print.style.top = `${Math.min(pin.clientHeight - 280, Math.max(90, y - 120))}px`;
      pin.append(print);
      const turn = random(-12, 12);
      const rest = `rotate(${turn}deg)`;
      play(
        print,
        reduced.matches
          ? [{ opacity: 1, transform: rest }, { opacity: 1, transform: rest }]
          : [
              { opacity: 0, transform: `translateY(-60px) rotate(${turn * 2}deg) scale(1.3)` },
              { opacity: 1, transform: rest, offset: 0.1 },
              { opacity: 1, transform: rest, offset: 0.85 },
              { opacity: 0, transform: `translateY(80px) ${rest}` },
            ],
        { duration: 5000, easing: "ease-out" },
      );
      if (reduced.matches) return;
      const flash = document.createElement("div");
      flash.className = "huevo-flash";
      pin.append(flash);
      play(flash, [{ opacity: 0.65 }, { opacity: 0 }], { duration: 500, easing: "ease-out" });
    });
  }

  const customEl = scene("custom");
  if (customEl) {
    const demo = pick(customEl, ".demo");
    onTap(demo, (_e, x, y) => {
      burst(demo, { origin: { x, y } });
      if (reduced.matches) return;
      pickAll(demo, ".ficha").forEach((chip, i) => {
        const away = `${random(-90, 90)}px ${random(-70, 70)}px`;
        chip.animate(
          [
            { translate: "0 0", rotate: "0deg" },
            { translate: away, rotate: `${random(-24, 24)}deg`, offset: 0.35 },
            { translate: away, rotate: `${random(-24, 24)}deg`, offset: 0.5 },
            { translate: "0 0", rotate: "0deg" },
          ],
          { duration: 1500, delay: i * 50, easing: "cubic-bezier(.3,.9,.3,1)" },
        );
      });
    });
  }

  const bleepyEl = scene("bleepy");
  if (bleepyEl) {
    const photos = pickAll(bleepyEl, ".ph");
    let open = false;
    const radius = () => (open ? "150%" : "0%");
    for (const photo of photos) {
      onTap(photo, (_e, x, y) => {
        // La gota nace en el toque; en la otra foto, al centro.
        const drops = photos.map((other) => ({
          ink: pick(other, ".tinta"),
          at: other === photo ? `${x}px ${y}px` : "50% 50%",
        }));
        // Fija el origen de la gota antes de animar el radio.
        for (const { ink, at } of drops) {
          ink.style.transition = "none";
          ink.style.clipPath = `circle(${radius()} at ${at})`;
          void ink.offsetWidth;
          ink.style.transition = "";
        }
        open = !open;
        for (const { ink, at } of drops) ink.style.clipPath = `circle(${radius()} at ${at})`;
      });
    }
  }

  const cierreEl = scene("agendar");
  if (cierreEl) {
    const frame = pick(cierreEl, ".marco");
    const sky = pick(cierreEl, ".noche");
    onTap(frame, (_e, x, y) => {
      if (!sky.childElementCount) {
        for (let i = 0; i < 60; i++) {
          const star = document.createElement("i");
          const size = random(1.5, 4);
          star.style.cssText = `left:${random(1, 99)}%;top:${random(2, 78)}%;width:${size}px;height:${size}px;opacity:${random(0.35, 1)}`;
          sky.append(star);
        }
      }
      if (cierreEl.classList.toggle("es-noche")) burst(frame, { origin: { x, y } });
    });
  }

  return () => controller.abort();
}
