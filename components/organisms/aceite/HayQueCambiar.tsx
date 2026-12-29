"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ClaveAceite, ServiceAceite } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { ponNota } from "./memoria";

/**
 * HayQueCambiar
 * Quien lee toca lo que cree que trae su aceite: cambian el frasco, su etiqueta
 * y la respuesta. Las ocho respuestas van en la misma celda, así manda la más
 * alta y nada brinca. En celular el frasco y la respuesta van lado a lado,
 * justo debajo de los botones. Al formulario solo pasa lo que se tocó.
 */
export default function HayQueCambiar({ frasco, dibujos }: { frasco: ServiceAceite["frasco"]; dibujos: Record<ClaveAceite, ReactNode> }) {
  const { lista } = frasco;
  const [id, setId] = useState<ClaveAceite>(lista[0].id);
  return (
    <section id="frasco" className="w-full scroll-mt-16 bg-white py-9 lg:py-8 text-primary max-lg:[&_h2]:text-balance" aria-labelledby="ac-frasco">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ac-frasco" titulo={frasco.titulo} resalte={frasco.resalte} />
        <p className="ac-js mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{frasco.texto}</p>
        <div className="ac-caja mt-4 lg:mt-5 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-5">
          <div data-despeja role="group" aria-labelledby="ac-frasco" className="ac-js grid grid-cols-2 gap-2 sm:max-lg:grid-cols-4 lg:grid-cols-1 lg:grid-rows-8">
            {lista.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === id}
                aria-controls="ac-respuesta"
                onClick={() => {
                  setId(f.id);
                  ponNota(f.nota);
                }}
                className={`min-h-12 cursor-pointer rounded-xs border-2 px-2 text-base font-extrabold leading-[1.1] tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-4 lg:text-left lg:text-[1.0625rem] ${f.id === id ? "border-secondary bg-secondary" : "border-primary hover:bg-primary hover:text-white"}`}
              >
                {f.nombre}
              </button>
            ))}
          </div>

          <div className="ac-marco mt-3 grid grid-cols-[42%_minmax(0,1fr)] grid-rows-[auto_1fr] lg:mt-0 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
            <div data-despeja className="ac-frasco col-start-1 row-start-1 flex flex-col justify-end overflow-hidden bg-[#e8f1f8] lg:row-end-3">
              <div key={id} className="max-lg:-mx-[9%] lg:mx-auto lg:w-full lg:max-w-[22.25rem]">
                {dibujos[id]}
              </div>
              <p className="px-5 pb-2.5 pt-0.5 text-balance text-sm leading-snug max-lg:hidden">{frasco.rotulo}</p>
            </div>
            <div data-despeja id="ac-respuesta" aria-live="polite" className="ac-respuestas col-span-full col-start-1 row-span-2 row-start-1 grid grid-cols-subgrid grid-rows-subgrid">
              {lista.map((f) => (
                <div key={f.id} className={`ac-caso col-span-full col-start-1 row-span-2 row-start-1 grid grid-cols-subgrid grid-rows-subgrid ${f.id === id ? "" : "invisible"}`}>
                  <h3 className="ac-cual sr-only">{f.nombre}</h3>
                  <p className="col-start-2 row-start-1 flex items-center bg-primary px-4 py-4 text-[clamp(1.6rem,8vw,2rem)] font-extrabold leading-[1.04] tracking-[-.035em] text-white sm:text-5xl lg:min-h-[10.25rem] lg:px-8 lg:py-5 lg:text-[clamp(2.75rem,4.2vw,3.625rem)] lg:leading-none">
                    <span className="block text-balance">
                      {/* el sí o el no, solo en su renglón; si lo que sigue es largo, corre junto */}
                      {f.cambia.split(/(?<=^(?:No|No basta|Sí)[.,]) /).map((d, i, partes) => (
                        <span key={d} className={`${(partes[1]?.length ?? 0) > 18 ? "" : "block text-balance"} ${partes.length > 1 && i === 0 ? "text-secondary" : ""}`}>{d} </span>
                      ))}
                    </span>
                  </p>
                  <dl className="col-span-full row-start-2 flex flex-col gap-y-3 border-2 border-primary px-4 py-4 lg:col-span-1 lg:col-start-2 lg:justify-center lg:gap-y-4 lg:px-8 lg:py-5">
                    {([[frasco.aceite, f.aceite], [frasco.equipo, f.equipo]] as const).map(([donde, dice]) => (
                      <div key={donde}>
                        <dt className="text-base font-bold leading-tight text-secondary-dark">{donde}</dt>
                        <dd className="mt-0.5 text-pretty text-lg font-medium leading-snug lg:mt-1 lg:text-xl lg:leading-snug">{dice}</dd>
                      </div>
                    ))}
                    {f.enlace && (
                      <div>
                        <dt className="sr-only">{f.nombre}</dt>
                        <dd className="-mb-2.5 -mt-3">
                          <Link href={f.enlace.href} prefetch={false} className="inline-flex min-h-11 items-center text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                            {f.enlace.texto}
                          </Link>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-2 text-sm leading-snug text-gray-600 lg:hidden">{frasco.rotulo}</p>
        <div className="mt-4 flex items-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:items-stretch lg:mt-5">
          <a
            href="#contacto"
            className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {frasco.boton}
          </a>
          <p className="text-base leading-snug">{frasco.confirma}</p>
        </div>
      </div>
    </section>
  );
}
