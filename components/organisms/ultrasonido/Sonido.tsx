"use client";

import type { ServiceUltrasonido } from "@/types/servicio";
import { calla, suena, useSuena, type Fuente } from "./motor";

interface Props {
  textos: Pick<ServiceUltrasonido["juego"], "oir" | "callar" | "recreado" | "sinSonido">;
  fuente: Fuente;
  nivel: number;
  fondo: number;
  apagado?: boolean;
  className?: string;
}

/** "Oírlo". Solo suena si se toca, y al lado siempre dice que es recreado. */
export default function Sonido({ textos, fuente, nivel, fondo, apagado = false, className = "" }: Props) {
  const estado = useSuena();
  const prendido = estado === "suena";
  return (
    <div className={`flex items-center gap-2 lg:gap-2.5 ${className}`}>
      <button
        type="button"
        aria-pressed={prendido}
        disabled={apagado || estado === "sinSonido"}
        onClick={() => (prendido ? calla() : suena(fuente, nivel, fondo))}
        className={`inline-flex min-h-11 w-[5.6rem] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xs lg:w-[6.75rem] lg:gap-2 border-2 border-primary text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:border-[#5b7284] disabled:bg-transparent disabled:text-[#4d6373] ${prendido ? "bg-secondary" : "bg-white hover:bg-primary hover:text-white"}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9.5V14.5H7L12.5 19V5L7 9.5Z" fill="currentColor" />
          <path d={prendido ? "M17 9.5L21.5 14.5M21.5 9.5L17 14.5" : "M16.5 9A4.4 4.4 0 0 1 16.5 15M19.4 6.2A8.4 8.4 0 0 1 19.4 17.8"} />
        </svg>
        {prendido ? textos.callar : textos.oir}
      </button>
      <span className="text-sm font-medium leading-tight max-lg:w-[3.9rem] max-lg:leading-[1.1]">{estado === "sinSonido" ? textos.sinSonido : textos.recreado}</span>
    </div>
  );
}
