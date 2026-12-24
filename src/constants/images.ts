/**
 * Registro central de imágenes. Las fotos de la landing viven en
 * `src/assets/landing`: para cambiar una, reemplaza el archivo con el mismo nombre.
 */
export const IMAGES = {
  seo: {
    ogImage: "/og-image.svg",
    favicon: "/favicon.svg",
  },
} as const;

/** Anchos servidos por foto. Astro nunca amplía por encima del original. */
export const PHOTO_WIDTHS = [360, 540, 720, 900, 1280, 1920];
