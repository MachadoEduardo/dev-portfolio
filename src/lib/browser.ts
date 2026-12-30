export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const readCssVariable = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Observa a entrada e a saída da tela. Devolve a função que para de observar. */
export function observeVisibility(
  target: Element,
  onChange: (isVisible: boolean) => void,
  options?: IntersectionObserverInit,
) {
  const observer = new IntersectionObserver(
    (entries) => onChange(entries[entries.length - 1].isIntersecting),
    // Encostar na borda não conta como visível.
    { rootMargin: "-2px", ...options },
  );
  observer.observe(target);
  return () => observer.disconnect();
}

/** Ajusta o canvas ao tamanho na página e à densidade da tela. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  const { width, height } = canvas.getBoundingClientRect();
  const density = Math.min(window.devicePixelRatio, 2);
  canvas.width = width * density;
  canvas.height = height * density;
  context.setTransform(density, 0, 0, density, 0, 0);
  return { width, height };
}
