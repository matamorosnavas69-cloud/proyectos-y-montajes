// Fuente única de redes y contacto. Cambia aquí y se actualiza en footer, header, menú móvil, botón flotante y SEO.
export const WHATSAPP_NUMBER = "573115927029"; // sin "+" ni espacios
export const WHATSAPP_DISPLAY = "+57 311 592 7029";
export const WHATSAPP_MESSAGE = "Hola, quiero cotizar un proyecto";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const SOCIAL_LINKS = [
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/proyectosymontajes.co/" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/p/Proyectos-Y-Montajes-SAS-61564500428060/" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@proyectosymontajes.co" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@proyectosymontajes" },
] as const;

export type SocialId = (typeof SOCIAL_LINKS)[number]["id"];
