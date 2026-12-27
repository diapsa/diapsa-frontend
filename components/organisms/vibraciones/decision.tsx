"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ClaveFallaVibracion } from "@/types/servicio";

export type Decision = "cambia" | "mide";

interface Memoria {
  elige?: Decision;
  decide: (d: Decision) => void;
  falla: ClaveFallaVibracion;
  escoge: (f: ClaveFallaVibracion) => void;
}

const Contexto = createContext<Memoria>({ decide: () => {}, falla: "desbalance", escoge: () => {} });

/** Lo que la página recuerda: qué se contestó en la apertura y qué falla se está viendo. */
export function ConDecision({ children }: { children: ReactNode }) {
  const [elige, decide] = useState<Decision>();
  const [falla, escoge] = useState<ClaveFallaVibracion>("desbalance");
  return <Contexto.Provider value={{ elige, decide, falla, escoge }}>{children}</Contexto.Provider>;
}

export const useDecision = () => useContext(Contexto);
