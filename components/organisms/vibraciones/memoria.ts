"use client";

import { useSyncExternalStore } from "react";

/**
 * La falla que tocó, como va en el mensaje. Vive fuera de los componentes
 * porque el formulario está fuera de este cuerpo.
 */
let sospecha: string | undefined;
const oyentes = new Set<() => void>();
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};

export const ponSospecha = (falla: string) => {
  sospecha = falla;
  oyentes.forEach((avisa) => avisa());
};

/** Si no ha tocado ninguna, no hay sospecha: la que se ve de entrada no cuenta. */
export const useSospecha = () => useSyncExternalStore(oye, () => sospecha, () => undefined);
