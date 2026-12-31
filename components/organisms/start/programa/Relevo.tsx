"use client";

import { useRef, useState, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../acomoda";
import { NBSP } from "../../ultrasonido/textos";
import { R, TAREAS, tramo, type Quien, type Tarea } from "./datos";
import css from "./relevo.module.css";

const MESES = Array.from({ length: 12 }, (_, i) => i + 1);
const QUIENES = Object.keys(R.quien) as Quien[];
const lee = (t: Tarea) => t.tramos.map((x) => `${R.quien[x.quien]}, ${tramo(x).toLowerCase()}`).join(". ");

/** Lo que contesta una tarea: quién la lleva en cada tramo y qué pone la planta. */
const Panel = ({ tarea, visible }: { tarea: Tarea; visible: boolean }) => (
  <div aria-hidden={!visible || undefined} className={`col-start-1 row-start-1 flex min-w-0 flex-col ${visible ? css.entra : "invisible"}`}>
    <div className="px-4.5 pb-3 pt-4 lg:px-7 lg:pb-5 lg:pt-6">
      <p className="text-balance text-[1.625rem] font-extrabold leading-[1.02] tracking-[-.035em] lg:text-[2.125rem] lg:leading-none">{NBSP(tarea.grande)}</p>
      <ol className={`mt-3 lg:mt-5 ${css.claro}`}>
        {tarea.tramos.map((t) => (
          <li key={t.de} className="grid grid-cols-[.875rem_minmax(0,1fr)] gap-3.5 border-t border-primary/25 py-2 lg:gap-4 lg:py-3">
            <span aria-hidden="true" className={`rounded-xs ${css.tramo}`} data-quien={t.quien} />
            <div>
              <p className="flex flex-wrap items-baseline gap-x-2.5">
                <strong className="text-lg font-extrabold leading-tight tracking-[-.015em] lg:text-xl lg:leading-tight">{R.quien[t.quien]}</strong>
                <span className="text-base font-semibold leading-tight text-primary/80">{tramo(t)}</span>
              </p>
              <p className={`mt-0.5 text-pretty text-base leading-snug ${tarea.tramos.length > 1 ? "lg:text-lg lg:leading-snug" : "lg:mt-1.5 lg:text-xl lg:leading-snug"}`}>{NBSP(t.texto)}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="mt-auto bg-[#dfe9f0] px-4.5 py-3 lg:px-7 lg:py-4">
      <p className="text-base font-extrabold leading-tight">{R.pones}</p>
      <p className="mt-0.5 text-pretty text-base leading-snug lg:text-lg lg:leading-snug">{NBSP(tarea.pones)}</p>
    </div>
  </div>
);

/** Quién hace cada tarea a lo largo del año: se toca la tarea y el panel dice quién, cuándo y qué pone la planta. */
export default function Relevo({ children }: { children: ReactNode }) {
  const [id, setId] = useState(R.abre);
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const toca = (t: Tarea) => {
    setId(t.id);
    setAnuncio(`${t.nombre}. ${t.grande} ${t.tramos.map((x) => `${R.quien[x.quien]}, ${tramo(x).toLowerCase()}: ${x.texto}`).join(" ")} ${R.pones}: ${t.pones}`);
    acomoda(pieza.current);
  };

  return (
    <section id="relevo" aria-labelledby="st-relevo" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:py-13">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10 [&_h2>span]:inline-block">
          <Titulo id="st-relevo" titulo={R.titulo} resalte={R.resalte} claro />
          <p className="st-js mt-2 text-lg leading-snug lg:mt-0 lg:pb-1 lg:text-xl lg:leading-tight">{R.texto}</p>
        </div>
        <div className="st-js">
          <div ref={pieza} data-despeja className="mt-3 scroll-mt-18 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="flex flex-col">
              <div aria-hidden="true" className={`${css.renglon} h-7 text-sm font-semibold lg:h-8 lg:text-base`}>
                <span>{R.mes}</span>
                <span className={css.doce}>
                  {MESES.map((m) => (
                    <span key={m} className={`text-center ${m % 3 === 1 ? "" : "max-sm:invisible"}`}>
                      {m}
                    </span>
                  ))}
                </span>
              </div>
              <div role="group" aria-label={`${R.titulo} ${R.resalte}`} className="grid flex-1">
                {TAREAS.map((t) => (
                  <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => toca(t)} className={`${css.renglon} ${css.tarea}`}>
                    <span className="text-balance pr-1.5 text-base font-bold leading-[1.1] tracking-[-.015em] lg:text-lg lg:leading-[1.1]">{t.nombre}</span>
                    <span className="sr-only">{`. ${lee(t)}`}</span>
                    <span aria-hidden="true" className={`${css.doce} ${css.riel}`}>
                      {t.tramos.map((x) => (
                        <span key={x.de} className={css.tramo} data-quien={x.quien} style={{ gridColumn: `${x.de} / ${x.a + 1}` }}>
                          <span className={css.nombre}>{R.quien[x.quien]}</span>
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div data-ventana className="grid bg-white text-primary">
              {/* las seis ocupan la misma celda: el panel mide siempre lo que la más larga */}
              {TAREAS.map((t) => (
                <Panel key={t.id} tarea={t} visible={t.id === id} />
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">
            {anuncio}
          </p>
        </div>
        <noscript>{children}</noscript>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-base leading-tight">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 font-semibold lg:gap-x-7">
            {QUIENES.map((q) => (
              <li key={q} className="flex items-center gap-2">
                <span aria-hidden="true" className={`h-4 w-7 lg:w-8 ${css.tramo}`} data-quien={q} />
                {R.quien[q]}
              </li>
            ))}
          </ul>
          <p className="text-sm leading-snug text-white/90 lg:ml-auto">{R.rotulo}</p>
        </div>
      </div>
    </section>
  );
}
