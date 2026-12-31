"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { leadMagnet } from "@/lib/lead-magnets";
import Titulo from "../../balanceo/Titulo";
import { NBSP } from "../../ultrasonido/textos";
import DescargaRecurso from "../../DescargaRecurso";
import { CONTENIDO } from "./Hojas";
import T from "./textos.json";
import css from "./informe.module.css";

const HOJAS = T.hojas;
const TOTAL = HOJAS.length;
/** Lo que ocupa el encabezado fijo en pantallas chicas. */
const ENCABEZADO = 72;

const Nota = ({ n }: { n: number }) => (
  <>
    <b>{NBSP(HOJAS[n].decide)}</b>
    <span>{NBSP(HOJAS[n].apoyo)}</span>
  </>
);

/** Un informe sobre la mesa: se pasa la hoja y la nota de al lado dice qué se decide con ella. */
export default function Informe() {
  const [{ activa, previa, movio }, setHoja] = useState<{ activa: number; previa: number | null; movio: boolean }>({ activa: 0, previa: null, movio: false });
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const libro = useRef<HTMLDivElement>(null);
  const nota = useRef<HTMLDivElement>(null);
  const recurso = leadMagnet(T.recurso);

  const abre = (n: number) => {
    if (n === activa) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setHoja({ activa: n, previa: quieto ? null : activa, movio: true });
    if (!libro.current || !nota.current) return;
    const behavior = quieto ? "auto" : "smooth";
    /* en computadora baja solo lo necesario para que la hoja no quede cortada */
    if (matchMedia("(min-width: 64rem)").matches) return libro.current.scrollIntoView({ block: "nearest", behavior });
    /* en celular, pestañas, hoja y nota se quedan juntas a la vista */
    const arriba = libro.current.getBoundingClientRect().top;
    if (arriba >= ENCABEZADO && nota.current.getBoundingClientRect().bottom <= innerHeight) return;
    libro.current.scrollIntoView({ block: "start", behavior });
  };

  const conTeclas = (e: KeyboardEvent) => {
    const n = { ArrowRight: (activa + 1) % TOTAL, ArrowLeft: (activa + TOTAL - 1) % TOTAL, Home: 0, End: TOTAL - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    abre(n);
    pestanas.current[n]?.focus({ preventScroll: true });
  };

  /** Hacia adelante se levanta la hoja que estaba; hacia atrás regresa la que se pide. */
  const clase = (i: number) => {
    if (previa !== null && i === Math.min(activa, previa)) return activa > previa ? css.pasa : css.regresa;
    if (i === activa) return css.arriba;
    return i === previa ? css.debajo : css.guardada;
  };

  if (!recurso) return null;
  return (
    <section id={T.id} aria-labelledby="id-informe" className="w-full scroll-mt-16 overflow-x-clip bg-[#dfe9f0] py-9 text-primary lg:py-12">
      <noscript>
        <style>{`.${css.hoja}{position:relative!important;visibility:visible!important;grid-area:auto!important;margin-bottom:1.5rem}.${css.enHoja}{display:block!important}.${css.pila}::before,.${css.pila}::after{display:none}.${css.pide}{align-self:start}.${css.rotulo}{margin:0!important}`}</style>
      </noscript>
      <div className={`${css.mesa} mx-auto max-w-7xl px-5 sm:px-6`}>
        <div className={`${css.titulo} [&_h2>span]:inline-block`}>
          <Titulo id="id-informe" titulo={T.titulo} resalte={T.resalte} />
        </div>

        <div ref={libro} data-despeja className={css.libro}>
          <div role="tablist" aria-label={T.aria_hojas} onKeyDown={conTeclas} className={`id-js ${css.pestanas}`}>
            {HOJAS.map((h, i) => (
              <button
                key={h.id}
                ref={(el) => {
                  pestanas.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`informe-pestana-${h.id}`}
                aria-selected={i === activa}
                aria-controls={`informe-hoja-${h.id}`}
                tabIndex={i === activa ? 0 : -1}
                onClick={() => abre(i)}
                style={{ "--lugar": `${(i / (TOTAL - 1)) * 100}%` } as CSSProperties}
              >
                <b>{i + 1}</b>
                {h.pestana}
              </button>
            ))}
          </div>
          <div className={css.pila}>
            {HOJAS.map((h, i) => {
              const Contenido = CONTENIDO[i];
              return (
                <div
                  key={h.id}
                  role="tabpanel"
                  id={`informe-hoja-${h.id}`}
                  aria-labelledby={`informe-pestana-${h.id}`}
                  aria-hidden={i !== activa || undefined}
                  className={`${css.hoja} ${clase(i)}`}
                  onAnimationEnd={(e) => e.target === e.currentTarget && setHoja((s) => ({ ...s, previa: null }))}
                >
                  <div className={css.franja}>
                    <Image src="/images/logo-diapsa.webp" alt="DIAPSA" width={300} height={69} />
                    <p>
                      {T.franja}
                      <span>{T.cuenta.replace("{n}", String(i + 1))}</span>
                    </p>
                  </div>
                  <div className={css.papel}>
                    <Contenido />
                  </div>
                  <p className={css.enHoja}>
                    {T.decides} <b>{h.decide}</b> {h.apoyo}
                  </p>
                </div>
              );
            })}
            <button type="button" onClick={() => abre((activa + 1) % TOTAL)} className={`id-js ${css.sigue}`}>
              {HOJAS[activa].sigue}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={activa === TOTAL - 1 ? "M20 12H5M11 6l-6 6 6 6" : "M4 12h15M13 6l6 6-6 6"} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <p className={css.rotulo}>{T.rotulo}</p>
        </div>

        <div ref={nota} data-despeja className={`id-js ${css.nota}`}>
          <p>{T.decides}</p>
          <div className="grid">
            {/* la nota más larga aparta el lugar: nada brinca al cambiar */}
            {HOJAS.map((h, i) => (
              <div key={h.id} aria-hidden="true" className="invisible col-start-1 row-start-1">
                <Nota n={i} />
              </div>
            ))}
            <div key={activa} className={`${css.dice} col-start-1 row-start-1`}>
              <Nota n={activa} />
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {movio && `${T.decides}: ${HOJAS[activa].decide} ${HOJAS[activa].apoyo}`}
        </p>

        <div data-despeja className={css.pide}>
          <h3>{T.formulario}</h3>
          <DescargaRecurso recurso={recurso} interes={T.interes} variante="formulario" />
        </div>
      </div>
    </section>
  );
}
