"use client";

import { useSyncExternalStore } from "react";
import type { ServiceTermo } from "@/types/servicio";

interface Recuerdo {
  /** El equipo que pidió revisar, como va en el mensaje. */
  equipo?: string;
  /** Cuál de los motivos tocó, contando desde 0. */
  motivo?: number;
}

/**
 * Lo que la página recuerda para no volver a preguntarlo en el formulario.
 * Vive fuera de los componentes porque el formulario está fuera de este cuerpo.
 */
const NADA: Recuerdo = {};
let recuerdo = NADA;
const oyentes = new Set<() => void>();
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};

export const recuerda = (cambio: Recuerdo) => {
  recuerdo = { ...recuerdo, ...cambio };
  oyentes.forEach((avisa) => avisa());
};

export const useRecuerdo = () => useSyncExternalStore(oye, () => recuerdo, () => NADA);

/** El motivo y el equipo, en una sola nota. Si no ha tocado nada, no hay texto. */
export function useMensaje({ motivos, equipo }: ServiceTermo["formulario"]) {
  const r = useRecuerdo();
  const partes = [r.motivo !== undefined && motivos[r.motivo].mensaje, r.equipo && equipo.replace("{equipo}", r.equipo)];
  return partes.filter(Boolean).join(" ") || undefined;
}
