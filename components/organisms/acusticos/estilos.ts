/** Las mismas ligas y opciones sobre marino. */
export const LIGA =
  "font-bold text-white underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Una opción que se prende: llena cuando está elegida. El naranja se queda para cotizar y para lo que no corresponde. */
export const opcion = (prendida: boolean) =>
  `min-h-12 cursor-pointer rounded-xs border-2 px-3 py-2 text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${
    prendida ? "border-white bg-white text-primary" : "border-white/60 text-white hover:border-white hover:bg-white/10"
  }`;
