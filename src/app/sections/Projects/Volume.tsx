import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "./data";

type VolumeProps = {
  project: Project;
  number: number;
  /** 0 é o volume da frente; -1 e 1 ficam ao fundo, de cada lado. */
  position: number;
  isOpen: boolean;
  onOpen: (volume: HTMLElement) => void;
  onClose: (volume: HTMLElement) => void;
};

/** Volume de mangá em 3D: a capa abre e mostra a página do projeto. */
export default function Volume({
  project,
  number,
  position,
  isOpen,
  onOpen,
  onClose,
}: VolumeProps) {
  const { name, cover, screenshot, logos, story, highlight, techs } = project;

  return (
    <article
      className={isOpen ? "volume is-open" : "volume"}
      data-pos={position}
      style={
        { "--cover": cover.color, "--cover-ink": cover.ink } as CSSProperties
      }
    >
      <span className="book-shadow" />
      <span className="back-cover" />
      <span className="spine" aria-hidden="true">
        <span>{name}</span>
        <span>{number}</span>
      </span>
      <span className="pages" />
      <span className="pages pages-top" />

      <div className="spread" inert={!isOpen}>
        {screenshot ? (
          <Image
            src={screenshot.src}
            alt={screenshot.alt}
            width={640}
            height={360}
            sizes="300px"
          />
        ) : (
          <div className="tech-logos">
            {logos?.map((logo) => (
              <Image
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                width={54}
                height={54}
              />
            ))}
          </div>
        )}
        <p className="speech">{story}</p>
        <p className="inverted-panel">
          <strong>{highlight.value}</strong>
          {highlight.detail}
        </p>
        <p>{techs}</p>
      </div>

      <div className="cover">
        <button
          type="button"
          className="cover-front"
          aria-label={`Abrir o volume ${name}`}
          inert={isOpen}
          onClick={(event) => onOpen(event.currentTarget.closest("article")!)}
        >
          <span
            className={name.length > 5 ? "cover-title is-long" : "cover-title"}
          >
            {name}
          </span>
          <span className={screenshot ? "cover-art" : "cover-art tech-logos"}>
            {screenshot ? (
              <Image
                src={screenshot.src}
                alt=""
                width={640}
                height={360}
                sizes="340px"
              />
            ) : (
              logos?.map((logo) => (
                <Image
                  key={logo.src}
                  src={logo.src}
                  alt=""
                  width={74}
                  height={74}
                />
              ))
            )}
          </span>
          <span className="cover-author">Eduardo Machado</span>
          <span className="cover-number">{number}</span>
        </button>
        <button
          type="button"
          className="cover-inside"
          aria-label={`Fechar o volume ${name}`}
          inert={!isOpen}
          onClick={(event) => onClose(event.currentTarget.closest("article")!)}
        >
          <b>{number}</b>
          <span>{cover.tagline}</span>
        </button>
      </div>
    </article>
  );
}
