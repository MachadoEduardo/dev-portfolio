"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/src/lib/browser";
import { createTilePhysics } from "./tilePhysics";

const tools = [
  { name: "React", icon: "react" },
  { name: "Next.js", icon: "nextjs", needsWhite: true },
  { name: "TypeScript", icon: "typescript" },
  { name: "Node.js", icon: "nodejs" },
  { name: "Python", icon: "python" },
  { name: "FastAPI", icon: "fastapi" },
  { name: "Laravel", icon: "laravel" },
  { name: "PHP", icon: "php" },
  { name: "Vue", icon: "vuejs" },
  { name: "Nuxt", icon: "nuxtjs" },
  { name: "PostgreSQL", icon: "postgresql" },
  { name: "Redis", icon: "redis" },
  { name: "Docker", icon: "docker" },
  { name: "Tailwind", icon: "tailwindcss" },
  { name: "Git", icon: "git" },
];

export default function Tools() {
  const listRef = useRef<HTMLUListElement>(null);
  const physicsRef = useRef<ReturnType<typeof createTilePhysics>>(null);

  // Sem JavaScript ou com movimento reduzido, continua uma lista comum.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const list = listRef.current!;
    list.classList.add("is-loose");
    const physics = createTilePhysics(list);
    physicsRef.current = physics;
    return () => {
      physics.destroy();
      list.classList.remove("is-loose");
    };
  }, []);

  return (
    <section
      className="section"
      id="ferramentas"
      aria-labelledby="titulo-ferramentas"
      data-hint="Pegue um ícone e jogue."
    >
      <div className="tools-head">
        <h2 id="titulo-ferramentas">Ferramentas que uso</h2>
        <button
          type="button"
          className="btn js-only motion-reduce:hidden!"
          onClick={() => physicsRef.current?.shake()}
        >
          Sacudir
        </button>
      </div>
      <ul ref={listRef} className="tools">
        {tools.map(({ name, icon, needsWhite }) => (
          <li key={icon}>
            <Image
              src={`/icons/tools/${icon}.svg`}
              alt=""
              width={36}
              height={36}
              draggable={false}
              className={needsWhite ? "on-white" : undefined}
            />
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
