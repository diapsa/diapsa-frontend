"use client";

import { useSyncExternalStore } from "react";
import type { ClaveIntegral, TecnicaIntegral } from "@/types/servicio";

/**
 * Lo que comparten la apertura, el juego y el formulario: qué máquina se ve,
 * qué papel se tocó y cuáles ya se juntaron, y la nota que llega al final.
 */
export interface Mesa {
  maquina: ClaveIntegral;
  papel: Partial<Record<ClaveIntegral, TecnicaIntegral>>;
  junta: Partial<Record<ClaveIntegral, boolean>>;
}

const INICIO: Mesa = { maquina: "bomba", papel: {}, junta: {} };
let mesa = INICIO;
let nota: string | undefined;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

/** Cada toque cambia la mesa y deja escrita la nota de la máquina que se ve. */
export const pon = (cambio: Partial<Mesa>, suNota: string) => {
  mesa = { ...mesa, ...cambio };
  nota = suNota;
  oyentes.forEach((f) => f());
};
export const leeMesa = () => mesa;

export const useMesa = () => useSyncExternalStore(oye, leeMesa, () => INICIO);
/** Si no ha tocado nada, no hay nota. */
export const useNota = () =>
  useSyncExternalStore(
    oye,
    () => nota,
    () => undefined,
  );
