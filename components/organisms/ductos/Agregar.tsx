"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import datos from "@/data/seguridad-de-ductos.json";
import { pon } from "../ultrasonido/textos";
import { PARTES, agrega, usePlan, type Equipo, type Parte } from "./memoria";

const { agregar: T } = datos;

/**
 * Pone una parte en el plan. Al ponerla, su lugar lo toma el enlace que baja al
 * plan, y el foco pasa a él para que no se pierda. El plan guarda un solo
 * equipo de la estación: si se toca otro, el botón ofrece cambiarlo.
 * `claro`: va sobre azul. `className` manda en el ancho.
 */
export default function Agregar({ parte, equipo, claro = false, className = "" }: { parte: Parte; equipo?: Equipo; claro?: boolean; className?: string }) {
  const plan = usePlan();
  const ver = useRef<HTMLAnchorElement>(null);
  const [dicho, setDicho] = useState("");
  const esta = plan.partes.includes(parte);
  const listo = esta && (!equipo || plan.equipo === equipo);

  const toca = () => {
    const total = plan.partes.length + (esta ? 0 : 1);
    flushSync(() => {
      agrega(parte, equipo);
      setDicho(pon(pon(T.anuncio, "parte", PARTES[parte]), "n", total));
    });
    ver.current?.focus({ preventScroll: true });
  };

  return (
    <div className={`sd-js max-sm:w-full ${className}`}>
      {listo ? (
        <p className={`flex min-h-13 items-center justify-between gap-x-4 rounded-xs border-2 px-3.5 text-base font-bold leading-tight sm:inline-flex ${claro ? "border-white text-white" : "border-primary bg-white text-primary"}`}>
          <span className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="var(--secondary)" />
              <path d="M6.6 12.6l3.6 3.6 7.2-7.8" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {T.listo}
          </span>
          <a
            ref={ver}
            href="#mi-plan"
            className={`inline-flex min-h-11 items-center whitespace-nowrap underline decoration-secondary decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 ${claro ? "hover:text-secondary focus-visible:outline-white" : "hover:decoration-4 focus-visible:outline-primary"}`}
          >
            {T.ver}
          </a>
        </p>
      ) : (
        <button
          type="button"
          onClick={toca}
          className={`inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-xs bg-secondary px-6 text-base font-bold text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 max-sm:w-full ${claro ? "hover:bg-white focus-visible:outline-white" : "hover:bg-primary hover:text-white focus-visible:outline-primary"}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
            <path d="M12 3.5v17M3.5 12h17" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          {equipo && esta && plan.equipo ? T.cambiar : T.boton}
        </button>
      )}
      <span role="status" className="sr-only">
        {listo ? dicho : ""}
      </span>
    </div>
  );
}
