"use client";

import { useState, type ReactNode } from "react";
import type { ClaveProblemaEnergia, ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EnMovimiento from "../vibraciones/EnMovimiento";
import { ponProblema } from "./memoria";

/**
 * Quien lee toca lo que le pasa y la página contesta dos cosas: qué no comprar
 * todavía y qué le decimos con la medición. Las cuatro respuestas viven en la
 * misma celda, así miden lo mismo y al cambiar nada brinca. La primera se ve de
 * entrada, pero al formulario solo pasa el caso que se toque o el que esté a la
 * vista al pedir la medición.
 */
export default function QueTePasa({ problema, dibujos }: { problema: ServiceEnergia["problema"]; dibujos: Record<ClaveProblemaEnergia, ReactNode> }) {
  const [id, setId] = useState<ClaveProblemaEnergia>(problema.lista[0].id);
  const visto = problema.lista.find((p) => p.id === id) ?? problema.lista[0];
  return (
    <section id="problema" className="w-full scroll-mt-16 bg-white pb-9 pt-7 text-primary lg:pb-9 lg:pt-7" aria-labelledby="en-problema">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="en-problema" titulo={problema.titulo} resalte={problema.resalte} />
        <p className="en-js mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{problema.texto}</p>
        <div data-despeja role="group" aria-labelledby="en-problema" className="en-js mt-4 grid grid-cols-2 gap-2 lg:mt-5 lg:grid-cols-4 lg:gap-3">
          {problema.lista.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === id}
              aria-controls="en-respuesta"
              onClick={() => {
                setId(p.id);
                ponProblema(p.mensaje);
              }}
              className={`min-h-14 cursor-pointer rounded-xs border-2 px-3 py-2 text-left text-[1.0625rem] font-extrabold leading-tight tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-4 lg:text-xl lg:leading-tight ${p.id === id ? "border-secondary bg-secondary" : "border-primary hover:bg-primary hover:text-white"}`}
            >
              {p.boton}
            </button>
          ))}
        </div>

        <div className="en-marco mt-3 items-center gap-x-12 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
          <div data-despeja className="lg:order-last">
            <div id="en-respuesta" aria-live="polite" className="en-respuestas grid grid-rows-[auto_auto]">
              {problema.lista.map((p) => (
                <div key={p.id} className={`en-caso col-start-1 row-span-2 row-start-1 grid grid-rows-subgrid ${p.id === id ? "" : "invisible"}`}>
                  <h3 className="en-cual sr-only">{p.boton}</h3>
                  <div className="bg-primary px-4 py-5 text-white lg:px-6 lg:py-6">
                    <p className="text-balance text-[1.75rem] font-extrabold leading-[1.1] tracking-[-.03em] lg:text-[2.25rem] lg:leading-[1.08]">{p.espera}</p>
                    <p className="mt-2.5 text-lg leading-snug">{p.porque}</p>
                  </div>
                  <div className="border-2 border-t-0 border-primary px-4 py-4 lg:px-6 lg:py-5">
                    <p className="text-lg font-extrabold leading-tight text-secondary-dark">{problema.decimos}</p>{" "}
                    <p className="mt-1 text-balance text-xl font-bold leading-snug tracking-tight lg:text-2xl lg:leading-snug">{p.sabes}</p>
                  </div>
                </div>
              ))}
            </div>
            <a
              href="#contacto"
              onClick={() => ponProblema(visto.mensaje)}
              className="mt-4 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mt-5 lg:inline-flex"
            >
              {problema.cotiza}
            </a>
          </div>
          <div data-despeja className="en-js max-lg:mt-6">
            <EnMovimiento>{dibujos[id]}</EnMovimiento>
            <p className="mt-2 text-sm leading-snug text-gray-600">{problema.rotulo}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
