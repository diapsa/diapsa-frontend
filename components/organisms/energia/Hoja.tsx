"use client";

import { useState } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import { mes } from "./calculos";
import Figura from "./figuras";
import { useRecibo } from "./memoria";
import { Regla } from "./Medidores";
import Recibo, { Semana } from "./Recibo";

/** El informe junto a lo que decía el recibo. Al corregir el primer punto cambian la semana, su renglón y la lista. */
export default function Hoja({ informe }: { informe: ServiceEnergia["informe"] }) {
  const [listo, setListo] = useState(false);
  const { planta } = useRecibo();
  const { filas, columnas, provoca, corrige, compra } = informe;
  const fp = mes(listo ? 0 : 30).fp;
  const rotulo = "text-base font-semibold leading-tight text-gray-600";
  return (
    <div data-despeja className="mt-4 border-t-8 border-primary bg-white shadow-[0_18px_40px_-24px_rgb(0_46_70/.55)] max-sm:-mx-3">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 pb-3 pt-3.5 lg:px-6">
        <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">
          {informe.hoja} <span className="block text-base font-semibold tracking-normal text-gray-600">{informe.planta}</span>
        </h3>
        <div role="group" aria-label={informe.hoja} className="en-js flex border-2 border-primary max-sm:w-full">
          {(["antes", "despues"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={listo === (k === "despues")}
              onClick={() => setListo(k === "despues")}
              className={`min-h-11 flex-1 cursor-pointer px-2 text-[.9375rem] font-bold leading-tight tracking-tight transition-colors sm:text-base focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary whitespace-nowrap sm:px-5 ${listo === (k === "despues") ? "bg-secondary text-primary" : "bg-primary text-white hover:bg-primary/85"}`}
            >
              {informe.botones[k]}
            </button>
          ))}
        </div>
      </div>

      {planta === "media" && <p className="mx-4 mb-3 border-l-4 border-secondary pl-3 text-base leading-snug lg:mx-6">{informe.menos}</p>}

      <div className="gap-x-8 lg:grid lg:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)] lg:px-6">
        <div className="px-4 max-lg:pb-3 lg:px-0">
          <div className="max-lg:mx-auto max-lg:max-w-[26rem]">
            <p className={`${rotulo} flex items-baseline justify-between bg-[#ffe3b0] px-3 py-2 text-primary lg:bg-transparent lg:p-0 lg:text-gray-600`}>
              {listo ? informe.reciboDespues : informe.recibo} <strong className="text-2xl font-extrabold leading-none tracking-tight tabular-nums lg:hidden">{fp.toFixed(3)}</strong>
            </p>
            <div className="max-lg:hidden">
              <Recibo fp={fp} decimales={3} forma="tira" titulo={`${listo ? informe.reciboDespues : informe.recibo}: factor de potencia ${fp.toFixed(3)}`} />
            </div>
            <p className={`mb-1.5 mt-2 flex lg:mt-1 items-center justify-between gap-3 ${rotulo}`}>
              {informe.semana}
              <span className={`flex items-center gap-1.5 text-[.9375rem] text-primary ${listo ? "invisible" : ""}`}>
                <span className="h-3.5 w-3.5 border border-primary bg-[repeating-linear-gradient(45deg,var(--secondary)_0_3px,#9a6a1c_3px_5px)]" aria-hidden="true" />
                {informe.noche}
              </span>
            </p>
            <Semana corregida={listo} forma="chica" titulo={listo ? "Los siete días, de día y de noche, dentro del rango" : "Siete días: de día, dentro del rango; las siete noches, fuera"} />
          </div>
        </div>
        <table className="w-full self-start text-left text-base leading-tight lg:text-[1.0625rem]">
          <thead className="max-lg:sr-only">
            <tr>
              {columnas.map((c) => (
                <th key={c} scope="col" className="pb-1.5 pr-4 text-base first:pl-2 font-semibold text-gray-600">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody aria-live="polite">
            {filas.map((f) => {
              const v = listo && f.despues ? f.despues : f;
              const bien = f.desde ? v.valor >= f.vara : v.valor <= f.vara;
              return (
                <tr key={f.que} className={`border-t border-primary/20 transition-colors max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-3 max-lg:px-4 max-lg:py-2.5 lg:h-[4.4rem] ${f.despues ? (listo ? "bg-[#e2f2e6]" : "bg-[#fff1d6]") : ""}`}>
                  <th scope="row" className="font-extrabold max-lg:contents lg:w-[29%] lg:py-1.5 lg:pl-2 lg:pr-4 xl:w-[33%]">
                    <span className="max-lg:row-start-1 max-lg:py-0.5 lg:block">{f.que}</span> <span className="block text-[.9375rem] font-medium text-gray-700 max-lg:col-start-1 max-lg:row-start-2 max-lg:pt-0.5">{f.donde}</span>
                  </th>
                  <td className="max-lg:col-span-2 max-lg:row-start-3 max-lg:flex max-lg:items-center max-lg:gap-3 max-lg:pt-0.5 lg:pr-6">
                    <span className="flex flex-wrap items-baseline gap-x-2 max-lg:w-[4.4rem] max-lg:shrink-0">
                      <strong className="text-xl font-extrabold tabular-nums lg:text-2xl">{v.salio}</strong>
                    </span>
                    <span className="block w-full lg:max-w-[13rem]">
                      <Regla valor={v.valor} max={f.max} vara={f.vara} sentido={f.desde ? "desde" : "hasta"} />
                    </span>
                  </td>
                  <td className="max-lg:col-start-2 max-lg:row-start-2 max-lg:pt-0.5 max-lg:text-right max-lg:text-[.9375rem] lg:w-[18%] lg:pr-4">
                    {!f.referencia && <span className="lg:hidden">{columnas[2]}: </span>}
                    {f.pide}
                  </td>
                  <td className="font-bold max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end lg:w-[20%]">
                    <span className="flex items-center gap-2">
                      <Figura estado={bien ? "bien" : "mal"} className="h-7 w-7" />
                      {v.estado}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="gap-x-8 border-t-2 border-primary text-base leading-snug max-lg:grid max-lg:grid-cols-2 lg:mt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_minmax(0,1fr)] lg:pl-6 lg:text-[1.0625rem] lg:leading-snug">
        <div className="py-3 pl-4 pr-3 max-lg:row-start-2 lg:px-0">
          <p className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{provoca.titulo}</p>
          <p className="mt-1">{provoca.texto}</p>
        </div>
        <div className="px-4 py-3 max-lg:col-span-2 max-lg:border-b max-lg:border-primary/20 lg:px-0">
          <p className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{corrige.titulo}</p>
          <ol className="mt-1 space-y-0.5">
            {corrige.lista.map((c, i) => (
              <li key={c.fuerte} className="flex gap-2.5">
                {listo && c.hecho ? <Figura estado="bien" className="h-6 w-6" /> : <span className="w-6 shrink-0 text-center font-extrabold text-secondary-dark">{i + 1}</span>}
                <span>
                  <strong className="font-extrabold">{c.fuerte}</strong> {listo && c.hecho ? `${c.hecho}.` : c.texto}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="bg-secondary px-4 py-3 max-lg:row-start-2 lg:px-6">
          <p className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{compra.titulo}</p>
          <p className="mt-1 font-medium">{compra.texto}</p>
        </div>
      </div>
    </div>
  );
}
