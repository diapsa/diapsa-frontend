"use client";

import type { ReactNode } from "react";
import type { ClaveFallaVibracion } from "@/types/servicio";
import { useDecision } from "./decision";

/** Una de las que podrían ser: lleva a Elige la falla con esa ya escogida. */
export default function Sospechosa({ falla, nombre, children }: { falla: ClaveFallaVibracion; nombre: string; children: ReactNode }) {
  const { escoge } = useDecision();
  return (
    <a href="#fallas" onClick={() => escoge(falla)} className="group block border-b-4 border-primary/15 pb-2 transition-colors hover:border-secondary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary">
      <span className="block transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none">{children}</span>
      <span className="mt-1 block text-center text-[.9375rem] font-extrabold leading-tight tracking-tight sm:text-base lg:text-xl">{nombre}</span>
    </a>
  );
}
