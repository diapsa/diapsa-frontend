"use client";

import { useRef, useState, type ReactNode } from "react";
import type { ServiceSensores } from "@/types/servicio";
import Sello from "./sellos";
import css from "./sensores.module.css";

/** Dónde cae cada tarjeta sobre el ventilador, en partes del dibujo, y cuánto se ladea. */
const LUGARES = [
  { left: "1%", top: "5%", rotate: "-4deg" },
  { left: "51%", top: "1%", rotate: "3deg" },
  { left: "5%", top: "34%", rotate: "2deg" },
  { left: "53%", top: "31%", rotate: "-3deg" },
  { left: "0%", top: "63%", rotate: "-2deg" },
  { left: "49%", top: "61%", rotate: "4deg" },
];

/**
 * Alarmas
 * Seis tarjetas iguales encima de la máquina. Al abrir una, se quita y abajo
 * queda anotado qué era. Con las seis abiertas se ve la falla. Sin JavaScript
 * se ve ya el final: la máquina descubierta y las seis anotadas.
 */
export default function Alarmas({ apertura, tarjetas, children }: { apertura: ServiceSensores["apertura"]; tarjetas: { cuando: string; causa: "arranque" | "carga" }[]; children: ReactNode }) {
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const final = useRef<HTMLButtonElement>(null);
  const total = tarjetas.length;
  const n = abiertas.length;
  const fin = n === total;

  const abre = (i: number) => {
    setAbiertas([...abiertas, i]);
    /* el foco pasa a la siguiente que sigue cerrada; al terminar, al botón */
    const sigue = tarjetas.findIndex((_, k) => k !== i && !abiertas.includes(k));
    (sigue < 0 ? final.current : botones.current[sigue])?.focus({ preventScroll: true });
  };
  const ultima = n ? apertura.causas[tarjetas[abiertas[n - 1]].causa].era : "";

  return (
    <div className="mx-auto mt-7 w-full max-w-[33rem] lg:mt-0 lg:max-w-none" data-despeja="" data-falla={fin ? "si" : "no"}>
      <noscript>
        <style>{`.sv-tarjeta,.sv-mando,.sv-cierra{display:none!important}.${css.oculto},.sv-causa,.sv-fin{opacity:1!important;visibility:visible!important}`}</style>
      </noscript>
      <p className="text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:text-2xl">{fin ? <span className="text-secondary">{apertura.respuesta}</span> : apertura.pregunta}</p>
      <div className="relative mt-2">
        {children}
        <p className={`sv-fin absolute left-0 top-0 w-[47%] text-right text-sm font-bold leading-tight transition-opacity duration-300 lg:text-base lg:leading-tight ${fin ? "opacity-100 delay-300" : "invisible opacity-0"}`}>{apertura.pieza}</p>
        {tarjetas.map((t, i) => {
          const lista = abiertas.includes(i);
          return (
            <button
              key={t.cuando}
              ref={(b) => {
                botones.current[i] = b;
              }}
              type="button"
              onClick={() => abre(i)}
              disabled={lista}
              style={LUGARES[i]}
              aria-label={`Abrir: ${apertura.alarma}, ${apertura.equipo}, ${t.cuando}`}
              className={`sv-tarjeta absolute flex w-[47%] cursor-pointer items-center gap-2 max-[24.25rem]:w-[49%] max-[24.25rem]:gap-1.5 rounded-lg border border-primary bg-white px-2 py-2 text-left text-primary shadow-[3px_6px_0_rgba(0,14,24,.35)] transition-[opacity,transform,visibility] duration-300 hover:z-10 hover:-translate-y-1 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:transition-none lg:gap-2.5 lg:px-3 lg:py-3.5 xl:gap-3 xl:px-4 ${lista ? "pointer-events-none invisible translate-y-16 scale-75 opacity-0" : ""}`}
            >
              <Sello clase="alarma" className="h-8 w-8 max-[24.25rem]:h-6 max-[24.25rem]:w-6 lg:h-11 lg:w-11" />
              <span className="min-w-0 text-sm font-medium leading-tight text-gray-700 lg:text-[1.0625rem] lg:leading-tight">
                <strong className="block whitespace-nowrap text-[.9375rem] font-extrabold leading-tight text-primary lg:text-xl lg:leading-tight">{apertura.alarma}</strong>
                {apertura.equipo}
                <span className="block">{t.cuando}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* qué era cada una */}
      <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-1.5 lg:mt-2">
        {tarjetas.map((t, i) => {
          const lista = abiertas.includes(i);
          return (
            <li key={t.cuando} className={`border-t-2 pt-1 text-sm leading-tight transition-colors ${lista ? "border-white" : "border-white/30"}`}>
              <span className="block font-semibold">{t.cuando}</span>
              <span className={`sv-causa flex min-h-5 items-center gap-1 whitespace-nowrap font-extrabold tracking-[-.03em] transition-opacity duration-300 ${lista ? "opacity-100" : "invisible opacity-0"}`}>
                <Sello clase="descartado" className="h-[1.125rem] w-[1.125rem]" />
                {apertura.causas[t.causa].corto}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex min-h-12 items-center gap-4 lg:mt-2 lg:pr-24">
        <p className="order-2 text-base font-bold leading-tight" aria-live="polite">
          <span className="sv-cierra">
            {fin ? (
              apertura.cierre
            ) : n ? (
              <>
                <span className="block text-secondary">{ultima}</span> Abiertas {n} de {total}. Fallas: 0.
              </>
            ) : (
              apertura.invita
            )}
          </span>
          <noscript>{apertura.respuesta} {apertura.cierre}</noscript>
        </p>
        <button
          ref={final}
          type="button"
          onClick={() => setAbiertas(fin ? [] : tarjetas.map((_, i) => i))}
          className="sv-mando min-h-11 shrink-0 cursor-pointer rounded-xs border-2 border-white/70 px-4 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          {fin ? apertura.otraVez : n ? apertura.boton : apertura.todas}
        </button>
      </div>
      <p className="mt-2 text-sm leading-snug text-white/80 lg:mt-1">{apertura.rotulo}</p>
    </div>
  );
}
