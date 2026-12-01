"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Facebook, Instagram } from "lucide-react";
import { FACEBOOK_REELS, INSTAGRAM_POSTS, SOCIAL_LINKS } from "@/lib/social";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

const EMBED_SRC = "https://www.instagram.com/embed.js";
const INSTAGRAM = SOCIAL_LINKS.find((s) => s.id === "instagram")!;
const FACEBOOK = SOCIAL_LINKS.find((s) => s.id === "facebook")!;
const GAP = 24; // px entre tarjetas
const MIN_CARD = 320; // ancho mínimo deseado por tarjeta
const INTERVAL = 5000; // ms entre movimientos

type Item = { kind: "instagram" | "facebook"; url: string };

// Intercala Instagram y Facebook para que se alternen en la fila.
const ITEMS: Item[] = Array.from({ length: Math.max(INSTAGRAM_POSTS.length, FACEBOOK_REELS.length) }).flatMap((_, i) => [
  ...(INSTAGRAM_POSTS[i] ? [{ kind: "instagram" as const, url: INSTAGRAM_POSTS[i] }] : []),
  ...(FACEBOOK_REELS[i] ? [{ kind: "facebook" as const, url: FACEBOOK_REELS[i] }] : []),
]);

const mod = (n: number, m: number) => ((n % m) + m) % m;

function Chip({ kind }: { kind: Item["kind"] }) {
  const Icon = kind === "instagram" ? Instagram : Facebook;
  return (
    <span className="mb-[8px] inline-flex items-center gap-[6px] rounded-full bg-brand-dark px-[12px] py-[4px] text-[11px] font-bold uppercase tracking-wider text-white">
      <Icon size={12} aria-hidden="true" />
      {kind === "instagram" ? "Instagram" : "Facebook"}
    </span>
  );
}

