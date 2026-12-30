"use client";

import { prefersReducedMotion } from "@/src/lib/browser";
import { sound } from "@/src/lib/sound";

/** Nome em que cada letra pula e toca uma nota quando o cursor passa. */
export default function PlayfulName({ name }: { name: string }) {
  const words = name.split(" ");

  function hop(event: React.PointerEvent) {
    const letter = (event.target as Element).closest<HTMLElement>("i");
    if (!letter || letter.classList.contains("is-hopping")) return;
    if (prefersReducedMotion()) return;
    letter.classList.add("is-hopping");
    sound.key(Number(letter.dataset.index));
    setTimeout(() => letter.classList.remove("is-hopping"), 130);
  }

  return (
    <span className="name" onPointerOver={hop}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => {
          const lettersBefore = words.slice(0, wordIndex).join("").length;
          return (
            <span key={word}>
              {wordIndex > 0 && " "}
              <b>
                {[...word].map((letter, i) => {
                  const index = lettersBefore + i;
                  return (
                    <i
                      key={index}
                      data-index={index}
                      style={
                        {
                          "--r": index % 2 ? "6deg" : "-6deg",
                        } as React.CSSProperties
                      }
                    >
                      {letter}
                    </i>
                  );
                })}
              </b>
            </span>
          );
        })}
      </span>
    </span>
  );
}
