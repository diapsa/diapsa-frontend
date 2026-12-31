"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Titulo from "../../balanceo/Titulo";
import { Signo } from "../../idap/signos";
import { acomoda } from "../../start/acomoda";
import { NBSP, pon } from "../../ultrasonido/textos";
import Agregar from "../Agregar";
import Barras from "./Barras";
import Tablero from "./Tablero";
import { GRUPOS, PASO, VISITAS, type Grupo, type Visita } from "./datos";
import T from "./textos.json";
import css from "./caso.module.css";

const QUIETO = "(prefers-reduced-motion: reduce)";
const oyeQuieto = (f: () => void) => {
  const m = matchMedia(QUIETO);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
/** Desde aquí los grupos van en fila y contestan arriba, en la frase grande. */
const FILA = "(min-width: 48rem)";

const anuncia = (visita: Visita, grupo?: Grupo) => {
  const g = GRUPOS.find((x) => x.id === grupo);
  const v = VISITAS.find((x) => x.id === visita)!;
  const partes: Record<string, string | number> = g ? { ...g } : { boton: v.boton, a: v.cuenta[0], b: v.cuenta[1], c: v.cuenta[2], grande: v.grande, texto: v.texto };
  return Object.entries(partes).reduce((t, [k, x]) => pon(t, k, x), g ? T.lector.grupo : T.lector.visita);
};

/** Caso real: los mismos 90 equipos, medidos dos veces con seis meses entre una y otra. */
export function Caso({ children }: { children: ReactNode }) {
  /* sin `visita` nadie ha tocado: abre en la primera y pasa sola, una vez, a la segunda */
  const [{ visita, grupo, paso }, setEstado] = useState<{ visita?: Visita; grupo?: Grupo; paso?: boolean }>({});
  const quieto = useSyncExternalStore(oyeQuieto, () => matchMedia(QUIETO).matches, () => false);
  const cual: Visita = visita ?? (paso || quieto ? "segunda" : "primera");
  const pieza = useRef<HTMLDivElement>(null);
  const tablero = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let espera = 0;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return clearTimeout(espera);
        espera = window.setTimeout(() => {
          mira.disconnect();
          setEstado((e) => (e.visita ? e : { paso: true }));
        }, 1500);
      },
      { threshold: 0.6 },
    );
    if (tablero.current) mira.observe(tablero.current);
    return () => {
      mira.disconnect();
      clearTimeout(espera);
    };
  }, []);

  const visitas = (nueva: Visita) => {
    setEstado({ visita: nueva });
    acomoda(pieza.current);
  };
  const toca = (nuevo: Grupo, boton: HTMLElement) => {
    const antes = boton.getBoundingClientRect().top;
    flushSync(() => setEstado({ visita: "segunda", grupo: nuevo === grupo ? undefined : nuevo }));
    if (matchMedia(FILA).matches) return acomoda(pieza.current);
    /* al cerrarse la respuesta de arriba, el botón se queda bajo el dedo */
    scrollBy({ top: boton.getBoundingClientRect().top - antes, behavior: "instant" });
    acomoda(lista.current);
  };

  return (
    <section id="caso" aria-labelledby="sd-caso" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div ref={pieza} className="scroll-mt-18 lg:scroll-mt-26 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[25rem_minmax(0,1fr)]">
          <div className="[&_h2>span]:inline-block">
            <p className="mb-2 text-balance text-lg font-bold leading-tight">{T.antetitulo}</p>
            <Titulo id="sd-caso" titulo={T.titulo} resalte={T.resalte} claro />
            {/* todas las respuestas ocupan el mismo lugar: el alto es el de la más larga */}
            <div data-ventana className="sd-js mt-4 grid scroll-mt-24 *:col-start-1 *:row-start-1 lg:mt-7">
              {[...VISITAS, ...GRUPOS].map((r) => {
                const g = "n" in r ? r : undefined;
                const va = g ? g.id === grupo : !grupo && r.id === cual;
                /* en celular la respuesta de un grupo sale en su lista: arriba se queda la de la visita */
                const vaChica = !g && r.id === cual;
                return (
                  <div key={r.id} className={`${g ? "max-md:hidden" : vaChica ? "max-md:visible!" : ""} ${va ? css.entra : "invisible"}`}>
                    {g && (
                      <p className="mb-2 inline-flex items-center gap-2 border-b-3 border-secondary pb-1 text-lg font-bold leading-tight">
                        <Signo de={PASO[g.id][1]} className="h-6 w-6" />
                        {g.n} {g.dice}
                      </p>
                    )}
                    <p className={`text-balance text-[2.125rem] font-extrabold leading-[1.02] tracking-[-.03em] lg:text-[2.25rem] ${g ? "xl:text-[2.75rem]" : "xl:text-[3.25rem]"}`}>{r.grande}</p>
                    <p className="mt-2 text-pretty text-lg leading-snug lg:mt-3 lg:text-xl lg:leading-snug">{NBSP(r.texto)}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div data-despeja className="sd-js mt-5 self-start border-2 border-white bg-white text-primary max-sm:-mx-3 lg:mt-0">
            <div role="group" aria-label={T.modo} className="grid grid-cols-2 border-b-2 border-primary">
              {VISITAS.map(({ id, boton }, i) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={cual === id}
                  onClick={() => visitas(id)}
                  className={`flex min-h-13 cursor-pointer items-center justify-center gap-1.5 px-1.5 text-left text-base font-bold leading-tight tracking-[-.02em] transition-colors sm:gap-2 sm:tracking-normal focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-secondary lg:text-lg lg:leading-tight ${i ? "border-l-2 border-primary" : ""} ${cual === id ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.6" />
                    {cual === id && <circle cx="10" cy="10" r="4" fill="var(--secondary)" />}
                  </svg>
                  {boton}
                </button>
              ))}
            </div>
            <div ref={lista} className="scroll-mt-16">
              <div ref={tablero} className="px-3 pb-4 pt-3 sm:px-5 lg:pt-4">
                <Tablero visita={cual} elegido={grupo} />
              </div>
              <ul aria-label={T.grupo} className="grid border-t-2 border-primary md:grid-cols-5">
                {GRUPOS.map((g, i) => {
                  const va = g.id === grupo;
                  return (
                    <li key={g.id} className={i ? "max-md:border-t-2 max-md:border-primary/20 md:border-l-2 md:border-primary/20" : ""}>
                      <button
                        type="button"
                        aria-pressed={va}
                        onClick={(e) => toca(g.id, e.currentTarget)}
                        className={`flex min-h-13 w-full cursor-pointer items-center gap-x-2.5 px-3 text-left md:max-xl:gap-x-1 transition-colors focus-visible:outline-3 focus-visible:-outline-offset-4 sm:px-5 md:h-full md:flex-wrap md:content-start md:gap-y-1.5 md:px-3 md:py-3 ${va ? "bg-primary text-white focus-visible:outline-secondary" : "hover:bg-[#fff0d3] focus-visible:outline-primary"}`}
                      >
                        <strong className="min-w-[1.3em] text-2xl font-extrabold leading-none tracking-tight tabular-nums md:min-w-0 md:text-[2rem] md:leading-none">{g.n}</strong>{" "}
                        <span className="text-lg font-semibold leading-tight md:order-3 md:w-full md:text-base md:leading-tight">{g.dice}</span>
                        <span aria-hidden="true" className="ml-auto flex items-center gap-1 rounded-full bg-white px-1 py-0.5 text-primary md:max-xl:gap-0.5 md:max-xl:px-0.5">
                          <Signo de={PASO[g.id][0]} className="h-5 w-5 md:max-xl:h-4 md:max-xl:w-4" />
                          <svg viewBox="0 0 12 12" className="h-3 w-3">
                            <path d="M1.5 6h8M6.4 2.6L9.8 6 6.4 9.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <Signo de={PASO[g.id][1]} className="h-5 w-5 md:max-xl:h-4 md:max-xl:w-4" />
                        </span>
                      </button>
                      {va && (
                        <div data-ventana className={`border-t-2 border-primary/20 bg-[#fff0d3] px-3 py-3 sm:px-5 md:hidden ${css.entra}`}>
                          <p className="text-balance text-2xl font-extrabold leading-[1.08] tracking-[-.02em]">{g.grande}</p>
                          <p className="mt-1.5 text-pretty text-lg leading-snug">{NBSP(g.texto)}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {visita ? anuncia(visita, grupo) : ""}
        </p>
        <noscript>{children}</noscript>

        <Barras />

        <div className="mt-6 grid gap-x-10 gap-y-5 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="max-w-[56rem] text-pretty text-base leading-snug">{T.nota}</p>
            <Link
              href={T.enlace.href}
              prefetch={false}
              className="mt-1 inline-flex min-h-11 items-center text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {T.enlace.texto}
            </Link>
          </div>
          <Agregar parte="estacion" claro />
        </div>
      </div>
    </section>
  );
}
