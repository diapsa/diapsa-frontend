"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import datos from "@/data/deteccion-gas.json";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import { decide, type Base, type Eleccion } from "./decide";
import Linea from "./Linea";
import { elige, useEleccion } from "./memoria";
import css from "./gas.module.css";

const { toca } = datos;
/** La más larga: de aquí sale el alto, para que al tocar nada brinque. */
const LARGA: Eleccion = { base: "sin", punto: true };

const Casilla = ({ esta }: { esta: boolean }) => (
  <svg viewBox="0 0 26 26" className="h-6 w-6 shrink-0 lg:h-7 lg:w-7" aria-hidden="true">
    <rect x="1.6" y="1.6" width="22.8" height="22.8" rx="3" fill={esta ? "var(--secondary)" : "#fff"} stroke={esta ? "var(--secondary)" : "currentColor"} strokeWidth="2.4" />
    {esta && <path d="M6.6 13.6L11.2 18.2L19.6 8.4" fill="none" stroke="#002e46" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

function Opcion({ dice: [fuerte, sigue], esta, alTocar, ancha }: { dice: string[]; esta: boolean; alTocar: () => void; ancha?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={esta}
      onClick={alTocar}
      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xs border-2 border-primary px-3 py-2 text-left text-base leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-3.5 lg:text-lg lg:leading-tight ${ancha ? "sm:col-span-2" : ""} ${esta ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
    >
      <Casilla esta={esta} />
      <span>
        <strong className="block text-balance font-extrabold">{fuerte}</strong> {sigue}
      </span>
    </button>
  );
}

/** Lo que contesta la página: el año dibujado, lo que toca y sus salvedades. `molde` solo aparta el lugar. */
function Respuesta({ eleccion, molde }: { eleccion: Eleccion; molde?: boolean }) {
  const r = decide(eleccion);
  /* con menos que decir, la respuesta se dice más grande */
  const breve = !(r.vigila && eleccion.base);
  return (
    <div className={`col-start-1 row-start-1 flex flex-col px-3.5 py-4 lg:px-7 lg:py-5 ${molde ? "invisible max-lg:hidden" : ""}`} aria-hidden={molde || undefined} aria-live={molde ? undefined : "polite"}>
      <Linea base={eleccion.base} punto={eleccion.punto} alt={r.alt} />
      {eleccion.base && <p className="mt-1.5 text-sm leading-tight">{toca.linea.nota}</p>}
      <div key={r.clave} className={`${molde ? "" : css.entra} mt-3 flex flex-1 flex-col ${breve ? "lg:mt-7" : "lg:mt-4"}`}>
        <p className={`text-balance text-[1.75rem] font-extrabold leading-[1.06] tracking-[-.03em] ${breve ? "lg:text-[2.375rem] lg:leading-[1.05] xl:text-[3.25rem] xl:leading-[1.02]" : "lg:text-[2rem] lg:leading-[1.05] xl:text-[2.375rem] xl:leading-[1.04]"}`}>{NBSP(r.grande)}</p>
        <div className={`mb-4 mt-2 space-y-2 text-pretty text-lg leading-snug ${breve ? "lg:mb-6 lg:mt-3.5 xl:text-xl xl:leading-snug" : "lg:mt-2.5"}`}>
          {r.texto && <p>{NBSP(r.texto)}</p>}
          {r.vigila && <p>{NBSP(r.vigila)}</p>}
          {r.salvedad && <p className="text-base leading-snug">{NBSP(r.salvedad)}</p>}
        </div>
        <a href="#contacto" tabIndex={molde ? -1 : undefined} className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:self-start">
          {r.boton}
        </a>
      </div>
    </div>
  );
}

/** Quien lee toca cómo es lo suyo y la página le dice si le tocan rondas, le basta una visita o conviene vigilar. */
export default function Toca({ clientes, children }: { clientes: ReactNode; children: ReactNode }) {
  const e = useEleccion();
  return (
    <section id="toca" aria-labelledby="fg-toca" className="w-full scroll-mt-16 bg-white py-8 text-primary lg:pb-8 lg:pt-9">
      <span id="monitoreo-en-linea" className="block scroll-mt-20" />
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="fg-toca" titulo={toca.titulo} resalte={toca.resalte} />
        <p className="fg-js mt-1.5 text-lg leading-snug lg:mt-2 lg:text-xl lg:leading-snug">{toca.texto}</p>
        <div className="fg-js mt-3.5 grid gap-x-6 gap-y-3 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
          <div data-despeja role="group" aria-label={toca.grupo} className="grid gap-2 max-lg:-mx-2 sm:grid-cols-2 lg:auto-rows-fr lg:gap-3">
            {toca.opciones.map((o) => (
              <Opcion key={o.id} dice={o.boton} esta={e.base === o.id} alTocar={() => elige({ ...e, base: e.base === o.id ? undefined : (o.id as Base) })} />
            ))}
            <Opcion ancha dice={toca.punto.boton} esta={e.punto} alTocar={() => elige({ ...e, punto: !e.punto })} />
          </div>
          <div data-despeja className="grid border-2 border-primary bg-[#dfe9f0] max-lg:-mx-2">
            <Respuesta eleccion={LARGA} molde />
            <Respuesta eleccion={e} />
          </div>
        </div>
        <noscript>{children}</noscript>
        <p className="mt-5 text-lg leading-snug lg:text-xl lg:leading-snug">
          <Link href={toca.guia.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {toca.guia.texto}
          </Link>
        </p>
        {clientes}
      </div>
    </section>
  );
}
