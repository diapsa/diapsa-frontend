"use client";

import type { CSSProperties, ReactNode } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import { useNota, useRecibo } from "./memoria";
import css from "./energia.module.css";

const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2";

/** Cómo está conectada la planta. */
export function EligePlanta({ plantas, etiqueta }: { plantas: ServiceEnergia["plantas"]; etiqueta: string }) {
  const { planta, ponPlanta } = useRecibo();
  return (
    <div role="group" aria-label={etiqueta} className="en-js grid grid-cols-3 gap-1.5 sm:gap-2">
      {plantas.map(({ id, boton: [arriba, abajo] }) => (
        <button
          key={id}
          type="button"
          aria-pressed={planta === id}
          onClick={() => ponPlanta(id)}
          className={`min-h-13 cursor-pointer rounded-xs border-2 px-1 py-1.5 text-[.9375rem] font-extrabold leading-tight tracking-tight transition-colors focus-visible:outline-white sm:text-base ${FOCO} ${planta === id ? "border-secondary bg-secondary text-primary" : "border-white/60 text-white hover:border-white hover:bg-white/10"}`}
        >
          {arriba}
          {abajo && <span className="block text-[.875rem] font-semibold min-[380px]:-mx-1 min-[380px]:whitespace-nowrap sm:text-[.9375rem]">{abajo}</span>}
        </button>
      ))}
    </div>
  );
}

interface RangoProps {
  id: string;
  valor: number;
  min: number;
  max: number;
  /** Lo que se oye al mover. */
  lee: string;
  menos: string;
  mas: string;
  mueve: (v: number) => void;
  sobre?: "claro" | "marino";
}

/** Barra con menos y más a los lados: se arrastra, se toca o se mueve con las flechas. */
export function Rango({ id, valor, min, max, lee, menos, mas, mueve, sobre = "marino" }: RangoProps) {
  const claro = sobre === "claro";
  const boton = (texto: string, d: string, v: number) => (
    <button
      type="button"
      aria-label={texto}
      disabled={v < min || v > max}
      onClick={() => mueve(v)}
      className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xs border-2 transition-colors disabled:cursor-default disabled:opacity-40 ${FOCO} ${claro ? "border-primary text-primary enabled:hover:bg-primary enabled:hover:text-white focus-visible:outline-primary" : "border-white enabled:hover:bg-white enabled:hover:text-primary focus-visible:outline-white"}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );
  return (
    <div className="en-js flex items-center gap-3">
      {boton(menos, "M5 12H19", valor - 1)}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={valor}
        onChange={(e) => mueve(Number(e.target.value))}
        aria-valuetext={lee}
        style={{ "--lleno": `${((valor - min) / (max - min)) * 100}%` } as CSSProperties}
        className={`${css.rango} ${claro ? css.sobreClaro : ""}`}
      />
      {boton(mas, "M5 12H19M12 5V19", valor + 1)}
    </div>
  );
}

/** WhatsApp con lo que ya puso en la página; si no ha puesto nada, el mensaje general. */
export function Escribe({ base, energia, general, className, children }: { base: string; energia: Pick<ServiceEnergia, "mensaje" | "plantas" | "formulario">; general: string; className: string; children: ReactNode }) {
  const nota = useNota(energia);
  return (
    <a href={`${base}?text=${encodeURIComponent(nota ? `${energia.mensaje} ${nota}` : general)}`} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** Un aviso que solo ve quien dijo que su planta está en media tensión con menos de 1 MW. */
export function SoloMedia({ className, children }: { className: string; children: ReactNode }) {
  return useRecibo().planta === "media" ? <p className={className}>{children}</p> : null;
}
