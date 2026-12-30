import {
  fitCanvas,
  observeVisibility,
  prefersReducedMotion,
  readCssVariable,
} from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";
import { subscribeToTheme } from "@/src/lib/theme";

const DOT_GAP = 13;
const CURSOR_RADIUS = 120;

type Wave = {
  x: number;
  y: number;
  radius: number;
  strength: number;
  speed: number;
  width: number;
  height: number;
  decay: number;
};

export type Halftone = ReturnType<typeof createHalftone>;

/** Retícula que nasce na ponta dos dedos do personagem e reage ao cursor. */
export function createHalftone(
  canvas: HTMLCanvasElement,
  hero: HTMLElement,
  character: HTMLElement,
) {
  const context = canvas.getContext("2d")!;
  const isStill = prefersReducedMotion();
  const cursor = { x: -999, y: -999, force: 0, target: 0 };
  const waves: Wave[] = [];
  const controller = new AbortController();
  const { signal } = controller;

  let size = { width: 0, height: 0 };
  let origin = { x: 0, y: 0 };
  let reach = 0;
  let color = "";
  let charge = 0;
  let frame = 0;
  let isVisible = false;

  function measure() {
    size = fitCanvas(canvas, context);
    origin = {
      x: character.offsetLeft + character.offsetWidth * 0.87,
      y: character.offsetTop + character.offsetHeight * 0.41,
    };
    reach = Math.min(character.offsetWidth * 0.98, 560);
    recolor();
  }

  function recolor() {
    color = `rgb(${readCssVariable("--dot")})`;
    draw(performance.now());
  }

  function getDotRadius(x: number, y: number, distance: number, time: number) {
    const falloff = 1 - distance / (reach * (1 + charge * 0.35));
    let radius = 0;
    if (falloff > 0) {
      const pulse = Math.sin(time * (1.5 + charge * 12) - distance / 46);
      radius = Math.pow(falloff, 1.25) * (5.2 + 0.7 * pulse);
    }
    for (const wave of waves) {
      const toCrest = Math.abs(
        Math.hypot(x - wave.x, y - wave.y) - wave.radius,
      );
      const crest = 1 - toCrest / wave.width;
      if (crest > 0) radius += crest * wave.height * wave.strength;
    }
    // Os pontos somem atrás do menu.
    return y < 130 ? radius * Math.max(0, (y - 60) / 70) : radius;
  }

  function draw(now: number) {
    const time = isStill ? 0 : now / 1000;
    cursor.force += (cursor.target - cursor.force) * 0.12;
    context.clearRect(0, 0, size.width, size.height);
    context.fillStyle = color;
    context.beginPath();

    for (let y = DOT_GAP / 2, row = 0; y < size.height; y += DOT_GAP, row++) {
      const start = row % 2 ? DOT_GAP : DOT_GAP / 2;
      for (let x = start; x < size.width; x += DOT_GAP) {
        const dx = x - origin.x;
        const dy = y - origin.y;
        const distance = Math.hypot(dx, dy) || 1;
        const radius = getDotRadius(x, y, distance, time);
        if (radius < 0.35) continue;

        let dotX = x;
        let dotY = y;

        // A carga puxa e gira os pontos em volta da mão.
        if (charge) {
          const pull = 1 - charge * 0.5 * Math.exp(-distance / 330);
          const angle = charge * 1.5 * Math.exp(-distance / 210);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          dotX = origin.x + (dx * cos - dy * sin) * pull;
          dotY = origin.y + (dx * sin + dy * cos) * pull;
        }

        const awayX = dotX - cursor.x;
        const awayY = dotY - cursor.y;
        const away = Math.hypot(awayX, awayY) || 1;
        if (away < CURSOR_RADIUS) {
          const push = (1 - away / CURSOR_RADIUS) ** 2 * 46 * cursor.force;
          dotX += (awayX / away) * push;
          dotY += (awayY / away) * push;
        }

        const drawn = Math.min(radius, 7);
        context.moveTo(dotX + drawn, dotY);
        context.arc(dotX, dotY, drawn, 0, Math.PI * 2);
      }
    }
    context.fill();
  }

  function animate(now: number) {
    if (!isVisible) return;
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i];
      wave.radius += wave.speed;
      wave.strength *= wave.decay;
      if (wave.strength < 0.05) waves.splice(i, 1);
    }
    draw(now);
    frame = requestAnimationFrame(animate);
  }

  function moveCursor(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    cursor.x = event.clientX - box.left;
    cursor.y = event.clientY - box.top;
    if (event.pointerType !== "mouse") return;
    // Paralaxe do personagem, de -1 a 1 em cada eixo.
    const tiltX = (cursor.x / size.width) * 2 - 1;
    const tiltY = (cursor.y / size.height) * 2 - 1;
    character.style.setProperty("--px", tiltX.toFixed(3));
    character.style.setProperty("--py", tiltY.toFixed(3));
  }

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(canvas);
  resizeObserver.observe(character);
  const unsubscribeTheme = subscribeToTheme(recolor);
  let stopObserving = () => {};
  measure();

  if (!isStill) {
    stopObserving = observeVisibility(canvas, (visible) => {
      isVisible = visible;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(animate);
    });
    hero.addEventListener(
      "pointermove",
      (event) => {
        moveCursor(event);
        cursor.target = 1;
      },
      { signal },
    );
    hero.addEventListener("pointerleave", () => (cursor.target = 0), {
      signal,
    });
    hero.addEventListener(
      "pointerdown",
      (event) => {
        if ((event.target as Element).closest("a, button")) return;
        moveCursor(event);
        sound.hop();
        addWave({
          x: cursor.x,
          y: cursor.y,
          strength: 1,
          speed: 13,
          width: 46,
          height: 3.4,
          decay: 0.978,
        });
      },
      { signal },
    );
  }

  function addWave(wave: Omit<Wave, "radius">) {
    waves.push({ ...wave, radius: 0 });
  }

  return {
    addWave,
    setCharge(value: number) {
      charge = value;
    },
    getOrigin: () => origin,
    destroy() {
      isVisible = false;
      cancelAnimationFrame(frame);
      controller.abort();
      resizeObserver.disconnect();
      stopObserving();
      unsubscribeTheme();
    },
  };
}
