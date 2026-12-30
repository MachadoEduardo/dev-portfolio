import { clamp, fitCanvas, prefersReducedMotion } from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";
import { getTheme, toggleTheme } from "@/src/lib/theme";
import type { Halftone } from "./halftone";

const CHARGE_TIME = 1100;
const MINIMUM_CHARGE = 0.3;
const IMPACT_TIME = 620;
const LINE_COUNT = 90;

type PowerMoveElements = {
  hero: HTMLElement;
  button: HTMLButtonElement;
  impact: HTMLCanvasElement;
  boom: HTMLElement;
};

/** Golpe do personagem: segurar carrega, soltar explode e troca o tema. */
export function createPowerMove(
  { hero, button, impact, boom }: PowerMoveElements,
  halftone: Halftone,
) {
  const context = impact.getContext("2d")!;
  const controller = new AbortController();
  const { signal } = controller;
  let startedAt = 0;
  let chargeFrame = 0;
  let impactFrame = 0;
  let themeTimer = 0;

  const getCharge = () =>
    clamp((performance.now() - startedAt) / CHARGE_TIME, 0, 1);

  function setCharge(charge: number) {
    halftone.setCharge(charge);
    hero.style.setProperty("--charge", String(charge));
  }

  function toggleThemeFromHand() {
    const { x, y } = getHandOnScreen();
    sound.theme(getTheme() === "light");
    toggleTheme(x, y);
  }

  function getHandOnScreen() {
    const box = hero.getBoundingClientRect();
    const origin = halftone.getOrigin();
    return { x: box.left + origin.x, y: box.top + origin.y };
  }

  function charge() {
    const level = getCharge();
    setCharge(1 - (1 - level) ** 2);
    sound.setChargeLevel(level);
    chargeFrame = requestAnimationFrame(charge);
  }

  function start() {
    if (startedAt) return;
    if (prefersReducedMotion()) {
      toggleThemeFromHand();
      return;
    }
    startedAt = performance.now();
    hero.classList.add("is-charging");
    sound.startCharge();
    chargeFrame = requestAnimationFrame(charge);
  }

  function stop(wasReleased: boolean) {
    if (!startedAt) return;
    const level = getCharge();
    startedAt = 0;
    cancelAnimationFrame(chargeFrame);
    hero.classList.remove("is-charging");
    setCharge(0);

    if (wasReleased && level >= MINIMUM_CHARGE) {
      explode(level);
      return;
    }
    sound.stopCharge();
    if (!wasReleased) return;
    sound.hop();
    halftone.addWave({
      ...halftone.getOrigin(),
      strength: 0.6 + level,
      speed: 11,
      width: 40,
      height: 3,
      decay: 0.97,
    });
  }

  function explode(level: number) {
    const hand = getHandOnScreen();

    sound.explode();
    navigator.vibrate?.(60);
    halftone.addWave({
      ...halftone.getOrigin(),
      strength: 1.4 * level,
      speed: 22,
      width: 120,
      height: 7,
      decay: 0.975,
    });
    drawImpact(hand);

    document.querySelector("main")?.animate(
      ["0 0", "-12px 7px", "10px -8px", "-6px 4px", "0 0"].map((translate) => ({
        translate,
      })),
      { duration: 330 },
    );

    boom.classList.remove("is-playing");
    void boom.offsetWidth; // reinicia a animação
    boom.classList.add("is-playing");

    clearTimeout(themeTimer);
    themeTimer = window.setTimeout(() => toggleTheme(hand.x, hand.y, 800), 110);
  }

  /** Linhas de ação saindo da mão. Um único quadro de impacto, sem piscar. */
  function drawImpact(hand: { x: number; y: number }) {
    cancelAnimationFrame(impactFrame);
    impact.style.display = "block";
    const { width, height } = fitCanvas(impact, context);
    const reach = Math.hypot(width, height);
    const start = performance.now();
    const lines = Array.from({ length: LINE_COUNT }, (_, i) => ({
      angle: ((i + Math.random()) / LINE_COUNT) * Math.PI * 2,
      spread: 0.004 + Math.random() * 0.022,
      radius: 110 + Math.random() * 190,
    }));
    const pointAt = (angle: number, radius: number) =>
      [
        hand.x + Math.cos(angle) * radius,
        hand.y + Math.sin(angle) * radius,
      ] as const;

    const draw = (now: number) => {
      const progress = Math.max(0, (now - start) / IMPACT_TIME);
      context.clearRect(0, 0, width, height);
      if (progress >= 1) {
        impact.style.display = "none";
        return;
      }
      context.globalAlpha = 1 - Math.max(0, progress - 0.35) / 0.65;
      context.fillStyle = getTheme() === "dark" ? "#fff" : "#0f0f0f";
      context.beginPath();
      for (const line of lines) {
        const inner = line.radius + progress * reach * 0.7;
        context.moveTo(...pointAt(line.angle, inner));
        context.lineTo(...pointAt(line.angle - line.spread, reach * 1.2));
        context.lineTo(...pointAt(line.angle + line.spread, reach * 1.2));
      }
      context.fill();
      impactFrame = requestAnimationFrame(draw);
    };
    draw(start);
  }

  const isTrigger = (event: KeyboardEvent) =>
    event.key === " " || event.key === "Enter";

  button.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      start();
    },
    { signal },
  );
  button.addEventListener("pointerup", () => stop(true), { signal });
  button.addEventListener("pointercancel", () => stop(false), { signal });
  button.addEventListener("blur", () => stop(false), { signal });
  button.addEventListener("contextmenu", (event) => event.preventDefault(), {
    signal,
  });
  button.addEventListener(
    "keydown",
    (event) => {
      if (!isTrigger(event)) return;
      event.preventDefault();
      if (!event.repeat) start();
    },
    { signal },
  );
  button.addEventListener(
    "keyup",
    (event) => {
      if (isTrigger(event)) stop(true);
    },
    { signal },
  );
  // Leitores de tela disparam só o clique, sem segurar.
  button.addEventListener(
    "click",
    (event) => {
      if (event.detail === 0) toggleThemeFromHand();
    },
    { signal },
  );

  return () => {
    stop(false);
    controller.abort();
    clearTimeout(themeTimer);
    cancelAnimationFrame(impactFrame);
  };
}
