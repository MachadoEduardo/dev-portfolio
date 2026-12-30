"use client";

import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { menu } from "./utils/menu";
import { useActiveSection } from "./hooks/useActiveSection";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export default function Sidebar({ open, onClose }: SidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeSection = useActiveSection(menu, {
    rootMargin: "0px 0px -45% 0px",
    threshold: 0.1,
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    // Mesmo corte do `md:` do Tailwind: no desktop o menu não existe.
    const desktop = window.matchMedia("(min-width: 48rem)");

    dialog.showModal();
    // Força o cálculo de estilo para a gaveta deslizar a partir da posição fechada.
    dialog.getBoundingClientRect();
    dialog.classList.add("is-open");
    root.style.overflow = "hidden";
    desktop.addEventListener("change", onClose);

    return () => {
      desktop.removeEventListener("change", onClose);
      root.style.overflow = previousOverflow;
      dialog.classList.remove("is-open");
      dialog.close(); // devolve o foco ao botão que abriu
    };
  }, [open, onClose]);

  // O <dialog> modal deixa o Tab sair para a barra do navegador.
  const keepFocusInside = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;

    const focusable =
      event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="menu-lateral"
      aria-label="Menu"
      className="dev-sidebar max-h-none transition-[transform,display,overlay]! transition-discrete backdrop:bg-black/40 backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-300 [&.is-open]:backdrop:opacity-100"
      onClose={onClose}
      onKeyDown={keepFocusInside}
      // O conteúdo cobre o dialog inteiro: clique no próprio dialog é no overlay.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="h-full">
        <button type="button" onClick={onClose} aria-label="Fechar menu">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="size-7"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <nav aria-label="Menu móvel">
          <ul>
            {menu.map((item) => {
              const isActive = activeSection === item.href;

              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={isActive ? "location" : undefined}
                    className={`block px-0 py-2 transition-all duration-200 ${
                      isActive
                        ? "text-dev-black/95 font-semibold"
                        : "text-dev-gray hover:text-gray-800"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </dialog>
  );
}
