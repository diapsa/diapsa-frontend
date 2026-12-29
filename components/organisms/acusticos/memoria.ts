"use client";

import { useSyncExternalStore } from "react";
import type { ServiceAcusticos } from "@/types/servicio";

interface Recuerdo {
  /** El mes en que cambia su transformador, de 1 a 12. También sale en la hoja de la junta. */
  mes: number;
  /** Cuál de los motivos del formulario tocó, contando desde 0. */
  motivo?: number;
}

/**
 * Lo que la página recuerda para no volver a preguntarlo. Vive fuera de los
 * componentes porque el formulario está fuera de este cuerpo.
 */
const NADA: Recuerdo = { mes: 3 };
let recuerdo = NADA;
const oyentes = new Set<() => void>();
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};

export const recuerda = (cambio: Partial<Recuerdo>) => {
  recuerdo = { ...recuerdo, ...cambio };
  oyentes.forEach((avisa) => avisa());
};

export const useRecuerdo = () => useSyncExternalStore(oye, () => recuerdo, () => NADA);

/** Cuál de los motivos del formulario dice que todo depende de ese equipo. */
export const MOTIVO_SIN_RESPALDO = 2;

/** El motivo, escrito. Si no ha tocado nada, no hay texto. */
export function useMensaje({ motivos }: ServiceAcusticos["formulario"]) {
  const { motivo } = useRecuerdo();
  return motivo === undefined ? undefined : motivos[motivo].mensaje;
}
