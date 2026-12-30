"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Icon from "@/src/components/Icon";
import {
  clamp,
  observeVisibility,
  prefersReducedMotion,
} from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";
import { getScore, getStatus, requirements, type Status } from "./score";

const LINE_TIME = 420;
const COUNT_TIME = 450;

const statusLabels: Record<Status, string> = {
  met: "Atende",
  partial: "Parcial",
  missing: "Falta",
};

const all = requirements.map(() => true);

export default function RumoDemo() {
  // Começa pronta, para funcionar sem JavaScript; a leitura recomeça ao rolar até aqui.
  const [hasClaims, setHasClaims] = useState(all);
  const [readCount, setReadCount] = useState(requirements.length);
  const [isReading, setIsReading] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLDivElement>(null);
  const jobRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const score = getScore(hasClaims.map((has, i) => has && i < readCount));

  const stopReading = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setIsReading(false);
  }, []);

  const read = useCallback(() => {
    stopReading();
    setHasClaims(all);
    if (prefersReducedMotion()) {
      setReadCount(requirements.length);
      return;
    }
    setReadCount(0);
    const wait = (callback: () => void, delay: number) =>
      timers.current.push(window.setTimeout(callback, delay));

    wait(() => setIsReading(true), 300);
    requirements.forEach((_, i) =>
      wait(
        () => {
          setReadCount(i + 1);
          sound.highlight(i);
          sound.stamp();
        },
        350 + LINE_TIME * (i + 1),
      ),
    );
    wait(
      () => {
        setIsReading(false);
        sound.success();
      },
      650 + LINE_TIME * requirements.length,
    );
  }, [stopReading]);

  useEffect(() => {
    const demo = demoRef.current!;
    let hasStarted = false;
    const stopObserving = observeVisibility(
      demo,
      (isVisible) => {
        if (hasStarted || prefersReducedMotion()) return;
        if (isVisible) {
          hasStarted = true;
          read();
        } else {
          setReadCount(0);
        }
      },
      { threshold: 0.45 },
    );
    return () => {
      stopObserving();
      timers.current.forEach(clearTimeout);
    };
  }, [read]);

  // Fios que ligam cada trecho ao requisito.
  useEffect(() => {
    const demo = demoRef.current!;
    const observer = new ResizeObserver(() => {
      const box = demo.getBoundingClientRect();
      const claims = resumeRef.current!.querySelectorAll(".claim");
      const rows = jobRef.current!.querySelectorAll(".requirement");
      demo.querySelectorAll(".wires path").forEach((path, i) => {
        const from = claims[i].getBoundingClientRect();
        const to = rows[i].getBoundingClientRect();
        const x1 = from.right - box.left;
        const y1 = from.top + from.height / 2 - box.top;
        const x2 = to.left - box.left;
        const y2 = to.top + to.height / 2 - box.top;
        const middle = (x1 + x2) / 2;
        // As curvas se abrem para não passar por baixo da nota.
        const bend = (i - (requirements.length - 1) / 2) * 26;
        path.setAttribute(
          "d",
          `M${x1} ${y1}C${middle} ${y1 + bend} ${middle} ${y2 + bend} ${x2} ${y2}`,
        );
      });
    });
    observer.observe(demo);
    return () => observer.disconnect();
  }, []);

  // Linha que varre o currículo durante a leitura.
  useEffect(() => {
    const scanner = scannerRef.current!;
    const resume = resumeRef.current!;
    if (!isReading) return;
    const claims = resume.querySelectorAll(".claim");
    const top = resume.getBoundingClientRect().top;
    const start = claims[0].getBoundingClientRect().top - top;
    const end = claims[claims.length - 1].getBoundingClientRect().bottom - top;
    const animation = scanner.animate(
      [
        { opacity: 1, translate: `0 ${start}px` },
        { opacity: 1, translate: `0 ${end}px` },
      ],
      { duration: LINE_TIME * requirements.length, fill: "forwards" },
    );
    return () => animation.cancel();
  }, [isReading]);

  function toggleClaim(index: number) {
    stopReading();
    setReadCount(requirements.length);
    if (hasClaims[index]) sound.remove();
    else sound.highlight(index);
    sound.stamp();
    setHasClaims((current) =>
      current.map((has, i) => (i === index ? !has : has)),
    );
  }

  return (
    <section
      className="section"
      id="rumo"
      aria-labelledby="titulo-rumo"
      data-hint="Tire uma linha do currículo e veja a nota."
    >
      <div className="section-head">
        <div>
          <h2 id="titulo-rumo">Como o Rumo dá a nota</h2>
          <p>
            Clique nas linhas do currículo para tirar ou devolver. É uma
            simulação com dados inventados, mas a regra da nota é a mesma do
            projeto.
          </p>
        </div>
        <button type="button" className="btn js-only" onClick={read}>
          Conferir de novo
        </button>
      </div>

      <div ref={demoRef} className="score-demo">
        <svg className="wires" aria-hidden="true">
          {requirements.map(({ name }, i) => (
            <path
              key={name}
              pathLength="1"
              className={
                hasClaims[i] && i < readCount ? "is-linked" : undefined
              }
            />
          ))}
        </svg>

        <div ref={resumeRef} className="sheet">
          <h3>Currículo</h3>
          <div ref={scannerRef} className="scanner" />
          <ul>
            {requirements.map(({ claim }, i) => (
              <li key={claim}>
                <button
                  type="button"
                  className={i < readCount ? "claim is-read" : "claim"}
                  aria-pressed={hasClaims[i]}
                  onClick={() => toggleClaim(i)}
                >
                  <Icon name="check" className="icon-check" />
                  <Icon name="plus" className="icon-plus" />
                  <span>{claim}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <Score value={score} isSettled={!isReading} />

        <div ref={jobRef} className="sheet">
          <h3>Vaga</h3>
          <ul>
            {requirements.map((requirement, i) => {
              const status = getStatus(requirement, hasClaims[i]);
              return (
                <li key={requirement.name} className="requirement">
                  <span>
                    {requirement.name}
                    <small>
                      {requirement.isMandatory ? "Obrigatório" : "Diferencial"}
                    </small>
                  </span>
                  {i < readCount && (
                    <b key={status} className="stamp" data-status={status}>
                      {statusLabels[status]}
                    </b>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Nota que conta até o valor novo. Leitores de tela ouvem só o valor final. */
function Score({ value, isSettled }: { value: number; isSettled: boolean }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const from = shownRef.current;
    const duration = prefersReducedMotion() ? 0 : COUNT_TIME;
    const start = performance.now();
    let frame = 0;
    const count = (now: number) => {
      const progress = duration ? clamp((now - start) / duration, 0, 1) : 1;
      shownRef.current = from + (value - from) * (1 - (1 - progress) ** 3);
      setShown(shownRef.current);
      if (progress < 1) frame = requestAnimationFrame(count);
    };
    frame = requestAnimationFrame(count);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <div className="score" style={{ "--n": shown } as CSSProperties}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" pathLength="100" />
        <circle cx="50" cy="50" r="44" pathLength="100" />
      </svg>
      <p aria-hidden="true">
        <strong>{Math.round(shown)}</strong>
        de 100
      </p>
      <p className="sr-only" role="status">
        {isSettled ? `Nota ${value} de 100` : ""}
      </p>
    </div>
  );
}
