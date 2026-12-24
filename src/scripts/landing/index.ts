import { startEngine, type Scene } from "./engine";
import { cierre } from "./cierre";
import { custom } from "./custom";
import { initEggs } from "./eggs";
import { escena, historia } from "./escena";
import { florece } from "./florece";
import { giro } from "./giro";
import { hero } from "./hero";
import { junte } from "./junte";
import { equipo, pasos, proposito } from "./nosotros";
import { parallax } from "./parallax";
import { puente } from "./puente";
import { que } from "./que";
import { repetir } from "./repetir";

const SCENES: Record<string, (el: HTMLElement) => Scene> = {
  hero,
  repetir,
  giro,
  florece,
  puente,
  que,
  junte,
  custom,
  bleepy: parallax,
  agendar: cierre,
  // Página Bleepy
  historia,
  // Página Nosotros
  nosotros: parallax,
  mision: proposito,
  vision: proposito,
  equipo,
  pasos,
};

/** Arranca la landing y devuelve la función que la desmonta. */
export function initLanding(): (() => void) | undefined {
  const root = document.querySelector<HTMLElement>(".landing");
  if (!root) return undefined;
  const scenes = Object.entries(SCENES).flatMap(([id, create]) => {
    const el = document.getElementById(id);
    return el ? [create(el)] : [];
  });
  for (const el of document.querySelectorAll<HTMLElement>(".escena")) scenes.push(escena(el));
  const stopEngine = startEngine(root, scenes);
  const stopEggs = initEggs();
  return () => {
    stopEngine();
    stopEggs();
  };
}

const stop = initLanding();
if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose(() => stop?.());
}
