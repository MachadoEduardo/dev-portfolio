"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createHalftone } from "./halftone";
import { createPowerMove } from "./powerMove";

export default function HeroStage({ children }: { children: React.ReactNode }) {
  const heroRef = useRef<HTMLElement>(null);
  const halftoneRef = useRef<HTMLCanvasElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const impactRef = useRef<HTMLCanvasElement>(null);
  const boomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current!;
    const halftone = createHalftone(
      halftoneRef.current!,
      hero,
      characterRef.current!,
    );
    const destroyPowerMove = createPowerMove(
      {
        hero,
        button: buttonRef.current!,
        impact: impactRef.current!,
        boom: boomRef.current!,
      },
      halftone,
    );

    return () => {
      destroyPowerMove();
      halftone.destroy();
    };
  }, []);

  return (
    <>
      <section
        ref={heroRef}
        id="inicio"
        className="hero"
        aria-labelledby="nome"
      >
        <canvas ref={halftoneRef} className="halftone" aria-hidden="true" />

        <div className="intro">{children}</div>

        <div ref={characterRef} className="character">
          <Image
            src="/images/character.webp"
            alt=""
            width={1160}
            height={1510}
            sizes="(max-width: 60rem) 84vw, 560px"
            loading="eager"
            fetchPriority="high"
            draggable={false}
          />
          <span className="orb" aria-hidden="true" />
          <button
            ref={buttonRef}
            type="button"
            className="power-move"
            aria-label="Segure e solte para lançar o golpe e trocar o tema"
          >
            <span className="prompt" aria-hidden="true">
              Segure!
            </span>
          </button>
        </div>
      </section>

      <canvas ref={impactRef} className="impact" aria-hidden="true" />
      <div ref={boomRef} className="boom" aria-hidden="true">
        ドン
      </div>
    </>
  );
}
