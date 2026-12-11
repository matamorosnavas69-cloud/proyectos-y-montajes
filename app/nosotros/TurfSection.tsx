"use client";

import { useEffect, useId, useRef, useState } from "react";
import Voice from "./Voice";
import styles from "./turf.module.css";

const steps = [
  ["La fibra", "La grama de fútbol es alta. Sola, sería apenas una alfombra."],
  ["La arena", "Va primero, sobre la grama, y se queda ahí toda la vida."],
  ["El caucho", "Va encima de la arena. Da la suavidad de la grama natural y protege la fibra: el jugador debe pisar caucho, no fibra."],
  ["El mantenimiento", "Con las pisadas el caucho se comprime y la fibra queda expuesta. Renovamos el caucho y revisamos las uniones y las líneas."],
] as const;

const sandStart = 0.14;
const rubberStart = 0.33;
const maintenanceStart = 0.54;
const settledFrame = 0.53;

// Dos pasos de una misma zancada: dónde caen y cuándo pisan y se levantan.
const strides = [
  { x: 0.43, down: [0.55, 0.62], up: [0.69, 0.76] },
  { x: 0.73, down: [0.67, 0.74], up: [0.8, 0.87] },
] as const;

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(from: number, to: number, value: number) {
  const fraction = clamp((value - from) / (to - from));
  return fraction * fraction * (3 - 2 * fraction);
}

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo preparar la escena de grama.");
  return { canvas, context };
}

function lightAt(x: number) {
  return 0.62 + 0.38 * Math.exp(-4.5 * (x - 0.24) ** 2);
}

function grainSprites(random: () => number, sand: boolean) {
  return Array.from({ length: 36 }, (_, index) => {
    const { canvas, context } = surface(28, 28);
    const tone = (index % 9) / 8;
    const top = sand ? 120 + 105 * tone : 37 + 87 * tone;
    const gradient = context.createLinearGradient(5, 4, 21, 25);
    gradient.addColorStop(0, sand ? `rgb(${top}, ${top * 0.93}, ${top * 0.73})` : `rgb(${top * 0.82}, ${top}, ${top * 0.97})`);
    gradient.addColorStop(0.42, sand ? "#85785c" : "#303d39");
    gradient.addColorStop(1, sand ? "#2f2e24" : "#090f0e");
    context.fillStyle = gradient;
    context.beginPath();
    const points = 4 + (index % 4);
    for (let point = 0; point < points; point++) {
      const angle = (point / points) * Math.PI * 2;
      const radius = 7 + random() * 5;
      context.lineTo(14 + Math.cos(angle) * radius, 14 + Math.sin(angle) * radius);
    }
    context.closePath();
    context.fill();
    context.strokeStyle = sand ? "rgba(249,232,194,.22)" : "rgba(158,197,176,.18)";
    context.lineWidth = 0.85;
    context.stroke();
    return canvas;
  });
}

function bedTexture(sprites: HTMLCanvasElement[], sand: boolean) {
  const { canvas, context } = surface(1536, sand ? 86 : 230);
  const random = seededRandom(sand ? 827 : 907);
  const { width, height } = canvas;
  const edge = (x: number) => 6 + Math.sin(x * 0.029) * 2 + Math.cos(x * 0.071) * 2;
  const base = context.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, sand ? "#7c7056" : "#36413a");
  base.addColorStop(1, sand ? "#302e25" : "#131c19");
  context.fillStyle = base;
  context.beginPath();
  for (let x = 0; x <= width; x += 4) context.lineTo(x, edge(x));
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.fill();

  const rows = sand ? 13 : 31;
  const columns = sand ? 240 : 207;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = ((column + random()) / columns) * width;
      const y = edge(x) + ((row + random()) / rows) * (height - edge(x));
      const size = sand ? 4 + random() * 10 : 6 + random() * 14;
      const shade = Math.round(clamp(lightAt(x / width) * (0.4 + 0.75 * random())) * 8);
      const grain = sprites[Math.floor(random() * 4) * 9 + shade];
      context.drawImage(grain, x - size / 2, y - size / 2, size, size);
    }
  }
  return canvas;
}

