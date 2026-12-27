"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ClaveProblemaEnergia, ServiceEnergia } from "@/types/servicio";
import EnMovimiento from "../vibraciones/EnMovimiento";
import { useAvance } from "./avance";
import { cifra } from "./calculos";
import css from "./energia.module.css";
import Onda, { Armonicos, IconoOnda } from "./Ondas";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

interface Props {
  onda: ServiceEnergia["onda"];
  /** La planta de cada problema: quién lo provoca y quién lo sufre. Llega hecha del servidor. */
  plantas: Record<ClaveProblemaEnergia, ReactNode>;
  whatsapp: string;
}

/**
 * Se toca lo que pasa en la planta y la onda limpia se vuelve esa. El número
 * grande sube con ella porque sale de la misma cuenta. Las cuatro fichas van
 * siempre en el HTML.
 */
export default function QueLaEnsucia({ onda, plantas, whatsapp }: Props) {
  const [id, setId] = useState<ClaveProblemaEnergia>("armonicos");
  const [t, arranca] = useAvance();
  const escena = useRef<HTMLDivElement>(null);
  const { problemas, rotulos } = onda;
  const actual = problemas.find((p) => p.id === id) ?? problemas[0];

  const boton = (sintoma: string, donde: string) => (
    <a
      href={`${whatsapp}?text=${encodeURIComponent(onda.mensaje.replace("{sintoma}", sintoma.charAt(0).toLowerCase() + sintoma.slice(1)))}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`${donde} min-h-13 items-center justify-center rounded-xs bg-secondary px-6 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary`}
    >
      {onda.boton}
    </a>
  );

  /* la primera vez se ensucia a la vista */
  useEffect(() => {
    if (!escena.current) return;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        arranca();
      },
      { threshold: 0.7 },
    );
    mira.observe(escena.current);
    return () => mira.disconnect();
  }, [arranca]);

  return (
    <div className="mt-3">
      <div data-despeja role="group" aria-label={onda.texto} className="en-js grid grid-cols-2 gap-1.5 lg:grid-cols-4 lg:gap-2">
        {problemas.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === id}
            aria-controls="en-ficha"
            onClick={() => {
              setId(p.id);
              arranca();
            }}
            className={`flex cursor-pointer items-center gap-x-3 rounded-xs border-2 px-2.5 py-1.5 text-left lg:py-2.5 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:flex-col max-lg:items-start max-lg:pb-1.5 ${p.id === id ? "border-secondary bg-secondary text-primary" : "border-primary bg-primary text-white hover:border-secondary"}`}
          >
            <IconoOnda problema={p.id} className="h-6 w-auto shrink-0 lg:h-7" />
            <span className="leading-tight">
              <span className="block text-base font-extrabold leading-tight tracking-tight xl:whitespace-nowrap xl:text-[1.0625rem] lg:leading-tight">{p.sintoma}</span>
              <span className="block text-[.9375rem] font-medium leading-tight">{p.nombre}</span>
            </span>
          </button>
        ))}
      </div>

      <div id="en-ficha" className="mt-2 gap-x-10 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
        <div ref={escena} data-despeja>
          <div className="-my-1.5 sm:hidden">
            <Onda problema={id} avance={t} forma="alta" titulo={`${actual.nombre}. ${actual.es}`} />
          </div>
          <div className="max-sm:hidden">
            <Onda problema={id} avance={t} titulo={`${actual.nombre}. ${actual.es}`} />
          </div>
        </div>
        <div className="mt-2 lg:mt-0">
          {problemas.map((p) => (
            <div key={p.id} className={`en-ficha ${p.id === id ? "" : "hidden"}`}>
              <h3 className="text-[1.0625rem] font-extrabold leading-snug max-lg:mr-1.5 max-lg:inline lg:text-[2rem] lg:leading-tight lg:tracking-tight">
                {p.nombre}
                <span className="lg:hidden">.</span>
              </h3>
              <p className="text-[1.0625rem] leading-snug max-lg:inline lg:mt-1 lg:text-xl lg:leading-snug">{p.es}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-base font-bold leading-snug lg:text-lg">
                <span className="text-[2.75rem] font-extrabold leading-none tracking-[-.04em] tabular-nums lg:text-[4rem]">{cifra(p.id, p.id === id ? t : 1)}</span>
                {p.cifra}
              </p>
              {boton(p.sintoma, "mt-4 max-lg:hidden inline-flex")}
            </div>
          ))}
        </div>
      </div>

      <div data-despeja className="mt-2 items-center gap-x-10 lg:mt-1 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <EnMovimiento>{plantas[id]}</EnMovimiento>
        <div className="mt-2 lg:mt-0">
          {problemas.map((p) => (
            <div key={p.id} className={`en-ficha ${p.id === id ? "" : "hidden"}`}>
              {/* en celular el dibujo ya dice quién; la lista se pliega */}
              <details className={`${css.pliega} group border-t-2 border-primary`}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold leading-tight tracking-tight focus-visible:outline-3 focus-visible:outline-primary lg:hidden [&::-webkit-details-marker]:hidden">
                  {p.nombre}: {onda.pliegue}
                  <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <dl className="grid gap-x-8 text-base leading-snug sm:grid-cols-2 lg:text-[1.0625rem] lg:leading-snug">
                  {(["provoca", "sufre", "corrige", "recibo"] as const).map((k) => (
                    <div key={k} className="border-b border-primary/20 py-2 max-sm:grid max-sm:grid-cols-[6.5rem_minmax(0,1fr)] max-sm:gap-x-3">
                      <dt className="font-extrabold leading-snug">{rotulos[k]}</dt>
                      <dd>{p[k]}</dd>
                    </div>
                  ))}
                </dl>
                {(p.ojo || p.enlace) && (
                  <p className="mt-2 text-base leading-snug max-lg:pb-3">
                    {p.ojo && (
                      <>
                        <strong className="font-extrabold">Ojo:</strong> {p.ojo}{" "}
                      </>
                    )}
                    {p.enlace && (
                      <Link href={p.enlace.href} prefetch={false} className={`${LIGA} inline-block`}>
                        {p.enlace.texto}
                      </Link>
                    )}
                  </p>
                )}
              </details>
              {boton(p.sintoma, "mt-2 flex lg:hidden")}
            </div>
          ))}
        </div>
      </div>
      {/* de qué está hecha la onda deformada; en los otros tres problemas, cuatro rayas planas */}
      <div className="mt-2 grid grid-cols-[10rem_minmax(0,1fr)] items-center gap-x-6 border-t border-primary/20 pt-2.5 max-lg:hidden">
        <p className="text-lg font-extrabold leading-tight tracking-tight">{id === "armonicos" ? onda.sueltos : onda.sinSueltos}</p>
        <Armonicos avance={id === "armonicos" ? t : 0} />
      </div>
      <span className="sr-only" aria-live="polite">{`${actual.nombre}: ${cifra(id)} ${actual.cifra}`}</span>
    </div>
  );
}
