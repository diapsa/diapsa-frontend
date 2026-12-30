"use client";

import { useState } from "react";
import type { ClaveTablero, ServiceArcoElectrico } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { claveEscena, type Escenas } from "./claves";
import { Cerrado } from "./Gabinetes";
import { ponNota } from "./memoria";
import { Junto } from "./piezas";

type Datos = ServiceArcoElectrico["tableros"];

/** En el botón de celular, cada gabinete recortado a su ancho para dejarle lugar al nombre. */
const CAJA: Record<ClaveTablero, string> = { principal: "48 -4 112 116", distribucion: "60 -4 84 116", motores: "24 -4 160 116", contactos: "66 -4 66 116", transformador: "30 -4 152 116" };

/** La planta: cinco gabinetes que por fuera no dicen nada, y son los botones. En celular, cada uno junto a su nombre. */
function Planta({ lista, id, alTocar }: { lista: Datos["lista"]; id: ClaveTablero; alTocar: (id: ClaveTablero) => void }) {
  return (
    <div data-despeja role="group" aria-labelledby="ar-tableros" className="ar-js mt-4 grid grid-cols-2 gap-2 lg:mt-5 lg:grid-cols-[1fr_1fr_1fr_1fr_1.12fr] lg:gap-0 lg:bg-[#e8f1f8]">
      {lista.map((t, i) => {
        const sola = i === lista.length - 1;
        const elegida = t.id === id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={elegida}
            aria-controls="ar-respuesta"
            onClick={() => alTocar(t.id)}
            className={`group relative flex cursor-pointer flex-col justify-end text-base font-extrabold leading-[1.1] tracking-tight transition-colors focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:min-h-15 max-lg:flex-row max-lg:items-center max-lg:justify-start max-lg:gap-1.5 max-lg:rounded-xs max-lg:border-2 max-lg:px-1.5 max-lg:py-1 lg:text-[1.0625rem] lg:focus-visible:-outline-offset-3 ${sola ? "max-lg:col-span-2 max-lg:justify-center lg:border-l-2 lg:border-dashed lg:border-primary/60" : ""} ${elegida ? "max-lg:border-secondary max-lg:bg-secondary lg:bg-[#fde3b0]" : "max-lg:border-primary lg:hover:bg-white"}`}
          >
            {/* el cable que los une; al de otra planta no llega */}
            {!sola && <span aria-hidden="true" className={`absolute top-3.5 h-1 bg-primary max-lg:hidden ${i === 0 ? "left-1/2 right-0" : i === lista.length - 2 ? "left-0 right-1/2" : "inset-x-0"}`} />}
            <span aria-hidden="true" className="w-full px-3 pt-7 max-lg:hidden">
              <Cerrado id={t.id} cable={!sola} className="mx-auto h-[5.25rem] w-auto overflow-visible" />
            </span>
            <Cerrado id={t.id} caja={CAJA[t.id]} className="h-10 w-auto shrink-0 lg:hidden" />
            <span className={`flex items-center max-lg:text-left lg:w-full lg:justify-center lg:text-balance lg:text-center lg:h-[3.625rem] lg:border-t-[6px] lg:border-primary lg:px-2 lg:py-1.5 ${elegida ? "lg:bg-secondary" : ""}`}>{t.nombre}</span>
          </button>
        );
      })}
    </div>
  );
}

/** El interruptor de "más rápido". Solo sale donde el ajuste cambia la ropa. */
function Ajuste({ textos, puesto, alCambiar }: { textos: Datos; puesto: boolean; alCambiar: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={puesto}
      aria-controls="ar-respuesta"
      onClick={alCambiar}
      className="flex min-h-16 w-full cursor-pointer items-center gap-3.5 text-left text-lg font-extrabold leading-[1.12] tracking-tight focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:text-xl lg:leading-[1.12]"
    >
      <span aria-hidden="true" className={`relative h-10 w-[4.75rem] shrink-0 rounded-full border-2 border-primary text-base transition-colors motion-reduce:transition-none ${puesto ? "bg-secondary" : "bg-white"}`}>
        <span className={`absolute inset-y-0 flex items-center ${puesto ? "left-3" : "right-3"}`}>{textos.ajusteEstado[puesto ? 1 : 0]}</span>
        <span className={`absolute left-1 top-1 h-7 w-7 rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none ${puesto ? "translate-x-9" : ""}`} />
      </span>
      {textos.ajuste}
    </button>
  );
}