function fallingGrains(random: () => number, sprites: HTMLCanvasElement[], count: number) {
  return Array.from({ length: count }, () => ({
    x: random(),
    delay: random() * 0.78,
    duration: 0.11 + random() * 0.11,
    drift: (random() - 0.5) * 0.14,
    size: 0.45 + random(),
    sprite: sprites[Math.floor(random() * sprites.length)],
  }));
}

type FallingGrains = ReturnType<typeof fallingGrains>;

function paintFall(
  context: CanvasRenderingContext2D,
  grains: FallingGrains,
  phase: number,
  width: number,
  ground: number,
  grainSize: number,
) {
  if (phase <= 0 || phase >= 1) return;
  for (const grain of grains) {
    const travel = (phase - grain.delay) / grain.duration;
    if (travel <= 0 || travel >= 1) continue;
    const x = (grain.x + grain.drift * (1 - travel)) * width;
    const y = ground - ground * 1.16 * (1 - travel ** 1.75);
    const size = grainSize * grain.size;
    context.globalAlpha = (0.25 + 0.75 * lightAt(grain.x)) * (1 - ease(0.86, 1, travel));
    context.drawImage(grain.sprite, x - size / 2, y - size / 2, size, size);
  }
  context.globalAlpha = 1;
}

function makeScene() {
  const random = seededRandom(160934);
  const sand = grainSprites(random, true);
  const rubber = grainSprites(random, false);
  const blades = Array.from({ length: 3 }, (_, depth) =>
    Array.from({ length: [124, 116, 94][depth] }, (_, index) => ({
      x: ((index + random()) / [124, 116, 94][depth]) * 1.08 - 0.04,
      height: 0.69 + random() * 0.45,
      width: 0.008 + random() * 0.018,
      bend: (random() - 0.47) * 0.48,
      tint: random(),
      phase: random() * Math.PI * 2,
    })),
  );
  return {
    blades,
    sandBed: bedTexture(sand, true),
    rubberBed: bedTexture(rubber, false),
    sandFall: fallingGrains(random, sand, 330),
    rubberFall: fallingGrains(random, rubber, 380),
    refillFall: fallingGrains(random, rubber, 410),
  };
}

type Scene = ReturnType<typeof makeScene>;

function makeFrame(scene: Scene, width: number, height: number, ratio: number) {
  const pile = Math.min(height * 0.61, width * 0.52);
  const ground = height * 0.81;
  const backing = pile * 0.085;
  const background = surface(width * ratio, height * ratio);
  const context = background.context;
  context.scale(ratio, ratio);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  // Sombra entre las raíces, para que no asome el fondo blanco.
  const roots = context.createLinearGradient(0, ground - pile * 0.3, 0, ground);
  roots.addColorStop(0, "rgba(22,52,40,0)");
  roots.addColorStop(0.75, "rgba(22,52,40,.85)");
  roots.addColorStop(1, "#163428");
  context.fillStyle = roots;
  context.fillRect(0, ground - pile * 0.3, width, pile * 0.3);

  const soft = surface(width * 0.6, height * 0.6);
  soft.context.scale(0.6, 0.6);
  const rows = scene.blades.map((blades, depth) => blades.map((blade) => {
    const root = ground + (depth - 2) * backing * 0.65;
    const length = blade.height * pile * (0.81 + depth * 0.095);
    const light = lightAt(blade.x) * (0.54 + depth * 0.23);
    const color = context.createLinearGradient(0, root - length, 0, root);
    color.addColorStop(0, `hsl(${94 + blade.tint * 52} 44% ${19 + 43 * light}%)`);
    color.addColorStop(0.38, `hsl(${113 + blade.tint * 45} 49% ${12 + 23 * light}%)`);
    color.addColorStop(1, "#102921");
    return { ...blade, root, length, light, color };
  }));

  return { width, height, pile, ground, backing, background: background.canvas, soft, rows };
}

type Frame = ReturnType<typeof makeFrame>;

