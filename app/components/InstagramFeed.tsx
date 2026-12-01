"use client";

import { useEffect, useRef } from "react";
import { Instagram } from "lucide-react";
import { INSTAGRAM_POSTS, SOCIAL_LINKS } from "@/lib/social";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

const EMBED_SRC = "https://www.instagram.com/embed.js";
const PROFILE = SOCIAL_LINKS.find((s) => s.id === "instagram")!;

export default function InstagramFeed() {
  const ref = useRef<HTMLElement>(null);

  // El script de Instagram solo se carga cuando la sección está por entrar en pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el || INSTAGRAM_POSTS.length === 0) return;

    const load = () => {
      if (window.instgrm) return window.instgrm.Embeds.process();
      if (document.querySelector(`script[src="${EMBED_SRC}"]`)) return;
      const s = document.createElement("script");
      s.src = EMBED_SRC;
      s.async = true;
      s.onload = () => window.instgrm?.Embeds.process();
      document.body.appendChild(s);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load();
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (INSTAGRAM_POSTS.length === 0) return null;

  return (
    <section ref={ref} aria-labelledby="instagram-heading" className="bg-white px-[24px] py-[64px] md:py-[96px]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-[40px] text-center">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-green">Síguenos en Instagram</p>
          <h2 id="instagram-heading" className="mt-3 text-3xl font-black text-brand-dark md:text-4xl">
            Nuestras obras, día a día
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-gray-600">
            Mira las últimas instalaciones y avances de proyectos directamente desde nuestra cuenta.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-[24px] [&_iframe]:!min-w-0">
          {INSTAGRAM_POSTS.map((url) => (
            <div key={url} className="flex w-full min-w-0 justify-center sm:w-[calc(50%-12px)] xl:w-[calc(25%-18px)]">
              <blockquote
                className="instagram-media"
                data-instgrm-permalink={`${url}?utm_source=ig_embed&utm_campaign=loading`}
                data-instgrm-version="14"
                style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, margin: 0, maxWidth: 540, minWidth: 0, width: "100%" }}
              >
                <a href={url} target="_blank" rel="noopener noreferrer" className="block p-[24px] text-center text-sm font-bold text-brand-green">
                  Ver publicación en Instagram
                </a>
              </blockquote>
            </div>
          ))}
        </div>

        <div className="mt-[40px] text-center">
          <a
            href={PROFILE.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-brand-dark px-[24px] py-[12px] text-sm font-bold text-white transition-colors hover:bg-brand-green focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <Instagram size={18} aria-hidden="true" />
            Seguir en Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
