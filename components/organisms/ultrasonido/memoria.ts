"use client";

import { useSyncExternalStore } from "react";
import type { ClaveUltra } from "@/types/servicio";

/**
 * Lo que comparten apartados que no se tocan entre sí: la opción que se elige
 * desde la apertura, y la nota de lo que preocupa, que llega al formulario.
 */
let nota: string | undefined;
let opcion: ClaveUltra = "aire";
const oyentes = new Set<() => void>();
const avisa = () => oyentes.forEach((f) => f());
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const ponNota = (texto: string) => {
  if (texto === nota) return;
  nota = texto;
  avisa();
};
export const ponOpcion = (id: ClaveUltra) => {
  opcion = id;
  avisa();
};

/** Ya tocó algo: antes no se le habla a quien usa lector de pantalla. */
export const yaToco = () => nota !== undefined;

/** Si no ha tocado nada, no hay nota: lo que se ve de entrada no cuenta. */
export const useNota = () =>
  useSyncExternalStore(
    oye,
    () => nota,
    () => undefined,
  );
export const useOpcion = () =>
  useSyncExternalStore(
    oye,
    () => opcion,
    () => "aire" as ClaveUltra,
  );
