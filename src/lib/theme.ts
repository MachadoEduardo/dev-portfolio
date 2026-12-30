import { prefersReducedMotion } from "./browser";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();

/** Roda no <head>, antes da primeira pintura, para o tema não piscar. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function subscribeToTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function applyOppositeTheme() {
  const theme: Theme = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Sem armazenamento, a escolha vale só para esta visita.
  }
  listeners.forEach((listener) => listener());
}

/** Troca o tema com um círculo que cresce a partir do ponto (x, y) da tela. */
export function toggleTheme(x: number, y: number, duration = 650) {
  if (!document.startViewTransition || prefersReducedMotion()) {
    applyOppositeTheme();
    return;
  }

  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );

  document
    .startViewTransition(applyOppositeTheme)
    .ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration,
          easing: "cubic-bezier(.22, 1, .36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      // Transição interrompida por outra: o tema já foi trocado.
    });
}
