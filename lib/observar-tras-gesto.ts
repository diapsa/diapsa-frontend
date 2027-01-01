/**
 * Cuándo puede una escena 3D empezar a vigilar si ya está cerca de la
 * pantalla. Three.js y WebGL ocupan el procesador, así que nunca compiten con
 * la apertura de la página:
 *
 * - En celular y tableta, hasta que la persona bajó la página, tocó la sección
 *   de la escena o usó el teclado, y dejó de moverse un momento. Abrir el menú
 *   no cuenta. Mientras tanto se ve la imagen fija que va debajo.
 * - En computadora, cuando el navegador está libre.
 *
 * En los dos casos se espera a que la página cargue, con un tope: una imagen
 * atorada no debe dejar a nadie sin la escena.
 *
 * Regresa la limpieza para el desmontaje.
 */
const GESTOS = ["scroll", "touchstart", "keydown", "click"] as const;
const TOPE_CARGA = 3500;
const QUIETO = 300;
const TOPE_QUIETO = 1200;

export function observarTrasGesto(observar: () => void, cuadro?: Element | null): () => void {
  const tactil = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const libre = typeof window.requestIdleCallback === "function";
  const zona = cuadro?.closest("section") ?? cuadro;
  let cargada = document.readyState === "complete";
  let movida = window.scrollY > 0;
  let primero = 0;
  let pausa = 0;
  let reposo = 0;

  const soltar = () => GESTOS.forEach((g) => window.removeEventListener(g, alMoverse));
  const enReposo = () => {
    soltar();
    if (libre) reposo = window.requestIdleCallback(observar, { timeout: tactil ? 300 : 2000 });
    else pausa = window.setTimeout(observar, tactil ? 0 : 300);
  };
  const intentar = () => {
    if (!cargada) return;
    if (!tactil) return enReposo();
    if (!movida) return;
    primero ||= performance.now();
    window.clearTimeout(pausa);
    pausa = window.setTimeout(enReposo, Math.max(0, Math.min(QUIETO, primero + TOPE_QUIETO - performance.now())));
  };
  function alMoverse(e: Event) {
    if (!movida) {
      // Al cambiar de página el navegador regresa arriba por su cuenta: eso no es un gesto.
      if (e.type === "scroll" && window.scrollY <= 0) return;
      if ((e.type === "touchstart" || e.type === "click") && !zona?.contains(e.target as Node)) return;
      movida = true;
    }
    intentar();
  }
  const alCargar = () => {
    if (cargada) return;
    cargada = true;
    movida ||= window.scrollY > 0;
    intentar();
  };

  if (tactil) GESTOS.forEach((g) => window.addEventListener(g, alMoverse, { passive: true }));
  let tope = 0;
  if (cargada) intentar();
  else {
    window.addEventListener("load", alCargar, { once: true });
    tope = window.setTimeout(alCargar, TOPE_CARGA);
  }

  return () => {
    window.removeEventListener("load", alCargar);
    soltar();
    window.clearTimeout(tope);
    window.clearTimeout(pausa);
    if (libre) window.cancelIdleCallback(reposo);
  };
}
