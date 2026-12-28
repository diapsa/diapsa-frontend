"use client";

import Link from "next/link";
import { useState } from "react";
import type { ServiceTermo } from "@/types/servicio";
import { Rango } from "../energia/controles";
import { Barra } from "./camara";
import { Columnas, Regla } from "./carga";
import Figura from "./estados";
import { FASES, PISO_ESCALA, TOPES, TOPE_INICIAL, aCarga, enRojo, medida, neta, type Accion } from "./paleta";
import Tablero from "./tablero";

const CARGA = 60;
const TEMPS = FASES.map((t) => aCarga(t, CARGA));
const M = medida(CARGA);
/** Las tres opiniones de la misma imagen, para saltar de una a otra. */
const VISTAS = [TOPE_INICIAL, 53, 95];
const ACCION = neta(M.dif) as Accion;
const ACCIONES: Accion[] = ["investiga", "programa", "repara"];
const BOTON = "min-h-13 cursor-pointer rounded-xs border-2 px-4 py-2 text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * El mismo tablero y las mismas temperaturas: quien lee mueve la escala y el
 * color cambia de opinión. Luego lo compara con su gemela y sale la decisión.
 */
export default function MueveEscala({ escala }: { escala: ServiceTermo["escala"] }) {
  const [i, setI] = useState(TOPES.indexOf(TOPE_INICIAL));
  const [sinColor, setSinColor] = useState(false);
  const [compara, setCompara] = useState(false);
  const tope = TOPES[i];
  const rojas = enRojo(TEMPS, tope);
  const mensaje = escala.mensajes[rojas > 1 ? "tres" : rojas ? "una" : "ninguna"];
  const con = (t: string, v = tope) => t.replace("{tope}", String(v));
  const capa = "tm-todo lg:col-start-1 lg:row-start-1";

  return (
    <div className="mt-6 items-stretch gap-x-10 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div data-despeja>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">
            <Tablero id="tm-e" tope={tope} carga={CARGA} sinColor={sinColor} numeros={sinColor || compara} marcas={compara} titulo={escala.alt} />
          </div>
          {/* la barra de color, con lo que vale cada extremo */}
          <div className="flex w-11 shrink-0 flex-col text-center text-[.9375rem] font-extrabold leading-tight tabular-nums lg:w-14 lg:text-lg">
            <span className="text-secondary">{tope} °C</span>
            <Barra id="tm-eb" sinColor={sinColor} className="my-1.5 min-h-0 w-full flex-1 border border-white" />
            <span>{PISO_ESCALA} °C</span>
          </div>
        </div>
        <div className="en-js mt-2">
          <label htmlFor="tm-escala" className="flex items-baseline justify-between gap-3 text-lg font-extrabold leading-tight tracking-tight lg:text-xl">
            {escala.control}
            <span className="text-base font-semibold tabular-nums">{con(escala.valor)}</span>
          </label>
          <Rango id="tm-escala" valor={i} min={0} max={TOPES.length - 1} mueve={setI} lee={con(escala.lee)} menos="Bajar el tope de la escala" mas="Subir el tope de la escala" />
        </div>
      </div>

      <div data-despeja className="flex flex-col max-lg:mt-2">
        <div className="lg:grid lg:flex-1">
          <div className={`${capa} flex flex-col justify-center ${compara ? "max-lg:hidden lg:invisible" : ""}`}>
            <p aria-live="polite" className="text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:text-[3.25rem]">{mensaje}</p>
            <p className="mt-1.5 text-lg font-semibold leading-snug text-secondary lg:mt-3 lg:text-[1.375rem] lg:leading-snug">{escala.fijo}</p>
            {/* sin tocar nada ya se entiende: tres veces el mismo tablero */}
            <div className="en-js mt-5 grid grid-cols-3 gap-3 max-lg:hidden">
              {VISTAS.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={v === tope}
                  aria-label={con(escala.valor, v)}
                  onClick={() => setI(TOPES.indexOf(v))}
                  className={`cursor-pointer border-[3px] text-center transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${v === tope ? "border-secondary bg-secondary text-primary" : "border-white/30 hover:border-white"}`}
                >
                  <Tablero id={`tm-v${v}`} tope={v} carga={CARGA} sinColor={sinColor} letras={false} />
                  <span className="block py-1 text-base font-bold leading-tight tabular-nums">{con(escala.valor, v)}</span>
                </button>
              ))}
            </div>
          </div>
          <div className={`${capa} flex flex-col justify-center bg-white p-4 text-primary max-lg:mt-2 max-sm:p-3 lg:px-6 lg:py-3 ${compara ? "" : "max-lg:hidden lg:invisible"}`}>
            <div className="grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-x-5 sm:grid">
              <div>
                <p className="text-[1.5rem] font-extrabold leading-[1.05] tracking-tight lg:text-[2rem]">
                  {M.dif.toFixed(1)} °C <span className="text-lg sm:block lg:text-xl">{escala.resultado}</span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight lg:text-xl">
                  <Figura cual={ACCION} className="h-8 w-8" />
                  {escala.rangos[ACCION][1]}
                </p>
              </div>
              <div className="max-sm:hidden">
                <Columnas este={M.floja} gemelo={M.sana} dif={M.dif} escala={{ piso: PISO_ESCALA, tope: 52 }} pinta={{ piso: PISO_ESCALA, tope }} nombres={escala.nombres} />
              </div>
            </div>
            <div className="mt-2">
              <Regla dif={M.dif} />
            </div>
            <ul className="mt-1 border-t border-primary/20">
              {ACCIONES.map((a) => (
                <li key={a} className={`flex items-center gap-2.5 max-sm:gap-2 max-sm:tracking-tight border-b border-primary/20 px-1.5 py-1.5 text-base lg:py-1 leading-tight ${a === ACCION ? "bg-[#ffe6b8] font-extrabold" : ""}`}>
                  <Figura cual={a} className="h-6 w-6" />
                  <span className="w-[6.6rem] shrink-0 max-sm:w-[6.1rem] whitespace-nowrap">{escala.rangos[a][0]}</span>
                  {escala.rangos[a][1]}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm leading-snug">
              {escala.pie}{" "}
              <Link href={escala.enlace.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-primary">
                {escala.enlace.texto}
              </Link>
            </p>
          </div>
        </div>
        <div className="en-js mt-3 grid grid-cols-[2fr_3fr] gap-2 lg:mt-4">
          <button type="button" aria-pressed={sinColor} onClick={() => setSinColor(!sinColor)} className={`${BOTON} border-white hover:bg-white hover:text-primary`}>
            {sinColor ? escala.botones.pon : escala.botones.quita}
          </button>
          <button type="button" onClick={() => setCompara(!compara)} className={`${BOTON} ${compara ? "border-white hover:bg-white hover:text-primary" : "border-secondary bg-secondary text-primary hover:border-white hover:bg-white"}`}>
            {compara ? escala.botones.regresa : escala.botones.compara}
          </button>
        </div>
      </div>
    </div>
  );
}
