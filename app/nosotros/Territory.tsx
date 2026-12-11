"use client";

import { useRef } from "react";
import { DEPARTMENTS, VIEW_BOX } from "./colombia";
import { ramp, useScene } from "./useScene";
import Voice from "./Voice";
import s from "./territory.module.css";

// Tramo del scroll en el que se llena cada etapa: Santander, el Oriente y el resto del país.
const STAGES = [
  [0.04, 0.18],
  [0.27, 0.46],
  [0.54, 0.9],
];

// Dentro de su etapa, cada departamento espera a que el anterior vaya por la mitad.
const TURNS = DEPARTMENTS.map(({ stage }, i) => {
  const group = DEPARTMENTS.filter((other) => other.stage === stage);
  const place = DEPARTMENTS.slice(0, i).filter((other) => other.stage === stage).length;
  const [from, to] = STAGES[stage];
  const slot = (to - from) / (group.length + 2);
  return [from + place * slot, from + (place + 3) * slot];
});

function draw(section: HTMLElement, p: number) {
  section.querySelectorAll<SVGPathElement>("[data-fill]").forEach((path, i) => {
    path.style.setProperty("--fill", ramp(p, TURNS[i][0], TURNS[i][1]).toFixed(3));
  });
  section.dataset.step = p < 0.25 ? "0" : p < 0.52 ? "1" : "2";
}

export default function Territory() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, draw);

  return (
    <section ref={ref} className={s.territory} data-step="0">
      <div className={s.stage}>
        <svg
          className={s.map}
          viewBox={VIEW_BOX}
          role="img"
          aria-label="Mapa de Colombia que se llena de verde desde Santander hacia el resto del país"
        >
          {/* La licencia del mapa exige el crédito; también está en public/creditos.txt. */}
          <metadata>
            Mapa adaptado de svg-maps, de Victor Cazanave (https://github.com/VictorCazanave/svg-maps),
            CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
          </metadata>
          {DEPARTMENTS.map(({ name, d }) => (
            <path key={name} className={s.land} d={d} />
          ))}
          {DEPARTMENTS.map(({ name, stage, d }) => (
            <path key={name} className={s.grass} data-fill data-stage={stage} d={d} />
          ))}
          <g className={s.home} transform="translate(354.6 226.9)">
            <circle className={s.pulse} r="7" />
            <circle r="4.5" />
          </g>
        </svg>

        <div className={s.copy}>
          <h2>Cancha a cancha, ganamos terreno</h2>
          <ol role="list">
            <li>
              <h3>Santander</h3>
              <p>Aquí empezó todo: en Bucaramanga, detrás del mostrador de Casa Hermes.</p>
            </li>
            <li>
              <h3>El Oriente colombiano</h3>
              <p>Tapisol nos dio la distribución de la región, y la grama salió de Santander.</p>
            </li>
            <li>
              <h3>Toda Colombia</h3>
              <p>Hoy vamos hasta donde esté la cancha, y cada cliente satisfecho nos abre la puerta del siguiente.</p>
              <Voice src="me-conocen" topic="dónde lo conocen">
                En todas partes me conocen. En Bogotá, los rolos me conocen.
              </Voice>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