function paintBlades(
  context: CanvasRenderingContext2D,
  blades: Frame["rows"][number],
  frame: Frame,
  time: number,
  wear: number,
  pressure: (x: number) => number,
  rim: boolean,
) {
  const { width, pile } = frame;
  for (const blade of blades) {
    const x = blade.x * width;
    const localWear = wear * (0.5 + 0.5 * blade.tint) + pressure(blade.x) * 0.47;
    const bow = (blade.bend + Math.sin(time * 0.0015 + blade.phase) * 0.033 + localWear * (blade.bend < 0 ? -0.44 : 0.54)) * pile;
    const tip = x + bow;
    const height = blade.length * (1 - 0.27 * localWear);
    const root = blade.root;
    const thickness = Math.max(0.9, blade.width * pile);

    context.fillStyle = blade.color;
    context.beginPath();
    context.moveTo(x - thickness * 0.48, root);
    context.bezierCurveTo(x - thickness, root - height * 0.53, x + bow * 0.46, root - height * 0.9, tip, root - height);
    context.bezierCurveTo(tip - bow * 0.49 + thickness * 0.75, root - height * 0.76, x + thickness * 0.29, root - height * 0.4, x + thickness * 0.52, root);
    context.fill();

    if (rim) {
      context.beginPath();
      context.moveTo(x - thickness * 0.46, root - height * 0.07);
      context.bezierCurveTo(x - thickness * 0.9, root - height * 0.53, x + bow * 0.46, root - height * 0.9, tip, root - height);
      context.strokeStyle = `rgba(178,216,153,${0.09 + blade.light * 0.32})`;
      context.lineWidth = Math.max(0.45, thickness * 0.13);
      context.stroke();
    }
  }
}

function paintBed(
  context: CanvasRenderingContext2D,
  texture: HTMLCanvasElement,
  width: number,
  bottom: number,
  thickness: number,
  reveal: number,
  dent: (x: number) => number,
) {
  if (reveal <= 0 || thickness <= 0) return;
  const height = Math.max(1, Math.round(texture.height * reveal));
  const top = texture.height - height;
  const visibleHeight = thickness * height / texture.height;
  const strips = 64;
  for (let strip = 0; strip < strips; strip++) {
    const start = strip / strips;
    const end = (strip + 1) / strips;
    const left = Math.round(start * width);
    const right = Math.round(end * width);
    const depth = Math.min(visibleHeight * 0.82, dent((start + end) / 2));
    context.drawImage(texture, start * texture.width, top, (end - start) * texture.width, height,
      left, bottom - visibleHeight + depth, right - left, visibleHeight - depth);
  }
}

const upper = "M-47-5C-52-13-51-27-47-43C-38-47-24-46-15-42C-9-36-1-30 10-26C25-21 40-19 48-12C54-7 52-3 47-2L-47-5Z";
const outsole = "M-48-6C-30-5-18-8-4-7C14-6 30-1 51-5C53-1 49 1 44 1C28 3 12-1-3-2C-18-3-32 1-45 0C-49-1-50-4-48-6Z";
const sock = "M-45-41C-42-58-43-72-47-96C-51-118-54-150-54-190L-1-190C-3-150-6-120-11-98C-15-80-17-60-15-40C-26-37-38-38-45-41Z";

