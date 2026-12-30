"use client";

import type { ReactNode } from "react";
import type { Con } from "./decide";
import { elige, useEleccion } from "./memoria";

/** Liga al formulario que deja escrito con qué se quiere buscar; lo demás que ya eligió se queda. */
export default function Pide({ con, className, children }: { con: Con; className: string; children: ReactNode }) {
  const e = useEleccion();
  return (
    <a href="#contacto" onClick={() => elige({ ...e, con })} className={className}>
      {children}
    </a>
  );
}
