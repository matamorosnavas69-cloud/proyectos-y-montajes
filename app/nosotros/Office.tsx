"use client";

import Image from "next/image";
import { useRef } from "react";
import Words from "./Words";
import { ramp, useScene } from "./useScene";
import s from "./nosotros.module.css";

// Dónde cuelga la foto del Pibe dentro de la foto de la oficina (1280×720).
// Matriz afín: píxel de la foto original (720×1280) → píxel de la oficina.
const ROOM = { w: 1280, h: 720 };
const PHOTO = { w: 720, h: 1280 };
const HUNG = { a: 0.07855, b: -0.00058, c: -0.00314, d: 0.07285, e: 1041.34, f: 122.43 };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function draw(section: HTMLElement, p: number) {
  const stage = section.firstElementChild as HTMLElement;
  const room = stage.querySelector<HTMLElement>("[data-room]");
  const photo = stage.querySelector<HTMLElement>("[data-photo]");
  if (!room || !photo) return;
  const vw = stage.clientWidth;
  const vh = stage.clientHeight;
  const wide = vw >= 900;

  // Encuadre inicial: la oficina cubre la pantalla.
  const cover = Math.max(vw / ROOM.w, vh / ROOM.h);
  // Encuadre final: la foto colgada llena el alto útil.
  const endH = wide ? vh * 0.8 : Math.min(vh * 0.56, vw * 1.5);
  const endScale = endH / PHOTO.h;
  const endX = wide ? vw * 0.3 : vw * 0.5; // centro de la foto
  const endY = wide ? vh * 0.54 : 96 + endH / 2;

  const t = ramp(p, 0.04, 0.8);
  // El zoom avanza en escala logarítmica para que la cámara se sienta a velocidad constante.
  const zoom = cover * Math.pow(endScale / HUNG.d / cover, t);

  const cx = HUNG.a * (PHOTO.w / 2) + HUNG.c * (PHOTO.h / 2) + HUNG.e;
  const cy = HUNG.b * (PHOTO.w / 2) + HUNG.d * (PHOTO.h / 2) + HUNG.f;
  // En celular solo cabe una franja: arranca en el cuadro de fútbol y se desliza hacia la foto.
  const pan = wide ? 0.5 : mix(0.68, 0.8, ramp(p, 0, 0.3));
  const startX = (vw - ROOM.w * cover) * pan + cx * cover;
  const startY = (vh - ROOM.h * cover) / 2 + cy * cover;
  // Interpola la posición en pantalla según el zoom para que el punto de fuga sea la foto.
  const k = (zoom - cover) / (endScale / HUNG.d - cover);
  const x = mix(startX, endX, k * 0.35 + t * 0.65);
  const y = mix(startY, endY, k * 0.35 + t * 0.65);

  room.style.transform = `translate(${x - cx * zoom}px, ${y - cy * zoom}px) scale(${zoom})`;

  // La perspectiva con la que cuelga se endereza al llegar.
  const flat = ramp(p, 0.5, 0.82);
  const a = mix(HUNG.a * zoom, endScale, flat);
  const b = mix(HUNG.b * zoom, 0, flat);
  const c = mix(HUNG.c * zoom, 0, flat);
  const d = mix(HUNG.d * zoom, endScale, flat);
  photo.style.transform = `matrix(${a}, ${b}, ${c}, ${d}, ${x - (a * PHOTO.w + c * PHOTO.h) / 2}, ${y - (b * PHOTO.w + d * PHOTO.h) / 2})`;
  photo.style.opacity = String(ramp(p, 0.36, 0.6));

  stage.style.setProperty("--dim", String(ramp(p, 0.48, 0.8)));
  stage.style.setProperty("--caption", String(ramp(p, 0.7, 0.9)));
}

export default function Office() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, draw);

  return (
    <>
      <header className={s.officeIntro}>
        <h2><Words>La oficina de don Hermes</Words></h2>
        <p>Muestras en los estantes, fútbol en las paredes y grama en el piso.</p>
      </header>
      <section ref={ref} className={s.office}>
        <div className={s.officeStage}>
          <div data-room className={s.room}>
            <Image
              src="/images/nosotros/oficina.webp"
              alt="Oficina de Hermes López, con muestras de grama, cuadros de fútbol y una cancha sintética como tapete"
              width={ROOM.w}
              height={ROOM.h}
              unoptimized
            />
          </div>
          <div className={s.officeDim} />
          <div data-photo className={s.photo}>
            <Image
              src="/images/nosotros/hermes-pibe-2009.webp"
              alt="Hermes López estrecha la mano de Carlos “El Pibe” Valderrama sobre una cancha sintética. La foto está autografiada."
              width={PHOTO.w}
              height={PHOTO.h}
              unoptimized
            />
          </div>
          <div className={s.officeCaption}>
            <blockquote>“Con cariño para: señor Hermes López”</blockquote>
            <p>
              La dedicatoria es de Carlos “El Pibe” Valderrama y tiene fecha de julio de 2009. Sigue
              colgada en la pared.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