function paintBoot(
  context: CanvasRenderingContext2D,
  { width, pile }: Frame,
  { x, landing, lifting }: { x: number; landing: number; lifting: number },
  floor: number,
) {
  if (landing <= 0 || lifting >= 1) return;
  const away = 1 - landing + lifting;
  context.save();
  context.translate(
    x * width + (lifting - (1 - landing)) * pile * 0.34,
    floor - away * pile * 1.25,
  );
  context.scale(pile / 108, pile / 108);
  // Llega con la punta arriba y se va despegando primero el talón.
  context.translate(46 * lifting, 0);
  context.rotate(-0.2 * (1 - landing) + 0.42 * lifting);
  context.translate(-46 * lifting, 0);
  context.lineCap = "round";

  const cloth = context.createLinearGradient(-56, 0, -4, 0);
  cloth.addColorStop(0, "#08403b");
  cloth.addColorStop(0.42, "#15766b");
  cloth.addColorStop(1, "#062e2b");
  const leg = new Path2D(sock);
  context.fillStyle = cloth;
  context.fill(leg);
  context.save();
  context.clip(leg);
  context.strokeStyle = "rgba(255,255,255,.9)";
  context.lineWidth = 5;
  for (const y of [-99, -88]) {
    context.beginPath();
    context.moveTo(-62, y);
    context.quadraticCurveTo(-30, y + 7, 2, y);
    context.stroke();
  }
  context.restore();

  context.fillStyle = "#8fc93a";
  for (const stud of [-42, -29, 10, 25, 39]) {
    context.beginPath();
    context.moveTo(stud - 3.6, -2);
    context.lineTo(stud + 3.6, -2);
    context.lineTo(stud + 2, 7);
    context.lineTo(stud - 2, 7);
    context.fill();
  }

  const body = new Path2D(upper);
  const leather = context.createLinearGradient(-20, -46, 2, 0);
  leather.addColorStop(0, "#2d4a45");
  leather.addColorStop(0.45, "#12302c");
  leather.addColorStop(1, "#071a18");
  context.fillStyle = leather;
  context.fill(body);
  context.save();
  context.clip(body);
  // Brillo del empeine, talonera y costura de la puntera.
  const shine = context.createLinearGradient(0, -32, 10, -10);
  shine.addColorStop(0, "rgba(205,232,222,.42)");
  shine.addColorStop(1, "rgba(205,232,222,0)");
  context.fillStyle = shine;
  context.fillRect(-14, -46, 70, 46);
  context.fillStyle = "rgba(143,201,58,.95)";
  context.fill(new Path2D("M-52-30C-44-29-38-20-37-4L-54-4Z"));
  context.strokeStyle = "rgba(220,238,231,.3)";
  context.lineWidth = 0.7;
  context.stroke(new Path2D("M27-24C24-17 25-9 29-2M-15-42C-17-30-12-17-2-5"));
  context.strokeStyle = "#8fc93a";
  context.lineWidth = 2.6;
  context.stroke(new Path2D("M-24-8C-12-12-2-18 6-25M-14-7C-3-11 6-16 13-23"));
  context.restore();

  context.strokeStyle = "#f4faf7";
  context.lineWidth = 1.7;
  context.stroke(new Path2D("M-15-37L-8-39M-10-32.5L-3-34.5M-4-28.5L3-30.5M2-25.5L9-27.5"));
  context.strokeStyle = "#0a2825";
  context.lineWidth = 2.4;
  context.stroke(new Path2D("M-47-42.5C-38-46-24-45.5-15-41.5"));
  context.fillStyle = "#a9dc4f";
  context.fill(new Path2D(outsole));
  context.restore();
}

function render(context: CanvasRenderingContext2D, scene: Scene, frame: Frame, progress: number, time: number) {
  const { width, height, ground, backing, pile, soft } = frame;
  const sand = clamp((progress - sandStart) / 0.18);
  const rubber = clamp((progress - rubberStart) / 0.19);
  const refill = clamp((progress - 0.87) / 0.12);
  const worn = 0.21 * ease(0.6, 0.66, progress) + 0.29 * ease(0.72, 0.78, progress);
  const refillReveal = ease(0, 1, refill);
  const wear = worn * (1 - refillReveal);
  const feet = strides.map(({ x, down, up }) => {
    const landing = ease(down[0], down[1], progress);
    const lifting = ease(up[0], up[1], progress);
    // Solo hunde la grama en el último tramo de la bajada.
    return { x, landing, lifting, weight: ease(0.72, 1, landing) * (1 - ease(0, 0.28, lifting)) };
  });
  // Huella plana del largo de la suela, con bordes suaves.
  const sole = (pile * 0.56) / width;
  const pressure = (x: number) => feet.reduce((most, foot) => Math.max(most, foot.weight * Math.exp(-(((x - foot.x) / sole) ** 6))), 0);
  const dent = (x: number) => pile * 0.13 * pressure(x);
  const sandLevel = pile * 0.19 * ease(0, 0.98, sand);
  const rubberLevel = pile * 0.59 * (1 - worn);
  const refillLevel = pile * 0.59 * worn;
  const rubberReveal = ease(0, 0.98, rubber);
  const rubberBottom = ground - sandLevel;
  const rubberTop = rubberBottom - rubberLevel * rubberReveal;
  const overlap = pile * 0.05; // las capas se montan un poco para no dejar costura

  context.drawImage(frame.background, 0, 0, width, height);
  soft.context.clearRect(0, 0, width, height);
  paintBlades(soft.context, frame.rows[0], frame, time, wear, pressure, false);
  context.drawImage(soft.canvas, 0, 0, width, height);
  paintBlades(context, frame.rows[1], frame, time, wear, pressure, false);
  paintBlades(context, frame.rows[2], frame, time, wear, pressure, true);
  // Antes que el caucho, para que los taches queden enterrados.
  for (const foot of feet) paintBoot(context, frame, foot, rubberTop + dent(foot.x) + pile * 0.015);

  paintBed(context, scene.sandBed, width, ground + 1, pile * 0.19, ease(0, 0.98, sand), () => 0);
  paintBed(context, scene.rubberBed, width, rubberBottom + overlap, rubberLevel + overlap, rubberReveal, dent);
  paintBed(context, scene.rubberBed, width, rubberTop + overlap, refillLevel + overlap, refillReveal, () => 0);
  paintFall(context, scene.sandFall, sand, width, ground - sandLevel, pile * 0.024);
  paintFall(context, scene.rubberFall, rubber, width, rubberTop, pile * 0.031);
  paintFall(context, scene.refillFall, refill, width, rubberTop - refillLevel * refillReveal, pile * 0.031);

  context.fillStyle = "#111f1b";
  context.fillRect(0, ground + 1, width, backing * 0.23);
}

