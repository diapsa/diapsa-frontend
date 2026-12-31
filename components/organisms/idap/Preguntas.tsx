"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import { PREGUNTAS, TEXTOS, type PreguntaId } from "./datos";
import { elige } from "./memoria";
import Pantalla from "./Pantalla";
import css from "./idap.module.css";

const T = TEXTOS.preguntas;

const Dicho = ({ grande, texto }: { grande: string; texto: string }) => (
  <>
    <p className="text-balance text-[1.875rem] font-extrabold leading-[1.02] tracking-[-.035em] text-secondary sm:text-[2.75rem] sm:leading-none xl:text-[3.125rem] xl:leading-none">{grande}</p>
    <p className="mt-2 text-pretty text-[1.0625rem] leading-snug sm:mt-2.5 sm:text-xl sm:leading-snug">{NBSP(texto)}</p>
  </>
);

/** Quien lee toca una pregunta del lunes y la pantalla de IDAP se la contesta. */
export default function Preguntas({ children }: { children: ReactNode }) {
  const [id, setId] = useState<PreguntaId>("desde");
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const q = PREGUNTAS.find((x) => x.id === id)!;

  /* al salir de la página se olvida: al volver, el formulario y la pantalla dicen lo mismo */
  useEffect(() => () => elige(), []);

  const abre = (nueva: PreguntaId) => {
    setId(nueva);
    elige(nueva);
    setAnuncio(PREGUNTAS.find((x) => x.id === nueva)!.lector);
    /* la pregunta, la respuesta y la pantalla se ven juntas */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const caja = pieza.current;
        const pantalla = caja?.querySelector(`.${css.ventana}`);
        if (!caja || !pantalla) return;
        const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        /* en computadora baja solo lo necesario para que la pantalla no quede cortada */
        if (matchMedia("(min-width: 64rem)").matches) return caja.scrollIntoView({ block: "nearest", behavior });
        if (pantalla.getBoundingClientRect().bottom <= innerHeight && caja.getBoundingClientRect().top >= 0) return;
        caja.scrollIntoView({ block: "start", behavior });
      }),
    );
  };

  return (
    <section id={T.id} aria-labelledby="id-preguntas" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1.5 [&_h2>span]:inline-block">
          <Titulo id="id-preguntas" titulo={T.titulo} resalte={T.resalte} />
          <p className="id-js text-lg font-semibold leading-snug lg:mb-1 lg:text-xl">{T.texto}</p>
        </div>
        <div ref={pieza} data-despeja className="id-js mt-4 scroll-mt-18 lg:mt-6 lg:scroll-mt-24 lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21.5rem_minmax(0,1fr)]">
          <div role="group" aria-label={T.aria_grupo} className="grid grid-cols-2 gap-2 max-lg:mb-2 lg:auto-rows-fr lg:grid-cols-1 lg:gap-0 lg:border-y lg:border-primary/20">
            {PREGUNTAS.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x.id === id}
                onClick={() => abre(x.id)}
                className={`flex min-h-14 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-balance text-base font-bold leading-tight transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark max-lg:rounded-xs max-lg:border-2 lg:px-5 lg:text-[1.625rem] lg:font-extrabold lg:leading-[1.08] lg:tracking-tight lg:[&:not(:first-child)]:border-t ${x.id === id ? "border-primary bg-primary text-white" : "border-primary/50 bg-white hover:bg-[#dfe9f0] lg:border-primary/20"}`}
              >
                <span>
                  <span className={`mb-2 block text-lg font-semibold leading-none tracking-normal max-lg:hidden ${x.id === id ? "text-secondary" : "text-primary/85"}`}>{x.fecha}</span>
                  {x.pregunta}
                </span>
                <svg viewBox="0 0 20 20" className={`h-6 w-6 shrink-0 max-lg:hidden ${x.id === id ? "text-secondary" : "text-primary/70"}`} aria-hidden="true">
                  <path d="M7 3.5L13.5 10L7 16.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>
          <div className="flex flex-col bg-primary p-4 text-white max-lg:-mx-5 max-lg:px-5 sm:max-lg:mx-0 sm:p-7">
            <div className="grid">
              {/* la respuesta más larga aparta el lugar: nada brinca al cambiar */}
              {PREGUNTAS.map((x) => (
                <div key={x.id} aria-hidden="true" className="invisible col-start-1 row-start-1">
                  <Dicho {...x} />
                </div>
              ))}
              <div key={q.id} className={`${css.entra} col-start-1 row-start-1`}>
                <Dicho {...q} />
              </div>
            </div>
            <div className="mt-3 grid flex-1 max-lg:-mx-2 sm:mt-4 sm:max-lg:mx-0">
              <Pantalla pregunta={q} />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:mt-4">
              <p className="text-sm leading-tight text-white/90">{T.rotulo}</p>
              <a href={T.boton.href} className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-center text-base max-[22.4rem]:px-3 font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-sm:w-full lg:text-lg">
                {T.boton.texto}
              </a>
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {anuncio}
        </p>
        <noscript>{children}</noscript>
      </div>
    </section>
  );
}
