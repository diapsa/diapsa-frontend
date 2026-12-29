"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ClaveFallaVibracion, ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EnMovimiento from "./EnMovimiento";
import Espectro, { Leyenda } from "./Espectro";
import { ponSospecha } from "./memoria";

/** Las siete van en la misma celda: manda la más alta y nada brinca al cambiar. */
const PILA = "vb-caso col-start-1 row-start-1";

/**
 * NoSeCambia
 * Quien lee toca lo que sospecha y la página contesta en grande si hay que
 * comprar una pieza y qué se hace. La máquina se mueve como se movería con esa
 * falla; su huella va plegada. En celular la máquina va entre la respuesta y lo
 * que se hace, para verla cambiar al tocar. Al formulario solo pasa la falla que se tocó.
 */
export default function NoSeCambia({ fallas, maquinas }: { fallas: ServiceVibraciones["fallas"]; maquinas: Record<ClaveFallaVibracion, ReactNode> }) {
  const { lista, huella } = fallas;
  const [id, setId] = useState<ClaveFallaVibracion>(lista[0].id);
  const vista = lista.find((f) => f.id === id) ?? lista[0];
  const grafica = { falla: id, titulo: huella.titulo.replace("{falla}", vista.tiene) };
  return (
    <section id="fallas" className="w-full scroll-mt-16 bg-primary py-9 text-white max-lg:[&_h2]:text-balance" aria-labelledby="vb-fallas">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-fallas" titulo={fallas.titulo} resalte={fallas.resalte} claro />
        <p className="vb-js mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{fallas.texto}</p>
        <div data-despeja role="group" aria-labelledby="vb-fallas" className="vb-js mt-4 grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
          {lista.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === id}
              aria-controls="vb-respuesta"
              onClick={() => {
                setId(f.id);
                ponSospecha(f.tiene);
              }}
              className={`min-h-12 cursor-pointer rounded-xs border-2 px-2 text-[1.0625rem] font-extrabold leading-tight tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:last:col-span-2 lg:min-h-14 lg:px-1 xl:text-xl ${f.id === id ? "border-secondary bg-secondary text-primary" : "border-white/60 hover:border-white hover:bg-white hover:text-primary"}`}
            >
              {f.nombre}
            </button>
          ))}
        </div>

        <div className="vb-marco mt-3 grid lg:mt-5 lg:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr_auto] lg:gap-x-6">
          <div data-despeja id="vb-respuesta" aria-live="polite" className="vb-respuestas col-start-1 row-span-3 row-start-1 grid grid-rows-subgrid text-primary lg:col-start-2">
            {lista.map((f) => (
              <div key={f.id} className={`${PILA} row-span-3 grid grid-rows-subgrid ${f.id === id ? "" : "invisible"}`}>
                <h3 className="vb-cual sr-only">{f.nombre}</h3>
                <div className="row-start-1 bg-secondary px-4 py-3 lg:px-6 lg:py-5">
                  <p className="text-lg font-bold leading-tight">{fallas.pregunta}</p>
                  <p className="mt-1 text-[clamp(1.5rem,8.6vw,2.25rem)] font-extrabold leading-[1.02] tracking-[-.04em] lg:mt-2 lg:text-[2.5rem] xl:text-[clamp(2.75rem,4.1vw,3.625rem)] lg:leading-none">{f.compra}</p>
                </div>
                <div className="row-start-3 flex flex-col justify-center bg-white px-4 py-4 lg:px-6 lg:py-5">
                  <p className="text-balance text-[1.375rem] font-bold leading-[1.2] tracking-tight lg:text-[1.75rem] lg:leading-[1.2]">{f.hace}</p>
                  <p className="mt-2 text-lg leading-snug lg:mt-3 lg:text-xl lg:leading-snug">{f.apoyo}</p>
                  {f.enlace && (
                    <p className="mt-2 lg:mt-3">
                      <Link href={f.enlace.href} prefetch={false} className="text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                        {f.enlace.texto}
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div data-despeja className="col-start-1 row-start-2 lg:row-span-4 lg:row-start-1">
            <EnMovimiento className="flex h-full flex-col justify-between bg-[#e8f1f8] text-primary" boton="bottom-2 right-2">
              <div key={id} className="mx-auto w-full max-w-[36rem] px-2 lg:pt-2">{maquinas[id]}</div>
              <p className="flex min-h-13 items-center pb-2 pl-4 pr-16 text-sm leading-snug">{fallas.rotulo}</p>
            </EnMovimiento>
          </div>
          <div className="col-start-1 row-start-4 mt-4 flex items-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:items-stretch lg:col-start-2">
            <a
              href="#contacto"
              className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {fallas.boton}
            </a>
            <p className="text-base leading-snug">{fallas.confirma}</p>
          </div>
        </div>

        {/* lo técnico, para quien lo quiera ver: si queda abierto, cambia con la falla */}
        <details data-despeja className="group mt-6 border-t-2 border-white/40">
          <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold leading-tight tracking-tight transition-colors hover:text-secondary focus-visible:outline-3 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
            {huella.abre}
            <span className="text-2xl leading-none text-secondary transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
              +
            </span>
          </summary>
          <div className="vb-huella gap-x-10 pb-1 pt-2 xl:grid xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:items-center">
            <div className="bg-white px-2 pb-2 pt-3 text-primary sm:px-4">
              <Leyenda dice={[huella.con.replace("{falla}", vista.tiene), huella.sana]} />
              <div key={id} className="mx-auto mt-2 max-w-[50rem]">
                <div className="hidden md:block">
                  <Espectro {...grafica} />
                </div>
                <div className="mx-auto max-w-[29rem] md:hidden">
                  <Espectro {...grafica} forma="alta" />
                </div>
              </div>
            </div>
            <div className="max-xl:mt-4">
              <div className="vb-respuestas grid">
                {lista.map((f) => (
                  <div key={f.id} className={`${PILA} ${f.id === id ? "" : "invisible"}`}>
                    <h3 className="vb-cual sr-only">{f.nombre}</h3>
                    <p className="text-lg font-medium leading-snug lg:text-xl lg:leading-snug">{f.ve}</p>
                    {f.guia && (
                      <p className="mt-2.5">
                        <Link href={f.guia.href} prefetch={false} className="text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                          {f.guia.texto}
                        </Link>
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-4 border-l-4 border-secondary pl-3 text-base leading-snug">{huella.confirma}</p>
              <p className="mt-3 text-sm leading-snug text-white/80">{huella.rotulo}</p>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
