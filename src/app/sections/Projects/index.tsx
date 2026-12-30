"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Icon from "@/src/components/Icon";
import { prefersReducedMotion } from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";
import { projects } from "./data";
import Volume from "./Volume";

const SWIPE_DISTANCE = 45;

function focusCover(volume: HTMLElement, side: "front" | "inside") {
  volume
    .querySelector<HTMLElement>(`.cover-${side}`)
    ?.focus({ preventScroll: true });
}

function getPosition(index: number, activeIndex: number) {
  const distance = (index - activeIndex + projects.length) % projects.length;
  return distance === projects.length - 1 ? -1 : distance;
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const touchStartX = useRef(0);

  function show(index: number) {
    if (index === activeIndex) return;
    sound.hover(index * 2);
    setActiveIndex(index);
    setIsOpen(false);
  }

  // flushSync: o outro lado da capa só recebe foco depois de deixar de ser inert.
  function open(volume: HTMLElement, index: number) {
    if (index !== activeIndex) {
      show(index);
      return;
    }
    sound.page();
    flushSync(() => setIsOpen(true));
    focusCover(volume, "inside");
  }

  function close(volume: HTMLElement) {
    sound.page();
    flushSync(() => setIsOpen(false));
    focusCover(volume, "front");
  }

  function tilt(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const stage = event.currentTarget;
    const box = stage.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = ((event.clientY - box.top) / box.height) * 2 - 1;
    stage.classList.add("is-tracking");
    stage.style.setProperty("--gy", x.toFixed(3));
    stage.style.setProperty("--gx", y.toFixed(3));
  }

  function resetTilt(event: React.PointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget;
    stage.classList.remove("is-tracking");
    stage.style.setProperty("--gy", "0");
    stage.style.setProperty("--gx", "0");
  }

  function swipe(event: React.TouchEvent) {
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(distance) < SWIPE_DISTANCE) return;
    const step = distance < 0 ? 1 : projects.length - 1;
    show((activeIndex + step) % projects.length);
  }

  return (
    <section
      className="section"
      id="projetos"
      aria-labelledby="titulo-projetos"
      data-hint="Clique no volume para abrir."
    >
      <h2 id="titulo-projetos">Projetos</h2>

      <div className="showcase">
        <ul>
          {projects.map((project, index) => (
            <li
              key={project.name}
              className="project"
              data-active={index === activeIndex || undefined}
              onPointerEnter={() => show(index)}
              onFocus={() => show(index)}
            >
              <h3>
                <a
                  href={project.demo ?? project.code}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.name} <Icon name="arrow" />
                </a>
              </h3>
              <p>{project.summary}</p>
              <div className="actions">
                {project.demo && (
                  <a
                    className="btn btn-primary"
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Testar o {project.name}
                  </a>
                )}
                <a
                  className="btn"
                  href={project.code}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Código do ${project.name}`}
                >
                  <Icon name="github" /> Código
                </a>
              </div>
            </li>
          ))}
        </ul>

        <div
          className="book-stage"
          onPointerMove={tilt}
          onPointerLeave={resetTilt}
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0].clientX;
          }}
          onTouchEnd={swipe}
          onKeyDown={(event) => {
            const volume =
              event.currentTarget.querySelector<HTMLElement>(".is-open");
            if (event.key === "Escape" && volume) close(volume);
          }}
        >
          {projects.map((project, index) => (
            <Volume
              key={project.name}
              project={project}
              number={index + 1}
              position={getPosition(index, activeIndex)}
              isOpen={isOpen && index === activeIndex}
              onOpen={(volume) => open(volume, index)}
              onClose={close}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
