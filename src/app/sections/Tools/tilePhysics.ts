import { clamp, observeVisibility } from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";

type Tile = {
  element: HTMLElement;
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  angle: number;
  spin: number;
  isHeld: boolean;
};

const STEPS_PER_FRAME = 3;
const GRAVITY = 0.19;
const STEP = 1.6 / STEPS_PER_FRAME;
const MAX_THROW = 26;
const FRAMES_TO_SLEEP = 90;

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

/** Solta os itens da lista como peças que caem, batem e podem ser jogadas. */
export function createTilePhysics(list: HTMLElement) {
  const elements = [...list.querySelectorAll<HTMLElement>("li")];
  const controller = new AbortController();
  const { signal } = controller;
  let width = 0;
  let height = 0;
  let radius = 0;
  let frame = 0;
  let restingFrames = 0;
  let isVisible = false;
  let hasDropped = false;

  const tiles: Tile[] = elements.map((element) => ({
    element,
    x: 0,
    y: -200,
    speedX: 0,
    speedY: 0,
    angle: 0,
    spin: 0,
    isHeld: false,
  }));

  function measure() {
    width = list.clientWidth;
    height = list.clientHeight;
    radius = elements[0].offsetWidth / 2;
    for (const tile of tiles) tile.x = clamp(tile.x, radius, width - radius);
    wake();
  }

  function drop() {
    tiles.forEach((tile, i) => {
      tile.x = randomBetween(radius, width - radius);
      tile.y = -radius - i * radius * 1.15;
      tile.speedX = randomBetween(-2.5, 2.5);
      tile.angle = randomBetween(-0.7, 0.7);
      tile.spin = randomBetween(-0.05, 0.05);
    });
    wake();
  }

  function wake() {
    restingFrames = 0;
    cancelAnimationFrame(frame);
    if (isVisible) frame = requestAnimationFrame(animate);
  }

  function move(tile: Tile) {
    if (tile.isHeld) return;
    tile.speedY += GRAVITY;
    tile.speedX *= 0.997;
    tile.x += tile.speedX * STEP;
    tile.y += tile.speedY * STEP;
    tile.angle += tile.spin / STEPS_PER_FRAME;

    if (tile.x < radius) {
      tile.x = radius;
      tile.speedX = Math.abs(tile.speedX) * 0.55;
    } else if (tile.x > width - radius) {
      tile.x = width - radius;
      tile.speedX = -Math.abs(tile.speedX) * 0.55;
    }

    if (tile.y > height - radius) {
      tile.y = height - radius;
      if (tile.speedY > 3) sound.bump(tile.speedY);
      tile.speedY = tile.speedY > 1.2 ? -tile.speedY * 0.42 : 0;
      tile.speedX *= 0.94;
      tile.spin = tile.spin * 0.6 + (tile.speedX / radius) * 0.4;
    }
  }

  function collide(a: Tile, b: Tile) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy) || 0.01;
    const minimum = radius * 2.02;
    if (distance >= minimum) return;

    const normalX = dx / distance;
    const normalY = dy / distance;
    // Peça na mão não é empurrada.
    const freeA = a.isHeld ? 0 : 1;
    const freeB = b.isHeld ? 0 : 1;
    const free = freeA + freeB || 1;
    const overlap = (minimum - distance) / free;
    a.x -= normalX * overlap * freeA;
    a.y -= normalY * overlap * freeA;
    b.x += normalX * overlap * freeB;
    b.y += normalY * overlap * freeB;

    const approach =
      (b.speedX - a.speedX) * normalX + (b.speedY - a.speedY) * normalY;
    if (approach >= 0) return;
    if (approach < -4) sound.bump(-approach);
    const impulse = (-approach * 1.25) / free;
    a.speedX -= normalX * impulse * freeA;
    a.speedY -= normalY * impulse * freeA;
    b.speedX += normalX * impulse * freeB;
    b.speedY += normalY * impulse * freeB;

    const slide =
      (b.speedY - a.speedY) * normalX - (b.speedX - a.speedX) * normalY;
    a.spin += (slide / radius) * 0.05;
    b.spin += (slide / radius) * 0.05;
  }

  function animate() {
    for (let step = 0; step < STEPS_PER_FRAME; step++) {
      tiles.forEach(move);
      for (let i = 0; i < tiles.length; i++) {
        for (let j = i + 1; j < tiles.length; j++) collide(tiles[i], tiles[j]);
      }
    }

    let energy = 0;
    for (const tile of tiles) {
      // As peças tendem a voltar a ficar em pé, para o nome ser legível.
      tile.spin = tile.spin * 0.965 - Math.sin(tile.angle) * 0.02;
      tile.y = Math.min(tile.y, height - radius);
      energy +=
        Math.abs(tile.speedX) +
        Math.abs(tile.speedY) +
        Math.abs(tile.spin) * 20;
      tile.element.style.transform = `translate(${tile.x - radius}px, ${tile.y - radius}px) rotate(${tile.angle}rad)`;
    }

    restingFrames = energy < tiles.length * 0.55 ? restingFrames + 1 : 0;
    const isAwake =
      restingFrames < FRAMES_TO_SLEEP || tiles.some((tile) => tile.isHeld);
    if (isVisible && isAwake) frame = requestAnimationFrame(animate);
  }

  function makeThrowable(tile: Tile) {
    const { element } = tile;
    const last = { x: 0, y: 0, time: 0 };

    element.addEventListener(
      "pointerdown",
      (event) => {
        tile.isHeld = true;
        element.setPointerCapture(event.pointerId);
        element.style.zIndex = "2";
        last.x = event.clientX;
        last.y = event.clientY;
        last.time = event.timeStamp;
        sound.hop();
        wake();
      },
      { signal },
    );
    element.addEventListener(
      "pointermove",
      (event) => {
        if (!tile.isHeld) return;
        const box = list.getBoundingClientRect();
        const elapsed = Math.max(8, event.timeStamp - last.time);
        const getSpeed = (distance: number) =>
          clamp((distance / elapsed) * 10, -MAX_THROW, MAX_THROW);
        tile.speedX = (tile.speedX + getSpeed(event.clientX - last.x)) / 2;
        tile.speedY = (tile.speedY + getSpeed(event.clientY - last.y)) / 2;
        last.x = event.clientX;
        last.y = event.clientY;
        last.time = event.timeStamp;
        tile.x = clamp(event.clientX - box.left, radius, width - radius);
        tile.y = clamp(event.clientY - box.top, radius, height - radius);
      },
      { signal },
    );
    for (const type of ["pointerup", "pointercancel"] as const) {
      element.addEventListener(
        type,
        () => {
          tile.isHeld = false;
          element.style.zIndex = "";
          wake();
        },
        { signal },
      );
    }
  }

  tiles.forEach(makeThrowable);
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(list);
  measure();
  const stopObserving = observeVisibility(
    list,
    (visible) => {
      isVisible = visible;
      if (!visible) {
        cancelAnimationFrame(frame);
      } else if (hasDropped) {
        wake();
      } else {
        hasDropped = true;
        drop();
      }
    },
    { threshold: 0.15 },
  );

  return {
    shake() {
      for (const tile of tiles) {
        tile.speedX += randomBetween(-11, 11);
        tile.speedY = randomBetween(-17, -8);
        tile.spin += randomBetween(-0.17, 0.17);
      }
      sound.hop();
      wake();
    },
    destroy() {
      isVisible = false;
      cancelAnimationFrame(frame);
      controller.abort();
      resizeObserver.disconnect();
      stopObserving();
      for (const element of elements) element.style.transform = "";
    },
  };
}