/**
 * ConQueSeAbre
 * Quien lee toca un tablero y ve cómo se viste quien lo abre, desde dónde y,
 * si trae mucha energía, qué pasa cuando la protección dispara más rápido. Las
 * siete respuestas van en la misma celda, así manda la más alta y nada brinca.
 * El interruptor va pegado al dibujo, para ver cambiar a la persona al moverlo. Al formulario solo pasa el tablero que se tocó.
 */
export default function ConQueSeAbre({ tableros, escenas }: { tableros: Datos; escenas: Escenas }) {
  const { lista, primero } = tableros;
  const [id, setId] = useState<ClaveTablero>(lista[0].id);
  const [puesto, setPuesto] = useState(false);
  const vista = lista.find((t) => t.id === id) ?? lista[0];
  const clave = claveEscena(id, puesto);

  const tocar = (nuevo: ClaveTablero) => {
    setId(nuevo);
    setPuesto(false);
    ponNota((lista.find((t) => t.id === nuevo) ?? lista[0]).normal.nota);
  };
  const ajustar = () => {
    if (!vista.rapida) return;
    ponNota((puesto ? vista.normal : vista.rapida).nota);
    setPuesto(!puesto);
  };

  return (
    <section id="tableros" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-8 max-lg:[&_h2]:text-balance" aria-labelledby="ar-tableros">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="items-end justify-between gap-x-6 lg:flex">
          <div className="shrink-0">
            <Titulo id="ar-tableros" titulo={tableros.titulo} resalte={tableros.resalte} />
            <p className="ar-js mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{tableros.texto}</p>
          </div>
          <p data-despeja className="border-l-4 border-secondary pl-3.5 text-lg leading-snug max-lg:mt-3 lg:max-w-[21rem] lg:text-[1.0625rem] lg:leading-[1.3]">
            <strong className="block whitespace-nowrap text-xl font-extrabold leading-tight tracking-tight lg:text-[1.375rem] lg:leading-tight">{primero.fuerte}</strong> {primero.texto}
          </p>
        </div>

        <Planta lista={lista} id={id} alTocar={tocar} />

        <p data-despeja className="mt-3 text-base font-bold leading-snug lg:hidden">{tableros.rotulo}</p>
        {/* de arriba abajo: la respuesta, el interruptor y el detalle. En computadora el dibujo va a un lado; en celular, bajo la respuesta */}
        <div data-despeja className="ar-marco mt-2 grid grid-cols-1 grid-rows-[repeat(4,auto)] lg:mt-0 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] xl:grid-cols-[minmax(0,32rem)_minmax(0,1fr)]">
          <div className="ar-escena relative z-10 col-start-1 row-start-2 flex flex-col overflow-hidden bg-[#e8f1f8] max-lg:border-x-2 max-lg:border-primary lg:row-span-3 lg:row-start-1 lg:justify-end">
            <div key={clave} className={`lg:my-auto max-lg:w-[max(110%,22.7rem)] max-lg:shrink-0 sm:max-lg:w-[36rem] sm:max-lg:self-center ${vista.normal.viste === "noSeAbre" && !puesto ? "max-sm:self-end" : "max-sm:-ml-1.5 max-sm:self-start"}`}>
              {escenas[clave]}
            </div>
            <p className="bg-[#e8f1f8] px-5 pb-3 text-base font-bold leading-snug max-lg:hidden">{tableros.rotulo}</p>
          </div>

          <div id="ar-respuesta" aria-live="polite" className="ar-respuestas col-start-1 row-span-4 row-start-1 grid grid-cols-subgrid grid-rows-subgrid lg:col-start-2 lg:row-span-3 lg:row-start-1">
            {lista.flatMap((t) =>
              ([["", t.normal], [` ${tableros.masRapida}`, t.rapida]] as const).map(([mas, e]) => {
                if (!e) return null;
                const activa = clave === claveEscena(t.id, !!mas);
                return (
                  <div key={t.id + mas} className={`ar-caso col-start-1 row-span-4 row-start-1 grid grid-cols-subgrid grid-rows-subgrid lg:row-span-3 lg:row-start-1 ${activa ? "" : "invisible max-lg:hidden"}`}>
                    <h3 className="ar-cual sr-only">{t.nombre + mas}</h3>
                    <p className="row-start-1 flex min-h-[5.5rem] items-center bg-primary px-4 py-3 text-[clamp(1.75rem,8.4vw,2.25rem)] font-extrabold leading-[1.04] tracking-[-.035em] text-white sm:text-5xl lg:min-h-[7.25rem] lg:px-8 lg:text-[clamp(2.5rem,3.7vw,3.375rem)] lg:leading-none">
                      <span className="block text-balance">
                        {e.respuesta.split(/^(No se abre|Baja a) /).filter(Boolean).map((d, i, partes) => (
                          <span key={d} className={partes.length > 1 && i === 0 ? "text-secondary" : ""}>{d} </span>
                        ))}
                      </span>
                    </p>
                    {/* mismo lugar para lo que explica el interruptor y para el apunte */}
                    <div className={`ar-pie row-start-3 flex items-center border-2 border-primary bg-[#fff0d3] px-4 py-3 lg:row-start-2 lg:min-h-[7rem] lg:border-y-0 lg:border-l-0 lg:px-8 ${t.rapida ? "max-xl:min-h-[5.5rem] max-xl:items-start max-xl:pt-[5rem] xl:pl-[21rem]" : ""} ${mas || !t.rapida ? "" : "ar-vacio"}`}>
                      {e.explica && <p className="text-pretty text-base font-medium leading-snug"><Junto>{e.explica}</Junto></p>}
                      {!t.rapida && <p className="text-balance text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{t.apunte}</p>}
                      {t.rapida && !mas && (
                        <p className="flex items-center gap-3 text-lg font-extrabold leading-snug tracking-tight xl:text-2xl xl:leading-tight">
                          <svg viewBox="0 0 34 24" className="h-6 w-auto shrink-0 max-xl:hidden" aria-hidden="true">
                            <path d="M32 12H4M13 3L4 12L13 21" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {tableros.invita}
                        </p>
                      )}
                    </div>
                    <dl className="row-start-4 grid content-start gap-x-8 gap-y-3 border-2 border-primary px-4 py-4 max-lg:border-t-0 lg:row-start-3 lg:border-l-0 lg:grid-cols-2 lg:border-t-0 lg:px-8 lg:py-4 lg:max-xl:gap-x-6">
                      {([[tableros.conQue, e.conQue], [tableros.desdeDonde, e.desde]] as const).map(([rotulo, dice]) => (
                        <div key={rotulo}>
                          <dt className="text-lg font-extrabold leading-tight tracking-tight text-secondary-dark">{rotulo}</dt>
                          <dd className="mt-1 text-pretty text-lg font-medium leading-snug lg:text-base lg:leading-snug xl:text-[1.0625rem] xl:leading-[1.36]"><Junto>{dice}</Junto></dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              }),
            )}
          </div>

          {vista.rapida && (
            <div className="ar-js z-10 col-start-1 row-start-3 self-start px-4 pt-3 lg:col-start-2 lg:row-start-2 lg:pl-8 xl:w-[20rem] xl:self-center xl:pr-0 xl:pt-0">
              <Ajuste textos={tableros} puesto={puesto} alCambiar={ajustar} />
            </div>
          )}
        </div>

        <div data-despeja className="mt-4 flex items-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:items-stretch">
          <a
            href="#contacto"
            className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {tableros.boton}
          </a>
          <p className="text-base leading-snug lg:text-lg lg:leading-snug">{tableros.confirma}</p>
        </div>
      </div>
    </section>
  );
}
