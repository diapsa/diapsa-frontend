"use client";

import { useState } from "react";
import type { ServiceVibraciones } from "@/types/servicio";
import Sello from "../sensores/sellos";
import Espectro from "./Espectro";
import { nivel } from "./espectros";
import { EscalaIso } from "./Indicadores";

const PILA = "[grid-area:1/1]";

/**
 * El informe: la lista en orden de urgencia y, abierta, la hoja del equipo que
 * sí necesita pieza. Al ver cómo quedó cambia todo junto: su renglón, la
 * gráfica, la zona y lo que se hizo.
 */
export default function HojaAbierta({ informe }: { informe: ServiceVibraciones["informe"] }) {
  const { abierta, columnas, filas } = informe;
  const [listo, setListo] = useState(false);
  const grafica = {
    falla: "informe",
    modo: listo ? "sana" : "falla",
    titulo: listo ? `${abierta.equipo} después de corregir: ${abierta.corregido}` : `${abierta.equipo} como se encontró: picos a 3.6 veces por vuelta y sus múltiplos.`,
  } as const;
  const suya = nivel(listo ? "sana" : "informe");
  return (
    <div data-despeja className="mt-5 border-t-8 border-primary bg-white shadow-[0_18px_40px_-24px_rgb(0_46_70/.55)] max-sm:-mx-3">
      <table className="w-full text-left text-base leading-tight lg:text-[1.0625rem]">
        <caption className="px-4 pb-2 pt-3.5 text-left sm:px-6">
          <span className="flex flex-wrap items-baseline justify-between gap-x-6 text-lg font-semibold leading-snug">
            <span className="text-xl font-extrabold tracking-tight lg:text-2xl">{informe.hoja}</span>
            {listo ? informe.cuentaDespues : informe.cuenta}
          </span>
        </caption>
        <thead className="max-lg:sr-only">
          <tr className="text-base font-semibold text-gray-600">
            {columnas.map((c) => (
              <th key={c} scope="col" className="px-3 pb-1.5 font-semibold first:pl-6">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const f = fila.abierta && listo ? { ...fila, ...abierta.despues, valor: suya.toFixed(1) } : fila;
            return (
              <tr key={f.equipo} className={`border-t border-primary/15 transition-colors max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-4 max-lg:px-4 max-lg:py-3 lg:h-10 *:lg:px-3 ${f.abierta ? (listo ? "bg-[#e2f2e6]" : "bg-[#fff1d6]") : ""}`}>
                <th scope="row" className="font-extrabold max-lg:col-start-1 max-lg:row-start-1 max-lg:text-lg lg:w-[14%] lg:!pl-6">
                  {f.equipo}
                </th>
                <td className="max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end lg:w-[15%]">
                  <span className="flex items-center gap-2 font-bold">
                    <Sello clase={f.clave} className="h-7 w-7 lg:h-6.5 lg:w-6.5" />
                    {f.estado}
                  </span>
                </td>
                <td className="font-bold tabular-nums max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end max-lg:pt-1.5 lg:w-[7%]">
                  {f.valor}
                  <span className="lg:hidden"> mm/s</span>
                </td>
                <td className="max-lg:col-start-1 max-lg:row-start-2 max-lg:pt-1.5 lg:w-[22%]">{f.tiene}</td>
                <td className="font-bold max-lg:col-span-2 max-lg:pt-1 lg:w-[21%]">
                  {f.hacer}
                  <span className="font-normal lg:hidden">. {f.cuando}</span>
                </td>
                <td className="max-lg:hidden">{f.cuando}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="grid gap-x-8 gap-y-5 border-t-2 border-primary px-3 pb-4 pt-5 sm:px-6 md:max-lg:px-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-x-8">
        <div className="max-w-[46rem]">
          <div role="group" aria-label={`Medición del ${abierta.equipo}`} className="vb-js flex w-full border-2 border-primary bg-primary xl:w-fit">
            {(["antes", "despues"] as const).map((k) => {
              const si = listo === (k === "despues");
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={si}
                  onClick={() => setListo(k === "despues")}
                  className={`min-h-12 flex-1 cursor-pointer px-2 text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:px-3 xl:flex-none xl:px-5 ${si ? "bg-secondary text-primary" : "text-white hover:bg-white/15"}`}
                >
                  {abierta.botones[k]}
                </button>
              );
            })}
          </div>
          <div key={String(listo)} className="mx-auto mt-3 max-w-[29rem] max-sm:-mx-2.5 xl:max-w-none">
            <div className="hidden xl:block">
              <Espectro {...grafica} />
            </div>
            <div className="xl:hidden">
              <Espectro {...grafica} forma="alta" />
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[1.75rem]">
            {abierta.equipo}. <span className="font-semibold">{listo ? abierta.notaDespues : abierta.nota}</span>
          </h3>
          <div className="mt-2" aria-live="polite">
            <EscalaIso valor={suya} />
          </div>
          {/* las dos listas ocupan el mismo lugar: al cambiar, nada brinca */}
          <div className="mt-4 grid">
            {([abierta.puntos, abierta.puntosDespues] as const).map((puntos, i) => (
              <div key={i} className={`${PILA} ${listo === Boolean(i) ? "" : "invisible"}`}>
                <ul className="divide-y divide-primary/20 border-t border-primary/20 text-lg leading-snug">
                  {puntos.map((p) => (
                    <li key={p.fuerte} className={p.resalta ? "-mx-3 bg-secondary px-3 py-2.5 text-xl font-extrabold" : "py-2.5 lg:py-2"}>
                      <strong className="font-extrabold">{p.fuerte}</strong> {p.texto}
                    </li>
                  ))}
                </ul>
                {i === 1 && (
                  <p className="mt-2 flex items-center gap-2 border-t border-primary/20 pt-3 text-lg font-bold leading-snug">
                    <Sello clase="bien" className="h-7 w-7" />
                    {abierta.corregido}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
