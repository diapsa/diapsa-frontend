"use client";

import { useState } from "react";
import type { ServiceTermo } from "@/types/servicio";
import { Barra } from "./camara";
import Figura from "./estados";
import TermogramaInforme, { DATOS_INFORME, YA_REPARADO } from "./hallazgos";

const f1 = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
/** Las dos temperaturas con los mismos decimales. */
const par = (a: number, b: number) => (Number.isInteger(a) && Number.isInteger(b) ? [a, b] : [a.toFixed(1), b.toFixed(1)]);

/** La hoja del informe, en orden de urgencia. Solo el Tablero 3 cambia: es el que se reparó y se volvió a medir. */
export default function HojaInforme({ informe }: { informe: ServiceTermo["informe"] }) {
  const [reparado, setReparado] = useState(false);
  const { hallazgos, botones, vistas, columnas } = informe;

  return (
    <div className="border-t-8 border-primary bg-white shadow-[0_18px_50px_-18px_rgba(0,35,56,.45)] ring-1 ring-primary/15">
      <div data-despeja className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 border-b-2 border-primary px-4 py-3 lg:px-6">
        <div>
          <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{informe.hoja}</h3>
          <p className="text-base leading-tight text-gray-700">{informe.orden}</p>
        </div>
        <div className="en-js flex items-center gap-3 max-sm:w-full">
          <span id="tm-reparado" className="text-base font-bold leading-tight max-sm:sr-only">{botones.etiqueta}</span>
          <div role="group" aria-labelledby="tm-reparado" className="grid grid-cols-[1.25fr_1fr] border-2 border-primary max-sm:w-full">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={reparado === v}
                onClick={() => setReparado(v)}
                className={`min-h-11 cursor-pointer whitespace-nowrap px-1.5 text-base font-bold tracking-tight max-[379px]:tracking-[-.04em] transition-colors focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary lg:px-5 ${reparado === v ? "bg-secondary" : "hover:bg-[#ffe6b8]"}`}
              >
                {v ? botones.despues : botones.antes}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid-cols-[minmax(0,28rem)_minmax(0,1fr)_minmax(0,1.05fr)] gap-x-7 px-6 pt-2.5 text-base font-bold text-gray-600 lg:grid" aria-hidden="true">
        {columnas.map((c) => (
          <p key={c} className="max-lg:hidden">{c}</p>
        ))}
      </div>
      <ol>
        {hallazgos.map((h) => {
          const listo = reparado && h.id === "tablero3";
          const d = listo ? YA_REPARADO : DATOS_INFORME[h.id];
          const [este, gemelo] = par(d.este, d.gemelo);
          const nombre = `${h.nombre}: ${este} °C ${informe.contra} ${gemelo} °C`;
          return (
            <li key={h.id} data-despeja className="grid-cols-[minmax(0,28rem)_minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-x-7 border-b border-primary/20 px-4 py-4 last:border-0 lg:grid lg:px-6 lg:py-2">
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                <figure>
                  <TermogramaInforme cual={h.id} id={`tm-i${h.id}v`} foto titulo={`${vistas[0]} de ${h.nombre}`} />
                </figure>
                <figure>
                  <TermogramaInforme cual={h.id} id={`tm-i${h.id}t`} reparado={listo} titulo={`${vistas[1]} de ${nombre}. ${informe.escala.replace("{piso}", String(d.escala.piso)).replace("{tope}", String(d.escala.tope))}`} />
                </figure>
                {/* sin su escala, un color no dice nada */}
                <div className="flex w-12 flex-col text-sm font-bold leading-none tabular-nums" aria-hidden="true">
                  <span className="whitespace-nowrap">{d.escala.tope} °C</span>
                  <Barra id={`tm-ib${h.id}`} className="my-1 min-h-0 w-5 flex-1 border border-primary" />
                  <span className="whitespace-nowrap">{d.escala.piso} °C</span>
                </div>
              </div>
              <div aria-live={h.id === "tablero3" ? "polite" : undefined} className="max-lg:mt-2.5">
                <h4 className="text-lg font-extrabold leading-tight tracking-tight">{h.nombre}</h4>
                <p className="mt-0.5 text-[1.75rem] font-extrabold leading-none tracking-[-.03em] tabular-nums lg:text-[2.125rem]">
                  {f1(d.dif)} °C <span className="inline-block text-base font-bold tracking-normal">{informe.diferencia}</span>
                </p>
                <p className="mt-1 text-base leading-snug tabular-nums">
                  {este} °C {informe.contra} {gemelo} °C{h.dato && <span className="block text-gray-700">{h.dato}</span>}
                </p>
              </div>
              <div className="max-lg:mt-2">
                <p className="flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight lg:text-xl">
                  <Figura cual={d.estado} className="h-7 w-7" />
                  {listo ? informe.reparado.estado : h.estado}
                </p>
                <p className="mt-1 text-base leading-snug">{listo ? informe.reparado.hacer : h.hacer}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="bg-primary px-4 py-3 text-xl font-extrabold leading-tight tracking-tight text-white lg:px-6 lg:text-2xl">
        {informe.color[0]} <span className="text-secondary">{reparado ? informe.reparado.color : informe.color[1]}</span>
      </p>
    </div>
  );
}
