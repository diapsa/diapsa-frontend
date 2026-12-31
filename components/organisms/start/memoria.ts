"use client";

import { useSyncExternalStore } from "react";
import type { CasoId } from "./medidas";

/** El caso que tocó quien lee: lo leen la planta, el formulario y WhatsApp. */
let elegido: CasoId | undefined;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const elige = (id?: CasoId) => {
  elegido = id;
  oyentes.forEach((f) => f());
};

export const useElegido = () =>
  useSyncExternalStore(
    oye,
    () => elegido,
    () => undefined,
  );
