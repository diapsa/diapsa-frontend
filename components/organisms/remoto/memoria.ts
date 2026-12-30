"use client";

import { useSyncExternalStore } from "react";
import type { TieneRemoto } from "@/types/servicio";

/** Lo que quien lee dijo que ya tiene instalado: lo leen el formulario y WhatsApp. */
let elegido: TieneRemoto | undefined;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const elige = (id?: TieneRemoto) => {
  elegido = id;
  oyentes.forEach((f) => f());
};

export const useElegido = () =>
  useSyncExternalStore(
    oye,
    () => elegido,
    () => undefined,
  );
