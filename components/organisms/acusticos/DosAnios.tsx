"use client";

import type { CSSProperties } from "react";
import type { ServiceAcusticos } from "@/types/servicio";
import { recuerda, useRecuerdo } from "./memoria";
import css from "./acusticos.module.css";

/** De enero a enero: la prueba de este año y la del siguiente. */
const CASILLAS = Array.from({ length: 13 }, (_, k) => k);
const ENTRA = "text-lg font-extrabold leading-tight tracking-tight";
const DICE = "text-[1.45rem] font-extrabold leading-[1.05] tracking-tight lg:text-[1.75rem] lg:leading-[1.05]";

/**
 * El mismo año, vivido dos veces. Se mueve el mes en que cambia el equipo y se
 * ve cuánto tiempo se queda sin saberlo. El mes se escribe también en la hoja
 * de la junta.
 */
export default function DosAnios({ cambio }: { cambio: ServiceAcusticos["cambio"] }) {
  const { mes } = useRecuerdo();
  const { hoy, oye, meses } = cambio;
  const faltan = 13 - mes;
  const unidad = hoy.cuanto[faltan === 1 ? 0 : 1];
  const lee = cambio.lee.replaceAll("{mes}", meses[mes - 1]).replace("{cuanto}", `${faltan} ${unidad}`);
  return (
    <div className={`${css.anios} mt-5 grid gap-x-8 lg:mt-7 lg:grid-cols-[19rem_minmax(0,1fr)]`} style={{ "--mes": mes } as CSSProperties}>
      <label htmlFor="au-mes" className={`au-js ${ENTRA} lg:self-center lg:text-xl lg:leading-tight`}>{cambio.control}</label>
      <div className="relative z-[1] mt-1 h-19 lg:col-start-2">
        <p aria-hidden="true" className={`${css.mes} absolute top-0 whitespace-nowrap text-xl font-extrabold capitalize leading-none lg:text-2xl lg:leading-none`}>{meses[mes - 1]}</p>
        <input id="au-mes" type="range" min={2} max={12} step={1} value={mes} aria-valuetext={lee} onChange={(e) => recuerda({ mes: +e.target.value })} className={`${css.perilla} au-js`} />
      </div>

      <div className="flex items-end justify-between gap-x-4 max-lg:mt-1 lg:block lg:self-center">
        <p className={ENTRA}>{hoy.nombre}</p>
        <p className="flex items-center gap-2.5 lg:mt-1">
          <span className="text-[3.4rem] font-extrabold leading-[.85] tracking-[-.05em] tabular-nums lg:text-[5rem]">{faltan}</span>
          <span className={DICE}>{unidad} <span className="block">{hoy.dice}</span></span>
        </p>
      </div>
      <Anio mes={mes} meses={meses} prueba={cambio.prueba} />
      <p className="mt-1.5 text-base leading-snug lg:col-start-2 lg:text-lg">{hoy.texto}</p>

      <div className="mt-6 lg:self-center lg:pt-3">
        <p className={ENTRA}>{oye.nombre}</p>
        <p className={`${DICE} mt-0.5 text-balance`}>{oye.dice}</p>
      </div>
      <Anio mes={mes} meses={meses} prueba={cambio.prueba} aviso={oye.bandera} className="max-lg:mt-10 lg:mt-9" />
      <p className="mt-1.5 text-base leading-snug lg:col-start-2 lg:text-lg">{oye.texto.replace("{mes}", meses[mes - 1])}</p>
    </div>
  );
}

/** Un año en una barra con volumen. Sin aviso, desde el cambio queda tapado hasta la siguiente prueba; con aviso queda en blanco: falta lo que tú decidas, no quiere decir que se arregló. */
function Anio({ mes, meses, prueba, aviso, className = "" }: { mes: number; meses: string[]; prueba: string; aviso?: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <div className={css.barra} data-aviso={aviso ? "si" : undefined}>
        {CASILLAS.map((k) => {
          const estado = k === 0 || k === 12 ? "prueba" : k + 1 < mes ? "antes" : k + 1 === mes ? "cambia" : "despues";
          return (
            <span key={k} data-es={estado} className={css.casilla}>
              {(k === 0 || k === 12) && <span className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-sm font-extrabold max-xl:hidden ${k ? "right-2.5" : "left-2.5"}`}>{prueba}</span>}
            </span>
          );
        })}
      </div>
      {aviso && (
        <span className={`${css.bandera} text-base font-extrabold leading-none text-primary lg:text-lg lg:leading-none`} data-lado={mes > 7 ? "izquierda" : undefined}>
          <span>{aviso}</span>
        </span>
      )}
      <div className="mt-1.5 grid grid-cols-13 text-center text-sm font-bold uppercase leading-none text-gray-600">
        {CASILLAS.map((k) => <span key={k} className={k + 1 === mes ? "text-primary" : ""}>{meses[k % 12][0]}</span>)}
      </div>
    </div>
  );
}
