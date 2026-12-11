import { useEffect, type RefObject } from "react";

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Progreso suavizado (smoothstep) de `p` dentro del tramo [a, b]. */
export const ramp = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Inercia de la cámara, en ms. Más alto = más suave y más lento en alcanzar al scroll.
const GLIDE = 130;

/**
 * Llama a `draw` con el avance (0–1) de una sección alta con escenario sticky.
 * Con "reducir movimiento" o en pantallas muy bajas (celular acostado) no se
 * ejecuta: el CSS muestra la versión estática con esta misma media query.
 * `draw` debe estar definida fuera del componente para que sea estable.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  draw: (section: HTMLElement, progress: number) => void,
) {
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 500px)");
    let frame = 0;
    let shown = -1; // avance dibujado; -1 = fuera de pantalla
    let last = 0;
    const paint = (now: number) => {
      frame = 0;
      if (still.matches) return;
      const box = section.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) {
        shown = -1;
        return;
      }
      const target = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
      const gap = target - shown;
      if (shown < 0 || Math.abs(gap) < 0.0004) {
        shown = target;
      } else {
        shown += gap * (1 - Math.exp(-Math.min(64, Math.max(0, now - last)) / GLIDE));
        frame = requestAnimationFrame(paint);
      }
      last = now;
      draw(section, shown);
    };
    const queue = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(paint);
    };
    const switchMode = () => {
      // Quita los estilos de la escena para que mande el CSS.
      for (const el of [section, ...section.querySelectorAll("div")]) el.removeAttribute("style");
      shown = -1;
      queue();
    };
    queue();
    still.addEventListener("change", switchMode);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      still.removeEventListener("change", switchMode);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [ref, draw]);
}
