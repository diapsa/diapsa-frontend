"use client";

import { useRef, useState, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../../start/acomoda";
import { pon as llena } from "../../ultrasonido/textos";
import { alterna, ordena, pon, usePlan, type Fluido, type Parte } from "../memoria";
import { PARTES, laParte } from "./datos";
import Dibujo, { Signo } from "./Dibujo";
import Hoja from "./Hoja";
import css from "./plan.module.css";
import T from "./textos.json";

const { anuncio: A } = T;

/** Lo agregado en los demás apartados llega puesto: aquí se completa, se ordena y sale escrito para cotizar. */
export function Plan({ children }: { children: ReactNode }) {
  const plan = usePlan();
  const [dicho, setDicho] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const papel = useRef<HTMLDivElement>(null);
  const van = ordena(plan);

  const toca = (id: Parte) => {
    const { nombre } = laParte(id);
    const pone = !plan.partes.includes(id);
    alterna(id);
    if (!pone) return setDicho(llena(A.quita, "parte", nombre));
    const [primera] = ordena({ ...plan, partes: [...plan.partes, id] });
    setDicho(llena(llena(llena(A.agrega, "parte", nombre), "n", plan.partes.length + 1), "primera", laParte(primera).nombre));
    acomoda(pieza.current);
  };
  /* el botón que se tocó en la hoja desaparece: el foco se queda en la hoja */
  const quita = (id: Parte) => {
    toca(id);
    papel.current?.focus({ preventScroll: true });
  };
  const empieza = (id: Parte) => {
    pon({ primera: id });
    setDicho(llena(A.primero, "primera", laParte(id).nombre));
    papel.current?.focus({ preventScroll: true });
  };

  return (
    <section id="plan" aria-labelledby="sd-plan" className="w-full scroll-mt-16 bg-[#dfe9f0] py-8 text-primary lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <Titulo id="sd-plan" titulo={T.titulo} resalte={T.resalte} />
          <p className="sd-js mt-1.5 text-pretty text-lg leading-snug lg:mt-0 lg:pb-1.5 lg:text-xl lg:leading-tight">{T.texto}</p>
        </div>
        <div ref={pieza} data-despeja className={`sd-js ${css.pieza}`}>
          <div className={css.dibujo}>
            <Dibujo plan={plan} alTocar={toca} />
          </div>
          <div className={css.lleva}>
            <h3 className={css.pregunta}>{T.fluido.pregunta}</h3>
            <div role="group" aria-label={T.fluido.pregunta} className={css.fluidos}>
              {T.fluido.opciones.map(([id, dice]) => (
                <button key={id} type="button" aria-pressed={plan.fluido === id} onClick={() => pon({ fluido: plan.fluido === id ? undefined : (id as Fluido) })}>
                  {dice}
                </button>
              ))}
            </div>
          </div>
          <div className={css.preocupa}>
            <h3 className={css.pregunta}>{T.pregunta}</h3>
            <div role="group" aria-label={T.pregunta} className={css.partes}>
              {PARTES.map(({ id, nombre, detalle }) => (
                <button key={id} type="button" aria-pressed={plan.partes.includes(id)} onClick={() => toca(id)}>
                  <span aria-hidden="true">
                    <Signo va={van.indexOf(id) + 1} />
                  </span>
                  <span>
                    <strong>{nombre}</strong> {detalle}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <Hoja plan={plan} papel={papel} alPoner={empieza} alQuitar={quita} />
          <div className={css.quien}>
            <dl>
              {T.quien.map(([quien, que]) => (
                <div key={quien}>
                  <dt>{quien}</dt>
                  <dd>{que}</dd>
                </div>
              ))}
            </dl>
            <p>{T.rotulo}</p>
          </div>
          <p role="status" className="sr-only">
            {dicho}
          </p>
        </div>
        <noscript>{children}</noscript>
      </div>
    </section>
  );
}
