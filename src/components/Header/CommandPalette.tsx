"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/src/components/Icon";
import { copyEmail } from "@/src/lib/copyEmail";
import { site } from "@/src/lib/site";
import { sound, toggleSound } from "@/src/lib/sound";
import { getTheme, toggleTheme } from "@/src/lib/theme";

type Command = { name: string } & ({ section: string } | { run: () => void });

const openInNewTab = (url: string) => () =>
  void window.open(url, "_blank", "noopener,noreferrer");

const commands: Command[] = [
  { name: "Projetos", section: "projetos" },
  { name: "Como o Rumo dá a nota", section: "rumo" },
  { name: "Experiência", section: "experiencia" },
  { name: "Contribuições no GitHub", section: "github" },
  { name: "Ferramentas", section: "ferramentas" },
  { name: "Contato", section: "contato" },
  { name: "Baixar CV", run: openInNewTab(site.cv) },
  { name: "Copiar e-mail", run: () => void copyEmail() },
  { name: "Abrir GitHub", run: openInNewTab(site.github) },
  { name: "Abrir LinkedIn", run: openInNewTab(site.linkedin) },
  {
    name: "Trocar tema",
    run() {
      sound.theme(getTheme() === "light");
      toggleTheme(innerWidth / 2, innerHeight / 2);
    },
  },
  { name: "Ligar ou desligar som", run: toggleSound },
];

const simplify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const isControl = (key: string) => key === "Control" || key === "Meta";

export default function CommandPalette() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [pressedKeys, setPressedKeys] = useState({ control: false, k: false });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const search = simplify(query.trim());
  const results = commands.filter(({ name }) =>
    simplify(name).includes(search),
  );

  function toggle() {
    const dialog = dialogRef.current!;
    if (dialog.open) {
      dialog.close();
      return;
    }
    setQuery("");
    setSelected(0);
    dialog.showModal();
    // No toque, focar o campo abriria o teclado por cima da lista.
    const isTouch = matchMedia("(pointer: coarse)").matches;
    (isTouch ? dialog : inputRef.current!).focus();
    sound.hop();
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    // As teclas desenhadas no topo afundam junto com as do teclado.
    const trackKey = (event: KeyboardEvent, isDown: boolean) => {
      if (isControl(event.key)) {
        setPressedKeys((keys) => ({ ...keys, control: isDown }));
      } else if (event.key.toLowerCase() === "k") {
        setPressedKeys((keys) => ({ ...keys, k: isDown }));
      }
    };

    addEventListener(
      "keydown",
      (event) => {
        trackKey(event, true);
        const isShortcut = event.ctrlKey || event.metaKey;
        if (isShortcut && event.key.toLowerCase() === "k") {
          event.preventDefault();
          if (!event.repeat) toggle();
        }
      },
      { signal },
    );
    addEventListener("keyup", (event) => trackKey(event, false), { signal });
    addEventListener(
      "blur",
      () => setPressedKeys({ control: false, k: false }),
      { signal },
    );
    return () => controller.abort();
  }, []);

  function run(command: Command | undefined) {
    if (!command) return;
    dialogRef.current!.close();
    sound.click();
    if ("run" in command) {
      command.run();
      return;
    }
    const section = document.getElementById(command.section);
    // Fora da página inicial, a seção não existe.
    if (section) section.scrollIntoView();
    else router.push(`/#${command.section}`);
  }

  function select(index: number) {
    if (index === selected) return;
    setSelected(index);
    sound.hover(index);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const count = results.length;
    if (event.key === "Enter") {
      event.preventDefault();
      run(results[selected]);
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || !count) return;
    event.preventDefault();
    const next = (selected + step + count) % count;
    select(next);
    listRef.current!.children[next].scrollIntoView({ block: "nearest" });
  }

  return (
    <>
      <button
        type="button"
        className="shortcut-keys"
        aria-label="Menu e atalhos (Ctrl K)"
        aria-haspopup="dialog"
        onClick={toggle}
      >
        <kbd className={pressedKeys.control ? "is-down" : undefined}>Ctrl</kbd>
        <kbd className={pressedKeys.k ? "is-down" : undefined}>K</kbd>
        <Icon name="menu" />
      </button>

      <dialog
        ref={dialogRef}
        className="palette"
        aria-label="Menu e atalhos"
        tabIndex={-1}
        onClick={(event) => {
          // O conteúdo cobre o dialog: clique nele mesmo é no fundo.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="comandos"
          aria-activedescendant={
            results.length ? `comando-${selected}` : undefined
          }
          aria-label="Buscar atalho"
          placeholder="Para onde vamos?"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={handleKeyDown}
        />
        <ul ref={listRef} id="comandos" role="listbox" aria-label="Atalhos">
          {results.map((command, index) => (
            <li
              key={command.name}
              id={`comando-${index}`}
              role="option"
              aria-selected={index === selected}
              onPointerMove={() => select(index)}
              onClick={() => run(command)}
            >
              {command.name}
            </li>
          ))}
        </ul>
        {!results.length && (
          <p className="palette-empty" role="status">
            Nada com esse nome.
          </p>
        )}
      </dialog>
    </>
  );
}
