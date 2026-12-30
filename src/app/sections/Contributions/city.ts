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
type Rgb = number[];

const HALF_TILE = 0.41;
const CAMERA_PITCH = 0.56;
const TALLEST = 7;
const MAX_ROTATION = 1.15;
const PICK_DISTANCE = 18;

const corners: Point[] = [
  [-HALF_TILE, -HALF_TILE],
  [HALF_TILE, -HALF_TILE],
  [HALF_TILE, HALF_TILE],
  [-HALF_TILE, HALF_TILE],
];
/** Para onde aponta a parede entre cada canto e o seguinte. */
const wallDirections: Point[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

const mix = (from: Rgb, to: Rgb, amount: number) =>
  `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * amount)).join(" ")})`;

const readRgb = (name: string) => readCssVariable(name).split(" ").map(Number);

export function createCity(
  canvas: HTMLCanvasElement,
  days: number[],
  onPick: (day: number) => void,
) {
  const context = canvas.getContext("2d")!;
  const controller = new AbortController();
  const { signal } = controller;
  const busiest = Math.max(1, ...days);
  const weeks = Math.ceil(days.length / 7);
  const buildings = days.map((count, day) => ({
    day,
    count,
    column: Math.floor(day / 7) - (weeks - 1) / 2,
    row: (day % 7) - 3,
    height: count ? 0.5 + Math.sqrt(count / busiest) * (TALLEST - 0.5) : 0,
    center: [0, 0] as Point,
  }));

  let size = { width: 0, height: 0 };
  let colors = readColors();
  let rotation = -0.5;
  let targetRotation = rotation;
  let growth = prefersReducedMotion() ? 1 : 0;
  let selected = -1;
  let isVisible = false;
  let needsDrawing = true;
  let frame = 0;
  let drag: { x: number; rotation: number } | null = null;

  function readColors() {
    return {
      top: readRgb("--tower-top"),
      side: readRgb("--tower-side"),
      floor: readCssVariable("--floor"),
      ink: readCssVariable("--ink"),
    };
  }

  function fillShape(points: Point[], color: string) {
    context.fillStyle = color;
    context.beginPath();
    points.forEach((point, i) =>
      i ? context.lineTo(...point) : context.moveTo(...point),
    );
    context.closePath();
    context.fill();
  }

  function draw() {
    const { width, height } = size;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const heightScale = 0.92 * (width < 600 ? 1.6 : 1);
    // A escala cabe a cidade inteira na tela em qualquer giro.
    const depth = (weeks * Math.abs(sin) + 8 * cos) * CAMERA_PITCH;
    const unit = Math.min(
      width / (weeks * cos + 8 * Math.abs(sin) + 2),
      height / (depth + TALLEST * heightScale + 1),
    );
    const centerY = height / 2 + (TALLEST * heightScale * unit) / 2;
    const project = (x: number, z: number, y: number): Point => [
      width / 2 + (x * cos - z * sin) * unit,
      centerY +
        (x * sin + z * cos) * unit * CAMERA_PITCH -
        y * unit * heightScale,
    ];

    context.clearRect(0, 0, width, height);

    const fromBackToFront = buildings
      .map((building) => ({
        building,
        distance: building.column * sin + building.row * cos,
      }))
      .sort((a, b) => a.distance - b.distance);

    for (const { building } of fromBackToFront) {
      const { column, row, count } = building;
      const isSelected = building.day === selected;
      // Os prédios sobem em onda, da esquerda para a direita.
      const rise = clamp(growth * 1.9 - (column / weeks + 0.5) * 0.9, 0, 1);
      const top = building.height * (1 - (1 - rise) ** 3);
      const base = corners.map(([x, z]): Point => [column + x, row + z]);
      const roof = base.map(([x, z]) => project(x, z, top));

      if (top > 0) {
        wallDirections.forEach(([directionX, directionZ], i) => {
          if (directionX * sin + directionZ * cos <= 0) return;
          const next = (i + 1) % 4;
          fillShape(
            [
              roof[i],
              roof[next],
              project(...base[next], 0),
              project(...base[i], 0),
            ],
            isSelected
              ? colors.ink
              : mix(colors.side, colors.top, i % 2 ? 0.1 : 0.38),
          );
        });
      }

      let roofColor = colors.floor;
      if (count) {
        const lightness = 0.5 - Math.sqrt(count / busiest) * 0.42;
        roofColor = mix(colors.top, [255, 255, 255], lightness);
      } else if (isSelected) {
        roofColor = colors.ink;
      }
      fillShape(roof, roofColor);
      building.center = [
        (roof[0][0] + roof[2][0]) / 2,
        (roof[0][1] + roof[2][1]) / 2,
      ];
    }
    needsDrawing = false;
  }

  // O laço dorme quando nada muda.
  function wake() {
    if (isVisible && !frame) frame = requestAnimationFrame(animate);
  }

  function animate() {
    frame = 0;
    if (!isVisible) return;
    if (growth < 1) {
      growth = Math.min(1, growth + 0.012);
      needsDrawing = true;
    }
    if (Math.abs(targetRotation - rotation) > 0.0005) {
      rotation += (targetRotation - rotation) * 0.13;
      needsDrawing = true;
    }
    if (needsDrawing) {
      draw();
      wake();
    }
  }

  function pickAt(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    let nearest = -1;
    let nearestDistance = PICK_DISTANCE;
    for (const { center, day } of buildings) {
      const distance = Math.hypot(center[0] - x, center[1] - y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = day;
      }
    }
    if (nearest >= 0 && nearest !== selected) onPick(nearest);
  }

  function rotate(event: PointerEvent) {
    if (!drag) return;
    const before = targetRotation;
    targetRotation = clamp(
      drag.rotation - (event.clientX - drag.x) * 0.0045,
      -MAX_ROTATION,
      MAX_ROTATION,
    );
    if (Math.floor(before * 12) !== Math.floor(targetRotation * 12)) {
      sound.tick();
    }
    wake();
  }

  const resizeObserver = new ResizeObserver(() => {
    size = fitCanvas(canvas, context);
    draw();
  });
  resizeObserver.observe(canvas);
  const unsubscribeTheme = subscribeToTheme(() => {
    colors = readColors();
    draw();
  });
  const stopObserving = observeVisibility(
    canvas,
    (visible) => {
      isVisible = visible;
      wake();
    },
    { threshold: 0.2 },
  );

  canvas.addEventListener(
    "pointerdown",
    (event) => {
      drag = { x: event.clientX, rotation: targetRotation };
      canvas.setPointerCapture(event.pointerId);
      pickAt(event);
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    (event) => (drag ? rotate(event) : pickAt(event)),
    { signal },
  );
  for (const type of ["pointerup", "pointercancel"] as const) {
    canvas.addEventListener(type, () => (drag = null), { signal });
  }

  return {
    select(day: number) {
      selected = day;
      needsDrawing = true;
      wake();
    },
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
