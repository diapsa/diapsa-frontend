"use client";

import { useState } from "react";
import type { RenglonEtiqueta, ServiceArcoElectrico } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import css from "./arco.module.css";
import { Franja, Junto } from "./piezas";
import Piso from "./Piso";

/**
 * Etiqueta
 * La misma calcomanía de la apertura, ya contestada. Al tocar un renglón se lee
 * qué se hace y la persona camina a su lugar en el piso. Aquí se aprende a
 * leerla: nada de esto pasa al formulario. En celular el piso va pegado a la
 * etiqueta, para ver a la persona moverse al tocar.
 */
export default function Etiqueta({ etiqueta }: { etiqueta: ServiceArcoElectrico["etiqueta"] }) {
  const { renglones } = etiqueta;
  const [id, setId] = useState<RenglonEtiqueta>(etiqueta.inicial);
  const ropa = renglones.find((r) => r.id === "ropa")?.valor.split(" ")[0] ?? "";
  const piso = { ve: id, alt: etiqueta.alto, vista: etiqueta.vista, ropa };
  return (
    <section id="etiqueta" className={`${css.renglon} w-full scroll-mt-16 bg-primary py-9 text-white lg:py-8 max-lg:[&_h2]:text-balance`} aria-labelledby="ar-etiqueta">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ar-etiqueta" titulo={etiqueta.titulo} resalte={etiqueta.resalte} claro />
        <p className="ar-js mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{etiqueta.texto}</p>

        <div className="ar-hoja mt-4 grid gap-x-10 gap-y-5 lg:mt-5 lg:grid-cols-[25rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[29rem_minmax(0,1fr)] xl:gap-x-12">
          <div data-despeja className="flex flex-col border-2 border-white bg-white text-primary lg:row-span-2">
            <Franja className="border-b-[3px] border-primary gap-3 px-4 py-1.5 text-[1.625rem] lg:px-5 lg:py-3 lg:text-[2.125rem]">{etiqueta.advertencia}</Franja>
            <ul role="group" aria-labelledby="ar-etiqueta" className="flex flex-1 flex-col divide-y-2 divide-primary/20">
              {renglones.map((r) => (
                <li key={r.id} className="flex flex-1">
                  <button
                    type="button"
                    aria-pressed={r.id === id}
                    aria-controls="ar-lee"
                    onClick={() => setId(r.id)}
                    className={`grid min-h-11 w-full cursor-pointer grid-cols-[8.25rem_minmax(0,1fr)] items-center gap-x-3 px-4 text-left leading-tight transition-colors focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary lg:min-h-13 lg:grid-cols-[10rem_minmax(0,1fr)] lg:px-5 ${r.id === id ? "bg-secondary" : "hover:bg-primary/8"}`}
                  >
                    <strong className="whitespace-nowrap text-[1.3125rem] font-extrabold leading-tight tracking-[-.035em] lg:text-2xl lg:leading-tight">{r.valor}</strong>
                    <span className="text-base font-semibold leading-tight lg:text-[1.0625rem]"><Junto>{r.nombre}</Junto></span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="flex flex-wrap items-center justify-between gap-x-4 border-t-[6px] border-primary px-4 py-2 text-base font-bold leading-snug lg:px-5">
              <span>{etiqueta.equipo}</span>
              {etiqueta.fijos.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </p>
          </div>

          <div data-despeja id="ar-lee" aria-live="polite" className="ar-lecturas grid max-lg:order-last">
            {renglones.map((r) => (
              <div key={r.id} className={`ar-lectura col-start-1 row-start-1 ${r.id === id ? "" : "invisible max-lg:hidden"}`}>
                <h3 className="ar-cual sr-only">{`${r.nombre}: ${r.valor}`}</h3>
                <p className="text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.035em] lg:text-[clamp(2.25rem,3.1vw,2.75rem)] lg:leading-[1.05]">{r.fuerte}</p>
                <p className="mt-2 text-pretty text-lg leading-snug lg:text-xl lg:leading-snug"><Junto>{r.apoyo}</Junto></p>
              </div>
            ))}
          </div>

          <div data-despeja className="lg:self-end">
            <Piso {...piso} className="h-auto w-full max-lg:hidden" />
            <Piso {...piso} forma="alta" className="mx-auto h-auto w-full max-w-[30rem] lg:hidden" />
            <p className="mt-2 text-sm leading-snug text-white/80">{etiqueta.rotulo}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
