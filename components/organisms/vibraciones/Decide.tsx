"use client";

import type { ReactNode } from "react";
import type { ServiceVibraciones } from "@/types/servicio";
import { useDecision } from "./decision";
import EnMovimiento from "./EnMovimiento";

/** El motor que suena raro y la pregunta. Con cada respuesta el dibujo reacciona y la historia sigue. */
export default function Decide({ apertura, children }: { apertura: ServiceVibraciones["apertura"]; children: ReactNode }) {
  const { elige, decide } = useDecision();
  const [caso, pregunta] = apertura.pregunta;
  const dicho = apertura.opciones.find((o) => o.id === elige);
  return (
    <div className="mt-7 md:max-lg:grid md:max-lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:max-lg:grid-rows-[auto_auto_1fr] md:max-lg:gap-x-8 lg:mt-0" data-elige={elige} data-despeja>
      <p className="text-lg font-semibold leading-snug md:max-lg:col-span-2 lg:text-xl lg:leading-snug">
        <span className="mr-2.5 inline-block bg-secondary px-2 text-base font-extrabold text-primary">{apertura.etiqueta}</span>
        {caso}
      </p>
      <EnMovimiento className="-mx-2 mt-1 md:max-lg:row-span-2 lg:mx-0" boton="right-1 top-0 lg:right-0" sobre="marino">
        {children}
      </EnMovimiento>
      <div className="mt-2 grid items-center gap-x-5 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)] md:max-lg:mt-16 md:max-lg:grid-cols-1 lg:mt-1">
        <p className="text-[1.75rem] font-extrabold leading-none tracking-tight">{pregunta}</p>
        <div role="group" aria-label={pregunta} className="vb-js grid grid-cols-2 gap-2.5">
          {apertura.opciones.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={elige === o.id}
              onClick={() => decide(o.id)}
              className={`min-h-13 cursor-pointer rounded-xs border-2 px-2 text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${elige === o.id ? "border-secondary bg-secondary text-primary" : "border-white bg-white text-primary hover:border-secondary hover:bg-secondary"}`}
            >
              {o.boton}
            </button>
          ))}
        </div>
      </div>
      {/* el renglón guarda su lugar: al contestar, nada brinca */}
      <div className="mt-3 min-h-[4.75rem] text-base leading-snug lg:text-lg lg:leading-snug">
        <p aria-live="polite" className="inline font-semibold">
          {dicho?.responde}
        </p>{" "}
        <a href="#pistas" className="inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
          {apertura.sigue}
        </a>
        <span className="block text-sm text-white/80">{apertura.rotulo}</span>
      </div>
    </div>
  );
}
