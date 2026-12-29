"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Sonido } from "./datos";
import type { ServiceAcusticos } from "@/types/servicio";
import { calla, cierra, toca, useAvisaSiSeVe, useBotonALaVista, useCallaAlSalir, useSonando } from "./motor";
import css from "./acusticos.module.css";

/** Envuelve un dibujo: se mueve mientras corre su sonido y lo calla al salir de la vista. */
export function Escena({ clave, className, children }: { clave: string; className?: string; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const suena = useSonando()?.clave === clave;
  useCallaAlSalir(caja, clave);
  return (
    <div ref={caja} data-suena={suena ? "si" : undefined} className={className}>
      {children}
    </div>
  );
}

const Bocina = ({ suena }: { suena: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor" aria-hidden="true">
    {suena ? (
      <path d="M6 6h12v12H6z" />
    ) : (
      <>
        <path d="M3 9v6h4l6 5V4L7 9z" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.6 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
  </svg>
);

type Textos = ServiceAcusticos["sonido"];

interface BotonOirProps {
  clave: string;
  /** Lo que dice la pastilla mientras corre. */
  nombre: string;
  que: Sonido;
  textos: Textos;
  lleno?: boolean;
  children: string;
}

/** Toca y se convierte en Detener, con su etiqueta. Mide 52 px de alto. El naranja se queda para cotizar y para lo que no corresponde. */
export function BotonOir({ clave, nombre, que, textos, lleno, children }: BotonOirProps) {
  const boton = useRef<HTMLButtonElement>(null);
  const ahora = useSonando();
  const suena = ahora?.clave === clave;
  useAvisaSiSeVe(boton, suena);
  return (
    <button
      ref={boton}
      type="button"
      onClick={() => (suena ? calla() : toca(clave, nombre, que))}
      className={`au-js inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-xs border-2 border-primary px-3 text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${lleno ? "bg-primary text-white hover:border-[#1c587c] hover:bg-[#1c587c]" : "text-primary hover:bg-primary hover:text-white"}`}
    >
      <Bocina suena={suena} />
      {suena ? (
        <span className="whitespace-nowrap text-left leading-[1.15]">
          {textos.detener}
          <span className="block text-sm font-semibold leading-[1.15] tracking-tight">{ahora.mudo ? textos.mudo : textos.simulado}</span>
        </span>
      ) : (
        <span className="text-left">{children}</span>
      )}
    </button>
  );
}

/** Abajo a la izquierda, solo cuando el botón que dice Detener ya no se ve. Va una vez en la página. */
export function Pastilla({ textos }: { textos: Textos }) {
  const ahora = useSonando();
  const yaHayBoton = useBotonALaVista();
  useEffect(() => cierra, []);
  const que = ahora && (ahora.mudo ? textos.mudo : textos.simulado);
  return (
    <>
      <p role="status" className="sr-only">{ahora && `${que}: ${ahora.nombre}`}</p>
      {ahora && !yaHayBoton && (
        <div data-pastilla className={`${css.pastilla} fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-6.5rem)] items-center gap-3 rounded-xs border-2 border-white bg-[#002338] py-1.5 pl-3.5 pr-1.5 text-white shadow-lg`}>
          <span className="text-sm font-semibold leading-tight">
            {que}
            <span className="block font-extrabold">{ahora.nombre}</span>
          </span>
          <button type="button" onClick={() => calla()} className="min-h-11 cursor-pointer rounded-xs bg-white px-3.5 text-sm font-bold text-primary hover:bg-[#bfe0f1] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
            {textos.detener}
          </button>
        </div>
      )}
    </>
  );
}
