"use client";

import { useSyncExternalStore } from "react";
import type { Eleccion } from "./decide";

/** Lo que eligió en "¿Qué te toca a ti?" y con qué quiere buscar, para el formulario y WhatsApp. Jugar con la cámara no escribe nada. */
const INICIO: Eleccion = { punto: false };
let eleccion = INICIO;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const elige = (nueva: Eleccion) => {
  eleccion = nueva;
  oyentes.forEach((f) => f());
};

export const useEleccion = () =>
  useSyncExternalStore(
    oye,
    () => eleccion,
    () => INICIO,
  );
