/** Lo que ocupa el encabezado fijo en pantallas chicas. */
const ENCABEZADO = 72;

/**
 * Tras un toque, sube la pieza para que lo que se tocó y su respuesta se vean
 * juntos. Si la pieza no cabe entera, enseña lo más que pueda de la respuesta
 * sin esconder bajo el encabezado lo que quedó marcado. En computadora baja
 * solo lo necesario.
 */
export const acomoda = (caja: HTMLElement | null, marcado = '[aria-pressed="true"]') =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const ventana = caja?.querySelector("[data-ventana]");
      if (!caja || !ventana) return;
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (matchMedia("(min-width: 80rem)").matches) return ventana.scrollIntoView({ block: "nearest", behavior });
      const { bottom } = ventana.getBoundingClientRect();
      const { top } = caja.getBoundingClientRect();
      if (bottom <= innerHeight && top >= ENCABEZADO - 1) return;
      if (bottom - top <= innerHeight - ENCABEZADO) return caja.scrollIntoView({ block: "start", behavior });
      const boton = caja.querySelector(marcado)?.getBoundingClientRect().top ?? Infinity;
      scrollBy({ top: Math.min(bottom - innerHeight, boton - ENCABEZADO), behavior });
    }),
  );
