"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Figura from "./estados";
import TermogramaInforme, { DATOS_INFORME } from "./hallazgos";

type Paro = ServiceTermo["paro"];
type Eleccion = keyof Paro["respuestas"];

/** Las dos temperaturas con los mismos decimales. */
const par = (a: number, b: number) => (Number.isInteger(a) && Number.isInteger(b) ? [a, b] : [a.toFixed(1), b.toFixed(1)]);
const conCifras = (t: string) => t.replace("{tablero3}", String(DATOS_INFORME.tablero3.dif)).replace("{tablero1}", String(DATOS_INFORME.tablero1.dif));

/** El anillo de la imagen, en chico: dice cuál temperatura es cuál. */
const Aro = ({ gemelo }: { gemelo?: boolean }) => (
  <svg viewBox="0 0 20 20" className="mr-1 inline-block h-[1.1em] w-[1.1em] align-[-.18em]" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="7" stroke="#002338" strokeWidth="5.4" />
    <circle cx="10" cy="10" r="7" stroke={gemelo ? "#fff" : "#fc9f01"} strokeWidth="2.8" strokeDasharray={gemelo ? "4.4 2.9" : undefined} />
  </svg>
);

/** Un renglón de la hoja: primero la decisión y al final las temperaturas. */
function Hallazgo({ h, paro }: { h: Paro["hallazgos"][number]; paro: Paro }) {
  const { este, gemelo, estado } = DATOS_INFORME[h.id];
  const [a, b] = par(este, gemelo);
  return (
    <li className="px-4 py-5 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-y-0 lg:px-5 lg:py-6 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-primary/20 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:border-t-0">
      <p className="flex items-center gap-2.5 text-[1.5rem] font-extrabold leading-[1.1] tracking-[-.03em] xl:text-[1.75rem] xl:leading-[1.1]">
        <Figura cual={estado} className="h-8 w-8 xl:h-9 xl:w-9" />
        {h.accion}
      </p>
      <div className="mt-2 text-base leading-snug">
        <h4 className="font-extrabold">{h.nombre}</h4>
        <p>{h.hacer}</p>
      </div>
      <p className="mt-3 text-base leading-snug tabular-nums text-gray-600">
        <span className="whitespace-nowrap"><Aro />{a} °C</span> {paro.contra} <span className="whitespace-nowrap"><Aro gemelo />{b} °C</span>, <span className="block">{h.carga}</span>
      </p>
    </li>
  );
}

/**
 * El problema de quien lee: varios puntos calientes y poco paro. Escoge uno y
 * la página le contesta con la decisión; de ahí sale la hoja del informe, en el
 * mismo orden que las imágenes. Nada se mueve bajo el dedo.
 */
export default function QueReparas({ paro, children }: { paro: Paro; children?: ReactNode }) {
  const [elegida, setElegida] = useState<Eleccion | null>(null);
  const franja = useRef<HTMLDivElement>(null);
  const [decide, porque] = elegida ? paro.respuestas[elegida] : [];
  const { idap } = paro;

  /* en una pantalla corta la respuesta podría quedar abajo; si ya se ve, no se mueve nada */
  useEffect(() => {
    if (!elegida) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    franja.current?.scrollIntoView({ block: "nearest", behavior: quieto ? "auto" : "smooth" });
  }, [elegida]);

  return (
    <section id="informe" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-11 max-lg:[&_h2]:text-balance lg:[&_h2]:text-[clamp(2.2rem,3.6vw,3.1rem)]" aria-labelledby="tm-paro-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-paro-t" titulo={paro.titulo} resalte={paro.resalte} />
        <div role="group" aria-labelledby="tm-paro-t" className="mt-2 grid gap-3 md:grid-cols-3 lg:mt-3 lg:gap-x-6 lg:gap-y-5">
          <p className="text-lg leading-snug max-md:mb-1 md:col-span-2 md:self-center lg:text-xl lg:leading-snug">
            {paro.texto} <strong className="en-js font-extrabold">{paro.control}</strong>
          </p>
          <button
            type="button"
            aria-pressed={elegida === "nose"}
            aria-controls="tm-hoja"
            onClick={() => setElegida("nose")}
            className={`en-js min-h-13 cursor-pointer rounded-xs border-2 px-6 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-md:order-last md:justify-self-end ${elegida === "nose" ? "border-secondary bg-secondary" : "border-primary hover:bg-primary hover:text-white"}`}
          >
            {paro.nose}
          </button>
          {paro.hallazgos.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-pressed={elegida === h.id}
              aria-controls="tm-hoja"
              onClick={() => setElegida(h.id)}
              className={`tm-pieza cursor-pointer overflow-hidden rounded-xs border-4 text-left transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-md:grid max-md:grid-cols-[46%_minmax(0,1fr)] max-md:items-center md:row-start-2 ${elegida === h.id ? "border-secondary bg-secondary" : "border-primary/15 bg-white hover:border-primary"}`}
            >
              <TermogramaInforme cual={h.id} id={`tm-i${h.id}`} marcas={elegida !== null} />
              <span className="block px-4 py-2.5 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">
                {h.boton}
                <span className="sr-only">. {h.seVe}</span>
              </span>
            </button>
          ))}
        </div>

        <div data-despeja className="mt-3 lg:mt-5">
          {/* siempre está en la página, vacía: así el lector de pantalla anuncia la respuesta */}
          <div ref={franja} aria-live="polite" className="scroll-my-6">
            {elegida && (
              <p className="bg-primary px-4 py-4 text-xl font-bold leading-snug tracking-tight text-secondary lg:px-5 lg:py-5 lg:text-2xl lg:leading-snug">
                <strong className="font-extrabold text-white max-lg:block max-lg:text-[1.75rem] max-lg:leading-tight lg:mr-1.5 lg:text-[2rem] lg:leading-tight">{decide}</strong> {porque && conCifras(porque)}
              </p>
            )}
          </div>
          <div id="tm-hoja" className={`${elegida ? "" : "hidden "}border-2 border-primary transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0`}>
            <h3 className="border-b border-primary/20 px-4 py-3 text-lg font-extrabold leading-tight tracking-tight lg:px-5 lg:text-xl">{paro.hoja}</h3>
            <ol className="lg:grid lg:grid-cols-3 lg:grid-rows-[auto_auto_auto]">
              {paro.hallazgos.map((h) => (
                <Hallazgo key={h.id} h={h} paro={paro} />
              ))}
            </ol>
            <p className="border-t border-primary/20 px-4 py-3 text-base font-bold leading-snug lg:px-5 lg:text-lg">{paro.color}</p>
          </div>
        </div>
        <p className="mt-2 text-sm leading-snug text-gray-600">{paro.rotulo}</p>

        <div data-despeja className="mt-6 items-center justify-between gap-x-10 border-t border-primary/20 pt-5 lg:flex">
          <div className="space-y-1.5 text-base leading-snug lg:text-lg lg:leading-snug">
            <p>
              {idap.antes}
              <Link href={idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                {idap.texto}
              </Link>
              {idap.sigue}
            </p>
            <p>
              <strong className="font-bold">{paro.quienPide[0]}</strong> {paro.quienPide[1]}
            </p>
          </div>
          <a
            href="#contacto"
            className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-6 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:mt-4 max-lg:w-full"
          >
            {paro.boton}
          </a>
        </div>
        {children}
      </div>
    </section>
  );
}
