"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  clamp,
  observeVisibility,
  prefersReducedMotion,
} from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";

const RADIUS = 26;
const HINT_TIME = 3600;
const DEFAULT_HINT = "Role para ver mais.";
const FAREWELL = "Obrigado pela visita!";

/**
 * O rosto do logo rola com a página, pula e dá uma dica por seção.
 * A dica vem do atributo `data-hint` de cada seção.
 */
export default function Companion() {
  const [hint, setHint] = useState("");
  const [isTalking, setIsTalking] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef({ speakAgain: () => {} });

  useEffect(() => {
    // Com movimento reduzido, o rosto não aparece (motion.css).
    if (prefersReducedMotion()) return;
    const root = rootRef.current!;
    const face = root.querySelector("img")!;
    const controller = new AbortController();
    const cleanups: (() => void)[] = [];
    let currentX = 0;
    let height = 0;
    let speed = 0;
    let scrollRange = 1;
    let frame = 0;
    let hintTimer = 0;
    let currentSection: HTMLElement | null = null;

    // O laço para sozinho quando nada mais se move.
    function wake() {
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function animate() {
      const progress = clamp(scrollY / scrollRange, 0, 1);
      const start = innerWidth * 0.04;
      const targetX = progress * (innerWidth / 2 - RADIUS - start);
      currentX += (targetX - currentX) * 0.14;
      if (Math.abs(targetX - currentX) < 0.1) currentX = targetX;

      speed -= 0.7;
      height = Math.max(0, height + speed);
      if (!height) speed = 0;

      const isAtEnd = progress > 0.99;
      const angle = currentX / RADIUS;
      const fullTurn = Math.PI * 2;
      // No fim da página, para de pé.
      const shownAngle = isAtEnd
        ? Math.round(angle / fullTurn) * fullTurn
        : angle;
      root.style.transform = `translate(${start + currentX}px, ${-height}px)`;
      face.style.transition = isAtEnd ? "transform .5s" : "";
      face.style.transform = `rotate(${shownAngle}rad)`;
      root.classList.toggle("is-visible", scrollY > innerHeight * 0.35);

      const isMoving = currentX !== targetX || height > 0;
      frame = isMoving ? requestAnimationFrame(animate) : 0;
    }

    function hop() {
      if (height > 2) return;
      speed = 11;
      wake();
    }

    function speak(text: string) {
      hop();
      setHint(text);
      setIsTalking(true);
      clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => setIsTalking(false), HINT_TIME);
    }

    actionsRef.current.speakAgain = () => {
      sound.hop();
      speak(currentSection?.dataset.hint ?? DEFAULT_HINT);
    };

    const alreadySaid = new Set<string>();
    const speakOnce = (text: string) => {
      if (alreadySaid.has(text)) return;
      alreadySaid.add(text);
      speak(text);
    };

    document.querySelectorAll<HTMLElement>("[data-hint]").forEach((section) => {
      cleanups.push(
        observeVisibility(
          section,
          (isVisible) => {
            if (isVisible) {
              currentSection = section;
              speakOnce(section.dataset.hint!);
            } else if (currentSection === section) {
              currentSection = null;
              setIsTalking(false);
            }
          },
          { rootMargin: "-45% 0px" },
        ),
      );
    });
    const contact = document.getElementById("contato");
    if (contact) {
      cleanups.push(
        observeVisibility(
          contact,
          (isVisible) => isVisible && speakOnce(FAREWELL),
          { threshold: 0.6 },
        ),
      );
    }

    const resizeObserver = new ResizeObserver(() => {
      const { scrollHeight } = document.documentElement;
      scrollRange = Math.max(1, scrollHeight - innerHeight);
      wake();
    });
    resizeObserver.observe(document.body);
    addEventListener("scroll", wake, {
      passive: true,
      signal: controller.signal,
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hintTimer);
      controller.abort();
      resizeObserver.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <div ref={rootRef} className="companion">
      <span
        className={isTalking ? "balloon is-talking" : "balloon"}
        role="status"
      >
        {hint}
      </span>
      <button
        type="button"
        aria-label="Pedir uma dica"
        onClick={() => actionsRef.current.speakAgain()}
      >
        <Image src="/icon.svg" alt="" width={38} height={32} />
      </button>
    </div>
  );
}
