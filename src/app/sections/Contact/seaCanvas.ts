import {
  clamp,
  fitCanvas,
  observeVisibility,
  prefersReducedMotion,
  readCssVariable,
} from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";
import { subscribeToTheme } from "@/src/lib/theme";

type Point = [x: number, y: number];
type SeaPoint = { x: number; z: number };

const COLUMNS = 84;
const ROWS = 34;
const CAMERA_HEIGHT = 2.3;
const PLANE_HEIGHT = 1.1;
const LOOP_TIME = 0.9;
const RIPPLE_TIME = 3.5;
const MAX_RIPPLES = 5;

/** Mar de pontos em perspectiva com um avião de papel que segue o cursor. */
export function createPaperSea(canvas: HTMLCanvasElement, links: Element[]) {
  const context = canvas.getContext("2d")!;
  const controller = new AbortController();
  const { signal } = controller;
  const isStill = prefersReducedMotion();
  const target: SeaPoint = { x: 0, z: 5.5 };
  const plane = { x: -1.5, z: 6.5, speedX: 0, speedZ: 0 };
  const ripples: (SeaPoint & { age: number })[] = [];

  let size = { width: 0, height: 0 };
  let horizon = 0;
  let scale = 0;
  let colors = readColors();
  let isGuided = false;
  let isVisible = false;
  let loop = 0; // de 0 a 1 durante a pirueta
  let lastFrameAt = 0;
  let frame = 0;

  function readColors() {
    return {
      dot: `rgb(${readCssVariable("--dot")})`,
      ink: readCssVariable("--ink"),
      paper: readCssVariable("--paper"),
    };
  }

  const project = (x: number, y: number, z: number): Point => [
    size.width / 2 + (x / z) * scale,
    horizon + ((CAMERA_HEIGHT - y) / z) * scale * 0.62,
  ];

  function getWaterHeight(x: number, z: number, time: number) {
    let height =
      Math.sin(x * 0.9 + time * 1.1) * 0.13 +
      Math.sin(z * 1.3 - time * 1.5 + x * 0.35) * 0.15;
    for (const ripple of ripples) {
      const toCrest = Math.hypot(x - ripple.x, z - ripple.z) - ripple.age * 3.4;
      if (Math.abs(toCrest) >= 1.1) continue;
      height +=
        Math.cos(toCrest * 2.9) *
        (1 - Math.abs(toCrest) / 1.1) *
        0.55 *
        Math.exp(-ripple.age * 1.1);
    }
    return height;
  }

  function drawSea(time: number) {
    const { width, height } = size;
    const density = width < 600 ? 0.62 : 1;
    // Metade do espaço entre colunas: pontos vizinhos não se fundem.
    const largestRadius = width / COLUMNS / 2;
    context.fillStyle = colors.dot;
    context.beginPath();
    for (let row = 0; row < ROWS; row++) {
      const z = 1.9 + (row / ROWS) ** 1.7 * 17;
      const halfWidth = (width / 2 / scale) * z * 1.05;
      for (let column = 0; column < COLUMNS; column++) {
        const offset = (column + (row % 2) / 2) / COLUMNS;
        const x = (offset * 2 - 1) * halfWidth;
        const water = getWaterHeight(x, z, time);
        const [dotX, dotY] = project(x, water, z);
        const shadow = Math.exp(
          -((x - plane.x) ** 2 + ((z - plane.z) * 0.8) ** 2) * 2.2,
        );
        const sideFade = 1 - Math.abs((dotX / width) * 2 - 1) ** 6;
        const bottomFade = clamp((height - dotY) / 40, 0, 1);
        const wantedRadius =
          (2.5 + water * 6.5 + shadow * 3.6) *
          Math.min(1.9, 5 / z) *
          density *
          sideFade *
          bottomFade;
        const radius = Math.min(wantedRadius, largestRadius);
        if (radius < 0.25) continue;
        context.moveTo(dotX + radius, dotY);
        context.arc(dotX, dotY, radius, 0, Math.PI * 2);
      }
    }
    context.fill();
  }

  /** Dobradura com duas asas e a quilha, em coordenadas 3D. */
  function drawPlane(time: number) {
    const roll = clamp(plane.speedX * 5, -0.9, 0.9) + loop * Math.PI * 2;
    const heading = clamp(plane.speedX * 7, -0.8, 0.8);
    const pitch = 0.2 + clamp(plane.speedZ * 3, -0.35, 0.35);
    const lift = Math.sin(time * 1.7) * 0.08 + Math.sin(loop * Math.PI) * 0.75;

    const place = (x: number, y: number, z: number) => {
      const rolledX = x * Math.cos(roll) - y * Math.sin(roll);
      const rolledY = x * Math.sin(roll) + y * Math.cos(roll) + z * pitch;
      return project(
        plane.x + rolledX * Math.cos(heading) + z * Math.sin(heading),
        PLANE_HEIGHT + lift + rolledY,
        plane.z + z * Math.cos(heading) - rolledX * Math.sin(heading),
      );
    };

    const nose = place(0, 0, 1.05);
    const keel = place(0, -0.3, -0.5);
    const foldLeft = place(-0.1, 0.06, -0.5);
    const foldRight = place(0.1, 0.06, -0.5);
    const faces = [
      { points: [nose, foldLeft, keel], color: colors.dot },
      { points: [nose, foldRight, keel], color: colors.dot },
      {
        points: [nose, place(-0.72, 0.16, -0.62), foldLeft],
        color: colors.paper,
      },
      {
        points: [nose, place(0.72, 0.16, -0.62), foldRight],
        color: colors.paper,
      },
    ];

    context.lineWidth = size.width < 600 ? 1.8 : 2.4;
    context.lineJoin = "round";
    context.strokeStyle = colors.ink;
    for (const { points, color } of faces) {
      context.beginPath();
      points.forEach((point, i) =>
        i ? context.lineTo(...point) : context.moveTo(...point),
      );
      context.closePath();
      context.fillStyle = color;
      context.fill();
      context.stroke();
    }
  }

  function draw(now: number) {
    const time = isStill ? 1 : now / 1000;
    context.clearRect(0, 0, size.width, size.height);
    drawSea(time);
    drawPlane(time);
  }

  function movePlane(elapsed: number, time: number) {
    if (!isGuided) {
      target.z = 5.6 + Math.cos(time * 0.9) * 1.2;
      const edge = (size.width / 2 / scale) * target.z * 0.6;
      target.x = Math.sin(time * 0.45) * edge;
    }
    const { x, z } = plane;
    const pull = 1 - Math.exp(-elapsed * 2.6);
    plane.x += (target.x - x) * pull;
    plane.z += (target.z - z) * pull;
    plane.speedX += (plane.x - x - plane.speedX) * 0.15;
    plane.speedZ += (plane.z - z - plane.speedZ) * 0.15;
    if (loop > 0) {
      loop += elapsed / LOOP_TIME;
      if (loop >= 1) loop = 0;
    }
  }

  function animate(now: number) {
    if (!isVisible) return;
    const elapsed = Math.min(0.05, (now - (lastFrameAt || now)) / 1000);
    lastFrameAt = now;
    movePlane(elapsed, now / 1000);
    for (const ripple of ripples) ripple.age += elapsed;
    while (ripples[0]?.age > RIPPLE_TIME) ripples.shift();
    draw(now);
    frame = requestAnimationFrame(animate);
  }

  function getSeaPoint(event: MouseEvent): SeaPoint {
    const box = canvas.getBoundingClientRect();
    const y = Math.max(event.clientY - box.top, horizon + size.height * 0.12);
    const z = clamp((CAMERA_HEIGHT * scale * 0.62) / (y - horizon), 2.9, 11);
    const x = ((event.clientX - box.left - size.width / 2) / scale) * z;
    return { x, z };
  }

  function makeRipple({ x, z }: SeaPoint) {
    ripples.push({ x, z, age: 0 });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
    if (loop) {
      sound.drop();
    } else {
      loop = 0.001;
      sound.fly();
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    size = fitCanvas(canvas, context);
    horizon = size.height * 0.2;
    scale = Math.max(size.width * 0.65, size.height * 1.1);
    draw(performance.now());
  });
  resizeObserver.observe(canvas);
  const unsubscribeTheme = subscribeToTheme(() => {
    colors = readColors();
    draw(performance.now());
  });
  let stopObserving = () => {};

  if (!isStill) {
    stopObserving = observeVisibility(canvas, (visible) => {
      isVisible = visible;
      lastFrameAt = 0;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(animate);
    });
    canvas.addEventListener(
      "pointermove",
      (event) => {
        isGuided = true;
        Object.assign(target, getSeaPoint(event));
      },
      { signal },
    );
    canvas.addEventListener("pointerleave", () => (isGuided = false), {
      signal,
    });
    canvas.addEventListener(
      "click",
      (event) => makeRipple(getSeaPoint(event)),
      { signal },
    );
    for (const link of links) {
      link.addEventListener("pointerenter", () => makeRipple(plane), {
        signal,
      });
    }
  }

  return () => {
    isVisible = false;
    cancelAnimationFrame(frame);
    controller.abort();
    resizeObserver.disconnect();
    stopObserving();
    unsubscribeTheme();
  };
}
