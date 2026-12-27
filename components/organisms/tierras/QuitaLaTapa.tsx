"use client";

import { useRef, useState, type ReactNode } from "react";
import type { ServiceTierras } from "@/types/servicio";
import css from "./tierras.module.css";

type Lado = "a" | "b";
type Tapa = { left: number; top: number; width: number; height: number };

/** Sin JavaScript no hay quien quite la tapa: los dos quedan abiertos y medidos. */
const ABIERTOS = `.${css.corte}{clip-path:none!important}.${css.electrico},.${css.suelta},.${css.lectura},.${css.hastaVe}{opacity:1!important}.${css.ladoA} .${css.tapa}{transform:translate(-112px,20px) rotate(-15deg)!important}.${css.ladoB} .${css.tapa}{transform:translate(112px,20px) rotate(15deg)!important}.tf-quitar{display:none!important}.tf-detalle{opacity:1!important}`;

/**
 * QuitaLaTapa
 * Cada tapa es un botón: se quita, el terreno se abre en corte y sale la
 * lectura. El dibujo viene hecho del servidor; aquí solo se guarda qué está
 * abierto.
 */
export default function QuitaLaTapa({ apertura, tapas, children }: { apertura: ServiceTierras["apertura"]; tapas: Record<Lado, Tapa>; children: ReactNode }) {
  const [abierto, setAbierto] = useState<Record<Lado, boolean>>({ a: false, b: false });
  const lados: Lado[] = ["a", "b"];
  const algunos = abierto.a || abierto.b;
  const todos = abierto.a && abierto.b;
  const primera = useRef<HTMLButtonElement>(null);
  const tapar = () => {
    setAbierto({ a: false, b: false });
    primera.current?.focus({ preventScroll: true });
  };

  return (
    <div className="relative mt-3 lg:mt-0">
      <noscript>
        <style>{ABIERTOS}</style>
      </noscript>
      <p className="relative z-10 flex min-h-[3.25rem] items-end justify-center text-center text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight" aria-live="polite">
        {todos ? apertura.alAbrir : algunos ? apertura.otra : apertura.pregunta}
      </p>
      <div className="relative -mx-5 -mt-3 sm:mx-auto sm:max-w-[34rem] lg:-mt-6 lg:max-w-none" data-a={abierto.a ? "si" : "no"} data-b={abierto.b ? "si" : "no"}>
        {children}
        {lados.map((k) => (
          <button
            key={k}
            ref={k === "a" ? primera : undefined}
            type="button"
            aria-pressed={abierto[k]}
            aria-label={`${apertura.boton} del ${apertura[k].nombre.toLowerCase()}`}
            onClick={() => setAbierto((s) => ({ ...s, [k]: !s[k] }))}
            className="tf-quitar group absolute flex cursor-pointer items-end justify-center rounded-xs focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            style={{ left: `${tapas[k].left - 1}%`, width: `${tapas[k].width + 2}%`, top: `${tapas[k].top}%`, height: `${tapas[k].height + 19}%` }}
          >
            <span className={`flex min-h-11 w-full items-center justify-center rounded-xs bg-secondary px-1 text-center text-sm font-bold leading-tight text-primary shadow-[0_8px_20px_-8px_rgba(0,14,24,.9)] transition group-hover:bg-white motion-reduce:transition-none lg:text-base ${abierto[k] ? "pointer-events-none opacity-0" : "delay-200"}`}>{apertura.boton}</span>
          </button>
        ))}
        <div className="relative z-10 flex justify-center text-center text-base font-semibold leading-snug" aria-live="polite">
          {lados.map((k) => (
            <p key={k} className={`tf-detalle w-[46.5%] px-2 transition-opacity duration-300 motion-reduce:transition-none ${abierto[k] ? "opacity-100 delay-[1400ms] motion-reduce:delay-0" : "opacity-0"}`}>
              {abierto[k] ? (
                <>
                  <span className="sr-only">
                    {apertura[k].nombre}: {apertura[k].valor}. {apertura[k].estado}.{" "}
                  </span>
                  {apertura[k].detalle}
                </>
              ) : (
                <span aria-hidden="true">{apertura[k].detalle}</span>
              )}
            </p>
          ))}
        </div>
      </div>
      <p className="relative z-10 mt-2 flex min-h-11 flex-wrap items-center justify-center gap-x-4 text-center text-sm leading-snug text-white/90">
        {apertura.rotulo}
        {algunos && (
          <button type="button" onClick={tapar} className="min-h-11 cursor-pointer font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-white">
            {apertura.tapar}
          </button>
        )}
      </p>
    </div>
  );
}
