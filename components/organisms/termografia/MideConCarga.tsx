"use client";

import { useState } from "react";
import type { ServiceTermo } from "@/types/servicio";
import { Barra } from "./camara";
import { BarrasCarga, Medidor } from "./carga";
import Figura from "./estados";
import { CARGAS, CARGA_MINIMA, PISO_ESCALA, medida, neta, type Carga } from "./paleta";
import Tablero from "./tablero";

const TOPE = 80;
const que = (c: Carga) => (c < CARGA_MINIMA ? "baja" : neta(medida(c).dif) === "repara" ? "repara" : "programa");

/** La misma conexión floja a cinco cargas. La escala no se mueve: lo que cambia es el calor. */
export default function MideConCarga({ carga: t }: { carga: ServiceTermo["carga"] }) {
  const [carga, setCarga] = useState<Carga>(25);
  const m = medida(carga);
  const clave = que(carga);
  const [fuerte, sigue] = t.decisiones[clave];

  return (
    <div className="mt-4 items-center gap-x-10 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <div data-despeja className="lg:col-start-2 lg:row-start-1">
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">
            <Tablero id="tm-c" tope={TOPE} carga={carga} numeros marcas contorno titulo={`Tablero al ${carga} % de carga: A y C a ${m.sana.toFixed(1)} °C, B a ${m.floja.toFixed(1)} °C`} />
          </div>
          <div className="flex w-11 shrink-0 flex-col text-center text-[.9375rem] font-extrabold leading-tight tabular-nums lg:w-14 lg:text-lg">
            <span>{TOPE} °C</span>
            <Barra id="tm-cbr" className="my-1.5 min-h-0 w-full flex-1 border border-primary" />
            <span>{PISO_ESCALA} °C</span>
          </div>
        </div>
        <p className="mt-1.5 text-sm font-semibold leading-snug lg:text-base">{t.escala.replace("{piso}", String(PISO_ESCALA)).replace("{tope}", String(TOPE))}</p>
      </div>
      <div className="max-lg:mt-3">
        <p id="tm-carga-p" className="text-lg font-extrabold leading-tight tracking-tight lg:text-2xl">{t.control}</p>
        <div role="group" aria-labelledby="tm-carga-p" className="en-js mt-2 grid grid-cols-5 border-2 border-primary bg-white">
          {CARGAS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === carga}
              onClick={() => setCarga(c)}
              className={`min-h-13 cursor-pointer text-base font-extrabold tabular-nums tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary lg:text-xl ${c === carga ? "bg-secondary" : "hover:bg-[#ffe6b8]"}`}
            >
              {c} %
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-4 lg:mt-5 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-6">
          <Medidor id="tm-cm" carga={carga} />
          <div aria-live="polite" className="lg:min-h-[7.5rem]">
            <p className="text-[2.25rem] font-extrabold leading-none tracking-[-.04em] tabular-nums lg:text-[3.5rem]">
              {m.dif.toFixed(1)} °C <span className="inline-block text-base font-bold tracking-normal lg:text-xl">{t.diferencia}</span>
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">
              {clave !== "baja" && <Figura cual={clave} className="h-7 w-7 lg:h-9 lg:w-9" />}
              <span>
                {fuerte} {sigue && <span className="block text-base font-semibold tracking-normal lg:text-lg">{sigue}</span>}
              </span>
            </p>
          </div>
        </div>
        <figure className="mt-3 max-w-[30rem] lg:mt-2 lg:max-w-[27rem]">
          <figcaption className="text-base font-bold leading-tight">{t.barras}</figcaption>
          <BarrasCarga id="tm-cb" actual={carga} titulo={CARGAS.map((c) => `Al ${c} %, ${medida(c).dif.toFixed(1)} °C`).join(". ")} />
        </figure>
      </div>
    </div>
  );
}