export default function SocialFeed() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [armed, setArmed] = useState(false); // la sección ya está cerca de la pantalla
  const [nav, setNav] = useState({ offset: 0, prev: 0 });
  const { offset, prev: prevOffset } = nav;
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(640);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState<{ i: number; o: number } | null>(null); // tarjeta "activada" con un toque (celular)
  const touch = useRef<{ x: number; y: number } | null>(null);

  const N = ITEMS.length;
  const perView = Math.max(1, Math.min(3, Math.floor((width + GAP) / (MIN_CARD + GAP)) || 1));
  const itemW = width ? (width - GAP * (perView - 1)) / perView : 0;
  const moving = N > perView;
  const ready = width > 0;

  // Carga el script de Instagram y los iframes de Facebook solo cuando la sección está por entrar en pantalla.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setArmed(true);
        io.disconnect();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || !ITEMS.some((i) => i.kind === "instagram")) return;
    if (window.instgrm) return window.instgrm.Embeds.process();
    if (document.querySelector(`script[src="${EMBED_SRC}"]`)) return;
    const s = document.createElement("script");
    s.src = EMBED_SRC;
    s.async = true;
    s.onload = () => window.instgrm?.Embeds.process();
    document.body.appendChild(s);
  }, [armed]);

  // Ancho del carril y alto = la tarjeta más alta (los embeds cambian de alto al cargar).
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      setWidth(track.clientWidth);
      setHeight(Math.max(320, ...itemRefs.current.map((n) => n?.offsetHeight ?? 0)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    itemRefs.current.forEach((n) => n && ro.observe(n));
    measure();
    return () => ro.disconnect();
  }, [ready]);

  const next = useCallback(() => setNav(({ offset: o }) => ({ offset: o + 1, prev: o })), []);
  const prev = useCallback(() => setNav(({ offset: o }) => ({ offset: o - 1, prev: o })), []);

  // Avance automático; se detiene al pasar el mouse, con la pestaña oculta o si el usuario prefiere menos movimiento.
  useEffect(() => {
    if (!armed || !moving || paused || active?.o === offset) return; // con una tarjeta activada (toque) no se mueve sola
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => !document.hidden && next(), INTERVAL);
    return () => clearInterval(id);
  }, [armed, moving, paused, active, offset, next]);

  // Celular: una capa transparente sobre cada tarjeta recibe el deslizamiento (los iframes se tragan el gesto).
  // Deslizar cambia de tarjeta; un toque la "activa" para poder usar el video o abrir el enlace.
  const onSwipeStart = (e: React.PointerEvent) => {
    touch.current = { x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: React.PointerEvent, i: number) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) setActive({ i, o: offset });
  };

  // Posición de cada tarjeta en el carril; la que acaba de salir espera fuera, a la izquierda (-1).
  const posOf = (i: number, off: number) => {
    const raw = mod(i - off, N);
    return moving && raw === N - 1 ? -1 : raw;
  };

  if (N === 0) return null;

  const arrow =
    "absolute top-1/2 z-10 hidden h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-full bg-brand-dark/90 text-white shadow-lg transition-colors hover:bg-brand-green focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold md:flex";

  return (
    <section ref={sectionRef} aria-labelledby="social-heading" className="bg-white px-[24px] py-[64px] md:py-[96px]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-[40px] text-center">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-green">Síguenos en redes</p>
          <h2 id="social-heading" className="mt-3 text-3xl font-black text-brand-dark md:text-4xl">
            Nuestras obras, día a día
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-gray-600">
            Mira las últimas instalaciones y avances de proyectos directamente desde nuestras cuentas.
          </p>
        </div>

        <div
          className="relative"
          role="group"
          aria-roledescription="carrusel"
          aria-label="Publicaciones de Instagram y Facebook"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div
            ref={trackRef}
            className="relative overflow-hidden [&_iframe]:!min-w-0"
            style={{ height, transition: "height 300ms ease" }}
          >
            {ITEMS.map((item, i) => {
              const pos = posOf(i, offset);
              const visible = pos >= 0 && pos < perView;
              const animate = Math.abs(pos - posOf(i, prevOffset)) <= 1; // el salto de un extremo al otro va sin animación
              let card: ReactNode;
              if (item.kind === "instagram") {
                card = (
                  <blockquote
                    className="instagram-media"
                    data-instgrm-permalink={`${item.url}?utm_source=ig_embed&utm_campaign=loading`}
                    data-instgrm-version="14"
                    style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, margin: 0, maxWidth: 540, minWidth: 0, width: "100%" }}
                  >
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="block p-[24px] text-center text-sm font-bold text-brand-green">
                      Ver publicación en Instagram
                    </a>
                  </blockquote>
                );
              } else {
                card = armed ? (
                  <iframe
                    title="Video de Proyectos y Montajes en Facebook"
                    src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(item.url)}&show_text=false&width=540`}
                    width="100%"
                    height="640"
                    allowFullScreen
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    style={{ display: "block", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", background: "#fff", maxWidth: 540 }}
                  />
                ) : (
                  <div style={{ height: 640 }} />
                );
              }
              return (
                <div
                  key={item.url}
                  ref={(n) => {
                    itemRefs.current[i] = n;
                  }}
                  inert={!visible}
                  className="absolute left-0 top-0"
                  style={{
                    width: itemW || undefined,
                    transform: `translateX(${pos * (itemW + GAP)}px)`,
                    transition: animate ? "transform 700ms ease" : "none",
                    visibility: itemW ? "visible" : "hidden",
                  }}
                >
                  <Chip kind={item.kind} />
                  {card}
                  {visible && !(active && active.i === i && active.o === offset) && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 top-[34px] hidden [@media(pointer:coarse)]:block"
                      style={{ touchAction: "pan-y" }}
                      onPointerDown={onSwipeStart}
                      onPointerUp={(e) => onSwipeEnd(e, i)}
                      onPointerCancel={() => (touch.current = null)}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {moving && (
            <>
              <button type="button" onClick={prev} aria-label="Anterior" className={`${arrow} left-[-22px]`}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" onClick={next} aria-label="Siguiente" className={`${arrow} right-[-22px]`}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {moving && (
          <p className="mt-[16px] hidden text-center text-xs text-gray-500 [@media(pointer:coarse)]:block">
            Desliza para ver más. Toca una tarjeta para reproducirla.
          </p>
        )}

        <div className="mt-[40px] flex flex-wrap justify-center gap-[12px]">
          <a
            href={INSTAGRAM.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-brand-dark px-[24px] py-[12px] text-sm font-bold text-white transition-colors hover:bg-brand-green focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <Instagram size={18} aria-hidden="true" />
            Seguir en Instagram
          </a>
          <a
            href={FACEBOOK.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-brand-dark px-[24px] py-[12px] text-sm font-bold text-white transition-colors hover:bg-brand-green focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <Facebook size={18} aria-hidden="true" />
            Seguir en Facebook
          </a>
        </div>
      </div>
    </section>
  );
}
