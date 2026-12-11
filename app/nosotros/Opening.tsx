"use client";

import Image from "next/image";
import { useRef } from "react";
import Words from "./Words";
import { ramp, useScene } from "./useScene";
import s from "./nosotros.module.css";

// El recorte y la página del periódico comparten encuadre: al retroceder la
// cámara, la figura queda exactamente en su lugar dentro del reportaje.
function draw(section: HTMLElement, p: number) {
  const set = (name: string, value: number) => section.style.setProperty(name, value.toFixed(4));
  // Alto de la lámina al final / al inicio. Debe coincidir con --far-h y --near-h del CSS.
  const vw = window.innerWidth;
  const vh = section.firstElementChild?.clientHeight ?? window.innerHeight;
  set("--far-scale", vw >= 900 ? Math.min(0.76 * vh, 0.43 * vw) / (1.06 * vh) : (0.92 * vw) / 1.309 / (0.84 * vh));
  set("--move", ramp(p, 0, 0.78));
  set("--title", 1 - ramp(p, 0.02, 0.28));
  set("--paper", ramp(p, 0.14, 0.56));
  set("--ink-layer", 1 - ramp(p, 0.34, 0.7));
  set("--note", ramp(p, 0.6, 0.86));
}

export default function Opening() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, draw);

  return (
    <section ref={ref} className={s.opening}>
      <div className={s.openingStage}>
        <div className={s.plate}>
          <Image
            src="/images/nosotros/el-frente-2008.webp"
            alt="Reportaje del diario El Frente sobre Hermes López y las canchas sintéticas de Bucaramanga, noviembre de 2008"
            fill
            sizes="(min-width: 900px) 70vw, 190vw"
            className={s.paper}
          />
          <Image
            src="/images/nosotros/hermes-recorte.webp"
            alt=""
            fill
            preload
            sizes="(min-width: 900px) 70vw, 190vw"
            className={s.cutout}
          />
        </div>

        <div className={s.openingTitle}>
          <h1>
            <Words>Un hombre sintético</Words>
          </h1>
          <p>
            Así tituló la prensa de Bucaramanga, en 2008, la historia de Hermes López, fundador de
            Proyectos y Montajes.
          </p>
        </div>

        <div className={s.openingNote}>
          <p className={s.noteLead}>El periódico habló de un pionero.</p>
          <p>
            En Bucaramanga se conocían cinco canchas sintéticas y venía la sexta. El diario buscó a
            don Hermes para entender cuánto mide una, cómo se mantiene y de dónde salió la idea.
          </p>
          <p className={s.source}>El Frente, domingo 30 de noviembre de 2008</p>
        </div>
      </div>
    </section>
  );
}