export default function TurfSection() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const heading = useId();
  const [activeStep, setActiveStep] = useState<number | null>(0);

  useEffect(() => {
    const container = section.current;
    const sticky = stage.current;
    const canvas = art.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!container || !sticky || !canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: Scene | undefined;
    let frame: Frame | undefined;
    let visible = false;
    let request = 0;
    let currentStep: number | null = 0;
    let stickyTop = 0;
    let scrollRange = 0;
    let ratio = 0;
    let shown = -1; // avance dibujado, con inercia
    let last = 0;

    function measure() {
      if (!container || !sticky || !canvas || !context) return;
      stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
      scrollRange = Math.max(1, container.offsetHeight - sticky.offsetHeight);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (!width || !height || (frame?.width === width && frame.height === height && ratio === nextRatio)) return;
      scene ??= makeScene();
      ratio = nextRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      frame = makeFrame(scene, width, height, ratio);
    }

    function syncStep(step: number | null) {
      if (step === currentStep) return;
      currentStep = step;
      setActiveStep(step);
    }

    function draw(time: number) {
      request = 0;
      if (!visible || motion.matches || !container || !context) return;
      if (ratio !== Math.min(window.devicePixelRatio || 1, 2)) measure();
      const target = clamp((stickyTop - container.getBoundingClientRect().top) / scrollRange);
      shown = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-Math.min(64, time - last) / 130));
      last = time;
      const progress = shown;
      const step = progress >= maintenanceStart ? 3 : progress >= rubberStart ? 2 : progress >= sandStart ? 1 : 0;
      syncStep(step);
      if (scene && frame) render(context, scene, frame, progress, time);
      request = window.requestAnimationFrame(draw);
    }

    function update() {
      if (motion.matches) {
        window.cancelAnimationFrame(request);
        request = 0;
        syncStep(null);
        if (scene && frame && context) render(context, scene, frame, settledFrame, 0);
      } else if (visible && !request) {
        request = window.requestAnimationFrame(draw);
      }
    }

    function resize() {
      if (!visible) return;
      measure();
      update();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        resize();
      } else {
        window.cancelAnimationFrame(request);
        request = 0;
        shown = -1;
      }
    });
    const resizeObserver = new ResizeObserver(resize);
    intersection.observe(container);
    resizeObserver.observe(container);
    resizeObserver.observe(canvas);
    motion.addEventListener("change", resize);

    return () => {
      window.cancelAnimationFrame(request);
      intersection.disconnect();
      resizeObserver.disconnect();
      motion.removeEventListener("change", resize);
    };
  }, []);

  return (
    <section className={styles.section} ref={section} aria-labelledby={heading}>
      <div className={styles.stage} ref={stage}>
        <canvas className={styles.canvas} ref={art} aria-hidden="true" />
        <div className={styles.copy}>
          <h2 id={heading}>Lo que pisa el jugador</h2>
          <ol className={styles.steps} role="list">
            {steps.map(([title, body], index) => (
              <li key={title} aria-current={index === activeStep ? "step" : undefined}>
                <h3>{title}</h3>
                <p>{body}</p>
                {index === steps.length - 1 && (
                  <Voice src="aceite" topic="el mantenimiento de la grama">
                    Es importantísimo. Ese material es como cuando usted tiene un carro y debe cambiarle aceite.
                  </Voice>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

