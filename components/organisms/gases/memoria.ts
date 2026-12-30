"use client";

import { useSyncExternalStore } from "react";
import type { CondicionGases } from "@/types/servicio";

/**
 * Lo que comparten la apertura, el calendario, "¿Cuál lo necesita?" y el
 * formulario: qué mes se ve, qué se tocó del transformador y la nota que llega
 * al final. Pasear por el calendario no escribe nada.
 */
interface Recuerdo {
  /** Sin tocar, el calendario abre donde diga su JSON. */
  mes?: number;
  tocadas: CondicionGases[];
  nota?: string;
}

const INICIO: Recuerdo = { tocadas: [] };
let recuerdo = INICIO;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const recuerda = (cambio: Partial<Recuerdo>) => {
  recuerdo = { ...recuerdo, ...cambio };
  oyentes.forEach((f) => f());
};

export const useRecuerdo = () =>
  useSyncExternalStore(
    oye,
    () => recuerdo,
    () => INICIO,
  );
