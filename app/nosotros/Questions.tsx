import Voice from "./Voice";
import Words from "./Words";
import s from "./nosotros.module.css";

// Preguntas hechas en la entrevista, con la respuesta en la voz de don Hermes.
const QUESTIONS = [
  {
    question: "¿Qué es Proyectos y Montajes?",
    text: "Una empresa que importa, distribuye e instala grama sintética para canchas, zonas infantiles, terrazas, techos y jardines.",
    src: "pioneros",
    quote: "Somos pioneros en este tema, nos hemos especializado. Somos una empresa que solamente hace grama sintética y sus accesorios.",
  },
  {
    question: "¿En qué momento llegó el pádel?",
    text: "Hace unos dos años. Importamos la cancha como un solo kit: estructura metálica, vidrios y grama del mismo fabricante.",
    src: "kit-completo",
    quote: "Nosotros traemos el kit completo, original. No lo armamos, viene ya listo.",
  },
  {
    question: "¿También hacen el mobiliario de los parques infantiles?",
    text: "Hemos vendido algunos juegos, pero lo nuestro es la grama.",
    src: "enfocados",
    quote: "Yo soy enfocado en grama sintética, especializado en grama sintética, de manera que no nos distraemos con otras cosas.",
  },
  {
    question: "¿Puedo pedirles grama natural?",
    text: "No la instalamos, pero te recomendamos colegas que sí lo hacen.",
    src: "grama-natural",
    quote: "No, grama natural no tenemos. Yo tengo amigos que lo hacen y se los transfiero a ellos.",
  },
  {
    question: "¿Qué comprende el mantenimiento?",
    text: "Depende de la grama. En una cancha de fútbol revisamos las uniones y las líneas, y renovamos el caucho.",
    src: "uniones",
    quote: "Hay que revisar las uniones de los rollos, hay que revisar las líneas. Las líneas se instalan durante el proceso y van pegadas con calor. Entonces, con el tiempo, se despegan.",
  },
];

export default function Questions() {
  return (
    <section className={s.questions}>
      <h2>
        <Words>Le preguntamos a don Hermes</Words>
      </h2>
      <div>
        {QUESTIONS.map(({ question, text, src, quote }, i) => (
          <details key={src} name="entrevista" open={i === 0}>
            <summary>
              <h3>{question}</h3>
            </summary>
            <div className={s.answer}>
              <p>{text}</p>
              <Voice src={src} topic={question}>
                {quote}
              </Voice>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
