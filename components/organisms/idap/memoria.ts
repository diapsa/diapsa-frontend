"use client";

import { useSyncExternalStore } from "react";
import type { PreguntaId } from "./datos";

/** La pregunta que quien lee tocó: la leen el formulario y WhatsApp. */
let elegida: PreguntaId | undefined;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const elige = (id?: PreguntaId) => {
  elegida = id;
  oyentes.forEach((f) => f());
};

export const useElegida = () =>
  useSyncExternalStore(
    oye,
    () => elegida,
    () => undefined,
  );
