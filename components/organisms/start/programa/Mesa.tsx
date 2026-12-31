"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../acomoda";
import { NBSP } from "../../ultrasonido/textos";
import { FOCO, HOJAS, M, respuestas, type Hoja } from "./datos";
import Lista from "./hojas/Lista";
import Practica from "./hojas/Practica";
import Ruta from "./hojas/Ruta";
import Tablero from "./hojas/Tablero";
import css from "./mesa.module.css";

const ABRE = HOJAS.findIndex((h) => h.id === M.abre);
/* en cada hoja abre lo primero, salvo donde el texto dice otra cosa */
const INICIO = HOJAS.map((h) => ("abre" in h ? h.abre : 0));

function Contenido({ hoja, tocado, alTocar }: { hoja: Hoja; tocado: number; alTocar: (i: number) => void }) {
  if (hoja.id === "practica") return <Practica {...{ hoja, tocado, alTocar }} />;
  if (hoja.id === "lista") return <Lista {...{ hoja, tocado, alTocar }} />;
  if (hoja.id === "ruta") return <Ruta {...{ hoja, tocado, alTocar }} />;
  return <Tablero {...{ hoja, tocado, alTocar }} />;
}

/** Las cuatro hojas del programa sobre la mesa: se abre una, se toca por dentro y la nota contesta. */
export default function Mesa({ children }: { children: ReactNode }) {
  const [abierta, setAbierta] = useState(ABRE);
  const [tocados, setTocados] = useState(INICIO);
  const pieza = useRef<HTMLDivElement>(null);
  const hoja = HOJAS[abierta];
  const { nota, texto } = respuestas(hoja)[tocados[abierta]];

  const abre = (i: number, desdeElPapel = false) => {
    setAbierta(i);
    acomoda(pieza.current);
    /* el botón del papel desaparece al abrirlo: el foco pasa a su título */
    if (desdeElPapel) requestAnimationFrame(() => pieza.current?.querySelector<HTMLElement>(`[data-titulo="${i}"]`)?.focus({ preventScroll: true }));
  };
  const toca = (enHoja: number, i: number) => {
    setTocados((t) => t.map((v, k) => (k === enHoja ? i : v)));
    acomoda(pieza.current, '[data-lugar="0"] [aria-pressed="true"]');
  };

  return (
    <section id="mesa" aria-labelledby="st-mesa" className="w-full scroll-mt-16 overflow-hidden bg-[#dfe9f0] pt-9 text-primary lg:pt-11">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10 [&_h2>span]:inline-block">
          <Titulo id="st-mesa" titulo={M.titulo} resalte={M.resalte} />
          <p className="st-js mt-1.5 text-lg leading-snug lg:mt-0 lg:pb-1.5 lg:text-xl lg:leading-tight">{M.texto}</p>
        </div>
        <noscript>{children}</noscript>
      </div>
      <div ref={pieza} data-despeja className="st-js mt-3 scroll-mt-18 lg:mt-4">
        <div role="group" aria-label={M.grupo} className={`mx-auto max-w-7xl px-3 sm:px-6 ${css.etapas}`}>
          {HOJAS.map((h, i) => (
            <button key={h.id} type="button" aria-pressed={i === abierta} onClick={() => abre(i)}>
              <span>{`${M.etapa} ${i + 1}`}</span>
              <strong>{h.etapa}</strong>
            </button>
          ))}
        </div>
        <div data-ventana className={css.mesa}>
          {HOJAS.map((h, i) => {
            const lugar = (i - abierta + HOJAS.length) % HOJAS.length;
            const arriba = i === abierta;
            return (
              <article key={h.id} aria-labelledby={`st-hoja-${h.id}`} className={css.hoja} data-lugar={lugar}>
                <div inert={!arriba} className={css.papel}>
                  <header>
                    <span aria-hidden="true">{i + 1}</span>
                    <h3 id={`st-hoja-${h.id}`} data-titulo={i} tabIndex={-1}>
                      {h.titulo}
                    </h3>
                    <p>{h.detalle}</p>
                  </header>
                  <div className={css.cuerpo}>
                    <Contenido hoja={h} tocado={tocados[i]} alTocar={(k) => toca(i, k)} />
                  </div>
                </div>
                {/* las etapas de arriba ya la abren con teclado: esta es para quien toca el papel */}
                {!arriba && <button type="button" aria-label={`${M.abrir}: ${h.titulo}`} onClick={() => abre(i, true)} className={css.tapa} />}
              </article>
            );
          })}
          <div aria-live="polite" className={css.nota}>
            <div key={`${hoja.id}-${tocados[abierta]}`} className={css.entra}>
              <p className={css.grande}>{NBSP(nota)}</p>
              <p className={css.porque}>{NBSP(texto)}</p>
            </div>
            {"junto" in hoja && <p className={css.junto}>{hoja.junto}</p>}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-4 sm:px-6 lg:flex lg:items-center lg:gap-8 lg:py-5">
        <p className="text-sm leading-snug">{M.rotulo}</p>
        <p className="mt-3 text-lg leading-snug lg:ml-auto lg:mt-0">
          {`${M.idap.texto}\u00a0`}
          <Link href={M.idap.href} prefetch={false} className={`font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark ${FOCO}`}>
            {M.idap.enlace}
          </Link>
        </p>
        <a href="#contacto" className={`mt-4 inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-lg font-bold leading-tight transition-colors hover:bg-primary hover:text-white max-sm:w-full lg:mt-0 ${FOCO}`}>
          {M.cotizar}
        </a>
      </div>
    </section>
  );
}
