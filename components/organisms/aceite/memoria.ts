"use client";

import { useSyncExternalStore } from "react";

/**
 * La nota de la opción que tocó. Vive fuera de los componentes porque el
 * formulario está fuera de este cuerpo.
 */
let nota: string | undefined;
const oyentes = new Set<() => void>();
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};

export const ponNota = (texto: string) => {
  nota = texto;
  oyentes.forEach((avisa) => avisa());
};

/** Si no ha tocado ninguna, no hay nota: la que se ve de entrada no cuenta. */
export const useNota = () => useSyncExternalStore(oye, () => nota, () => undefined);
