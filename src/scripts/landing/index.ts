import { startEngine, type Scene } from "./engine";
import { bleepy } from "./bleepy";
import { cierre } from "./cierre";
import { custom } from "./custom";
import { initEggs } from "./eggs";
import { giro } from "./giro";
import { hero } from "./hero";
import { junte } from "./junte";
import { parallax } from "./parallax";
import { puente } from "./puente";
import { que } from "./que";
import { repetir } from "./repetir";

const SCENES: Record<string, (el: HTMLElement) => Scene> = {
  hero,
  repetir,
  giro,
  florece: parallax,
  puente,
  que,
  junte,
  custom,
  bleepy,
  agendar: cierre,
};

/** Arranca la landing y devuelve la función que la desmonta. */
export function initLanding(): (() => void) | undefined {
  const root = document.querySelector<HTMLElement>(".landing");
  if (!root) return undefined;
  const scenes = Object.entries(SCENES).flatMap(([id, create]) => {
    const el = document.getElementById(id);
    return el ? [create(el)] : [];
  });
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
