/** Lo que ocupa el encabezado fijo en pantallas chicas. */
const ENCABEZADO = 72;

/**
 * Tras un toque, sube la pieza para que los botones, la frase y la ventana se
 * vean juntos. Si no caben, manda la ventana. En computadora baja solo lo
 * necesario para que la gráfica no quede cortada.
 */
export const acomoda = (caja: HTMLElement | null) =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const ventana = caja?.querySelector("[data-ventana]");
      if (!caja || !ventana) return;
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (matchMedia("(min-width: 80rem)").matches) return ventana.scrollIntoView({ block: "nearest", behavior });
      const { bottom } = ventana.getBoundingClientRect();
      const { top } = caja.getBoundingClientRect();
      if (bottom <= innerHeight && top >= ENCABEZADO - 1) return;
      const cabe = bottom - top <= innerHeight - ENCABEZADO;
      (cabe ? caja : ventana).scrollIntoView({ block: cabe ? "start" : "end", behavior });
    }),
  );
