/**
 * Equipo fundador de Liiot. Alimenta los nodos Person del JSON-LD (`SEO.astro`).
 */
import type { ImageMetadata } from "astro";
import { t } from "@/i18n";

export interface TeamMember {
  name: string;
  role: string;
  /** De qué se encarga. */
  focus: string;
  linkedin: string;
  /** Retrato real. Mientras falte, la tarjeta muestra un dibujo de un solo trazo. */
  photo?: ImageMetadata;
}

const m = t.team.members;

export const TEAM_MEMBERS: TeamMember[] = [
  {
    ...m.dana,
    linkedin: "https://www.linkedin.com/in/dana-sofia-s%C3%A1nchez-ortiz-364176211/",
  },
  {
    ...m.david,
    linkedin: "https://www.linkedin.com/in/juan-david-oca%C3%B1o-huertas-868b40301/",
  },
  {
    ...m.jean,
    linkedin: "https://www.linkedin.com/in/jean-pierre-ortiz-murcia-76a5031b3/",
  },
];
