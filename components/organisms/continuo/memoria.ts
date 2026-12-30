"use client";

import { useSyncExternalStore } from "react";
import type { EquipoContinuo } from "@/types/servicio";

/** El equipo que se tocó en la planta: lo leen el aviso, el formulario y WhatsApp. */
let elegido: EquipoContinuo | undefined;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const elige = (id?: EquipoContinuo) => {
  elegido = id;
  oyentes.forEach((f) => f());
};

export const useElegido = () =>
  useSyncExternalStore(
    oye,
    () => elegido,
    () => undefined,
  );
