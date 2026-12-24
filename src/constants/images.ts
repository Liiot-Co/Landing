/**
 * Registro central de imágenes. Las fotos de la landing viven en
 * `src/assets/landing`: para cambiar una, reemplaza el archivo con el mismo nombre.
 */
export const IMAGES = {
  seo: {
    /** PNG de 1200×630: las redes y WhatsApp no muestran SVG al compartir. */
    ogImage: "/og-image.png",
    favicon: "/favicon.svg",
    appleTouchIcon: "/apple-touch-icon.png",
  },
} as const;

/** Anchos servidos por foto. Astro nunca amplía por encima del original. */
export const PHOTO_WIDTHS = [360, 540, 720, 900, 1280, 1920];
