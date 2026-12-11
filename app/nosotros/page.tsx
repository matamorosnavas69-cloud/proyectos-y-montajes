import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EB_Garamond } from "next/font/google";
import QuoteSimulator from "@/app/components/QuoteSimulator";
import Opening from "./Opening";
import Office from "./Office";
import Territory from "./Territory";
import TurfSection from "./TurfSection";
import Questions from "./Questions";
import Voice from "./Voice";
import Words from "./Words";
import s from "./nosotros.module.css";

// Serif de la misma estirpe que la del titular de El Frente en 2008.
const display = EB_Garamond({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Nosotros | Pioneros en grama sintética en Colombia | Proyectos y Montajes",
  description:
    "La historia de Hermes López y Proyectos y Montajes: 20 años importando, distribuyendo e instalando grama sintética deportiva, recreativa y decorativa en Colombia.",
};

const USES = [
  {
    name: "Deportiva",
    text: "Canchas de fútbol, pádel y tenis.",
    href: "/servicios/canchas-deportivas",
    src: "/images/futbol/IMG_7565.JPG",
    alt: "Cancha de fútbol en grama sintética vista desde la tribuna",
  },
  {
    name: "Recreativa",
    text: "Zonas infantiles y espacios de juego.",
    href: "/servicios/parques-infantiles",
    src: "/images/drive%20organice/parques/15d81928-0e73-46bd-b651-897cd955e52b.jpg",
    alt: "Zona infantil con grama sintética y cuadros de colores con letras",
  },
  {
    name: "Decorativa",
    text: "Terrazas, balcones, techos y jardines.",
    href: "/servicios/paisajismo",
    src: "/images/drive%20organice/piscina/IMG_3672.JPG",
    alt: "Borde de piscina cubierto con grama sintética",
  },
];

export default function NosotrosPage() {
  return (
    <div className={`${display.variable} ${s.page}`}>
      <Opening />

      <section className={s.about}>
        <h2 className={s.statement}>
          <Words>
            Proyectos y Montajes importa, distribuye e instala grama sintética. Solo eso, desde hace 20 años.
          </Words>
        </h2>
        <p className={s.aboutText}>
          Somos pioneros y estamos entre las empresas más antiguas del sector en Colombia. Nos
          especializamos en la grama y en lo que la acompaña: mallas para canchas y pisos para
          gimnasios.
        </p>
        <ul className={s.uses}>
          {USES.map((use) => (
            <li key={use.name}>
              <Link href={use.href}>
                <span className={s.useImage}>
                  <Image src={use.src} alt={use.alt} fill sizes="(min-width: 900px) 50vw, 100vw" />
                </span>
                <strong>{use.name}</strong>
                <span>{use.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.story}>
        <h2><Words>Antes de la grama hubo un mostrador</Words></h2>

        <article className={s.chapter}>
          <h3>1949</h3>
          <div>
            <p className={s.lead}>
              El padre de don Hermes, también Hermes López, funda Casa Hermes en Bucaramanga.
            </p>
            <p>
              Era un almacén que conocía todo el mundo. Si vendía una nevera, también tenía la
              bandeja, el compresor y cada repuesto. Don Hermes pasó por todos los puestos:
              mostrador, bodega, entregas y caja.
            </p>
            <blockquote>
              <Voice src="pinitos" topic="sus primeros pinitos en ventas">
                Ahí aprendí yo, hice mis primeros pinitos en ventas. Yo pasé por todos los puestos en Casa Hermes.
              </Voice>
            </blockquote>
          </div>
        </article>

        <article className={s.chapter}>
          <h3>Tapisol</h3>
          <div>
            <p className={s.lead}>Una fábrica de alfombras descubre la grama.</p>
            <p>
              Los apartamentos de Bogotá cambiaron la alfombra por la cerámica, y Tapisol encontró
              otro uso para sus telares: tejer grama sintética. Don Hermes recibió la distribución
              para el Oriente colombiano.
            </p>
          </div>
        </article>

        <article className={s.chapter}>
          <h3>2006</h3>
          <div>
            <p className={s.lead}>Nace Proyectos y Montajes.</p>
            <p>
              En esa época casi todo el mundo jugaba en canchas de arena. La grama natural era
              escasa y costosa de mantener. Las primeras canchas sintéticas fueron pequeñas, para
              clubes y particulares. Después llegaron los empresarios que las alquilaban por horas,
              y la gente las llenó.
            </p>
            <blockquote>
              <Voice src="millonada" topic="el alquiler de las primeras canchas">
                Hace 20 años, alquilar una cancha sintética valía 100.000 pesos la hora. En esa época, eso era una millonada.
              </Voice>
            </blockquote>
          </div>
        </article>

        <article className={s.chapter}>
          <h3>Hoy</h3>
          <div>
            <p className={s.lead}>También pádel, con el kit completo de fábrica.</p>
            <p>
              La estructura metálica, los vidrios y la grama llegan juntos y del mismo fabricante.
              Por eso podemos responder por la garantía de toda la cancha.
            </p>
            <div className={s.padel}>
              <Image
                src="/images/padel/7ad44112-8715-477f-a253-8cd0c796ba8b.jpg"
                alt="Cancha de pádel con grama azul, estructura verde y vidrios"
                fill
                sizes="(min-width: 900px) 55vw, 100vw"
              />
            </div>
          </div>
        </article>
      </section>

      <Office />

      <TurfSection />

      <Questions />

      <Territory />

      <section className={s.word}>
        <blockquote><Words>“Yo siempre quedo bien.”</Words></blockquote>
        <div className={s.wordBy}>
          <p>Hermes López, después de más de 1.500 proyectos y 1.200 canchas</p>
          <Voice src="quedo-bien" topic="su trayectoria">
            Y yo siempre quedo bien. Yo doy más de 1.500 proyectos, nunca he quedado mal.
          </Voice>
        </div>
        <div className={s.wordImage}>
          <Image
            src="/images/futbol/806ebee3-c75b-4dcf-8e3b-eae1d864d211.jpg"
            alt="Vista aérea de una cancha de fútbol en grama sintética dentro de un barrio"
            fill
            sizes="100vw"
          />
        </div>
          <dl>
            <div>
              <dt>Primero la base</dt>
              <dd>Te asesoramos desde el comienzo. No instalamos una cancha sin aprobar antes su base.</dd>
            </div>
            <div>
              <dt>Lo que empezamos, lo terminamos</dt>
              <dd>
                <Voice src="cumplimos" topic="cumplirle al cliente">
                  Yo he perdido plata en negocios y, a pesar de eso, le cumplimos al cliente.
                </Voice>
              </dd>
            </div>
            <div>
              <dt>Como la grama natural</dt>
              <dd>Esa es la meta en cada cancha: que el jugador esté cómodo y no sienta la diferencia.</dd>
            </div>
          </dl>
      </section>

      <section className={s.quote}>
        <h2><Words>Cuéntanos qué quieres construir</Words></h2>
        <p>Cancha nueva, zona infantil, terraza o el mantenimiento de una grama que ya tienes.</p>
        <QuoteSimulator />
      </section>
    </div>
  );
}
