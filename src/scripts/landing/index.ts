import { startEngine, type Scene } from "./engine";
import { cierre } from "./cierre";
import { custom } from "./custom";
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
  bleepy: parallax,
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
  return startEngine(root, scenes);
}

const stop = initLanding();
if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose(() => stop?.());
}
