"use client";

import Link from "next/link";
import { useState } from "react";
import type { ClaveEquipoTermo, EquipoTermo, ServiceTermo } from "@/types/servicio";
import Equipo, { EquipoChico } from "./equipos";
import { recuerda } from "./memoria";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** El renglón, con su enlace donde dice {liga}. */
function Texto({ texto, liga }: { texto: string; liga: EquipoTermo["liga"] }) {
  const [antes, despues] = texto.split("{liga}");
  if (despues === undefined || !liga) return texto;
  return (
    <>
      {antes}
      <Link href={liga.href} prefetch={false} className={LIGA}>
        {liga.texto}
      </Link>
      {despues}
    </>
  );
}

/** Se toca un equipo y la cámara enseña a los dos que se comparan. Las seis fichas van siempre en el HTML. */
export default function EligeEquipo({ equipos }: { equipos: ServiceTermo["equipos"] }) {
  const { lista, renglones } = equipos;
  const [id, setId] = useState<ClaveEquipoTermo>("tablero");
  const actual = lista.find((e) => e.id === id) ?? lista[0];

  return (
    <div className="tm-elige mt-4 items-start gap-x-7 lg:mt-5 lg:grid lg:grid-cols-[15rem_minmax(0,1.24fr)_minmax(0,1fr)] xl:grid-cols-[18.5rem_minmax(0,1.24fr)_minmax(0,1fr)]">
      <div role="group" aria-label={equipos.titulo} className="en-js grid grid-cols-3 gap-1.5 max-[379px]:grid-cols-[1fr_1fr_1.16fr] lg:grid-cols-2 lg:gap-2.5">
        {lista.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={e.id === id}
            aria-controls="tm-equipo"
            onClick={() => setId(e.id)}
            className={`flex cursor-pointer flex-col overflow-hidden rounded-xs border-[3px] text-left transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${e.id === id ? "border-secondary bg-secondary text-primary" : "border-white/25 bg-white/5 hover:border-white"}`}
          >
            <span className="block w-full max-lg:h-14 max-lg:overflow-hidden sm:max-lg:h-28">
              <EquipoChico cual={e.id} id={`tm-q${e.id}`} />
            </span>
            <span className="flex flex-1 items-center px-1 py-1.5 text-sm font-extrabold leading-[1.1] tracking-tighter max-[379px]:tracking-[-.06em] sm:px-1.5 xl:px-2.5 xl:text-base xl:leading-tight xl:tracking-tight">{e.boton}</span>
          </button>
        ))}
      </div>

      <figure id="tm-equipo" data-despeja className="max-lg:mt-2.5">
        <Equipo key={id} cual={id} id="tm-g" este={equipos.este} gemelo={equipos.gemelo} titulo={`${actual.nombre}. ${actual.ve}`} />
        <figcaption className="mt-1 text-sm leading-snug text-white/80">{equipos.rotulo}</figcaption>
      </figure>

      <div aria-live="polite" data-despeja className="tm-fichas max-lg:mt-2 lg:grid">
        {lista.map((e) => (
          <div key={e.id} className={`tm-todo lg:col-start-1 lg:row-start-1 ${e.id === id ? "" : "max-lg:hidden lg:invisible"}`}>
            <h3 className="text-[1.375rem] font-extrabold leading-tight tracking-tight text-secondary lg:text-[1.625rem] lg:leading-tight">{e.nombre}</h3>
            {e.frio && <p className="mt-1 inline-block bg-white px-2 py-0.5 text-base font-extrabold leading-snug text-primary">{equipos.frio}</p>}
            <dl className="mt-2">
              {(["ve", "es", "confirma", "no"] as const).map((k) => (
                <div key={k} className="grid grid-cols-[6.2rem_minmax(0,1fr)] gap-x-3 border-t border-white/25 py-2 text-base leading-snug lg:grid-cols-[6.6rem_minmax(0,1fr)] lg:py-2.5 lg:text-[1.0625rem] lg:leading-snug">
                  <dt className="font-extrabold">{renglones[k]}</dt>
                  <dd>
                    <Texto texto={e[k]} liga={e.liga} />
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href="#contacto"
              onClick={() => recuerda({ equipo: e.nombre.charAt(0).toLowerCase() + e.nombre.slice(1) })}
              className="mt-2 inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-6 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:w-full"
            >
              {equipos.boton}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
