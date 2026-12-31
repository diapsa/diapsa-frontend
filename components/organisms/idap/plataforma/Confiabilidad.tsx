"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../acomoda";
import css from "./confiabilidad.module.css";
import { C, llena, TRIMESTRES } from "./datos";
import { Aparta, flechas, junta } from "./Piezas";

type Trimestre = (typeof TRIMESTRES)[number];
type OpcionId = "fallas" | "reparar" | "disponible" | "urgente";
/** El bloque más largo de la segunda gráfica: cuatro reparaciones de diez horas. */
const MAYOR = TRIMESTRES[0].reparacion;

const Cruz = () => (
  <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#c81e2b" stroke="#fff" strokeWidth="2" />
    <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const veces = (n: number) => Array.from({ length: n }, (_, k) => k);

/** Lo único que cambia de cada renglón al tocar otra opción. */
const MARCAS: Record<OpcionId, (t: Trimestre) => { dibujo: ReactNode; valor: string }> = {
  fallas: (t) => ({
    valor: llena(C.horas, { n: t.mtbf }),
    dibujo: (
      <div className={css.riel}>
        {veces(t.fallas).map((k) => (
          <span key={k} className={css.cruz} style={{ left: `${((k + 0.5) / t.fallas) * 100}%` }}>
            <Cruz />
          </span>
        ))}
      </div>
    ),
  }),
  reparar: (t) => ({
    valor: llena(C.horas, { n: t.reparacion }),
    dibujo: (
      <div className="flex h-full bg-[#eef4f8]">
        {veces(t.fallas).map((k) => (
          <span key={k} className={css.bloque} style={{ width: `${(t.mttr / MAYOR) * 100}%` }}>
            {llena(C.horas, { n: t.mttr })}
          </span>
        ))}
      </div>
    ),
  }),
  disponible: (t) => ({
    valor: `${t.disponible} %`,
    dibujo: (
      <div className="flex h-full bg-[#c81e2b]">
        <span className={css.lista} style={{ width: `${t.disponible}%` }}>
          {llena(C.parada, { n: t.reparacion })}
        </span>
      </div>
    ),
  }),
  urgente: (t) => ({
    valor: "",
    dibujo: (
      <div className="flex h-full">
        <span className={css.falla} style={{ width: `${t.correctivo}%` }}>
          <span>{t.correctivo} %</span>
        </span>
        <span className={css.programado} style={{ width: `${100 - t.correctivo}%` }}>
          {100 - t.correctivo} %
        </span>
      </div>
    ),
  }),
};

const Numeros = ({ numeros: [antes, despues], unidad }: { numeros: string[]; unidad: string }) => (
  <>
    <p className={`${css.numeros} ${antes.length > 3 ? css.largos : ""}`}>
      <span>
        <span className="block text-base font-semibold leading-tight tracking-normal text-primary">{C.extremos[0]}</span>
        <span className="text-[#5b7f95]">{antes}</span>
      </span>
      <span className="sr-only"> {C.a} </span>
      <svg viewBox="0 0 60 40" className={css.flecha} aria-hidden="true">
        <path d="M4 20h48M38 6l14 14-14 14" fill="none" stroke="currentColor" strokeWidth="7" />
      </svg>
      <span>
        <span className="block text-base font-semibold leading-tight tracking-normal">{C.extremos[1]}</span>
        {despues}
      </span>
    </p>
    <p className="mt-1 text-lg font-bold leading-tight lg:mt-3 lg:text-[1.75rem] lg:leading-tight">{unidad}</p>
  </>
);

/** Los indicadores de confiabilidad en palabras del cliente: dos números y los seis trimestres de donde salen. */
export default function Confiabilidad({ children }: { children: ReactNode }) {
  const [n, setN] = useState(0);
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const abierta = C.opciones[n];
  const marcas = MARCAS[abierta.id as OpcionId];

  const abre = (k: number) => {
    const o = C.opciones[k];
    setN(k);
    setAnuncio(`${o.boton}. De ${o.numeros[0]} a ${o.numeros[1]} ${o.unidad}. ${o.comentario}`);
    acomoda(pieza.current);
  };

  return (
    <section id={C.id} aria-labelledby="id-confiabilidad" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1.5 [&_h2>span]:inline-block">
          <Titulo id="id-confiabilidad" titulo={C.titulo} resalte={C.resalte} />
          <p className="text-lg font-semibold leading-snug lg:mb-1 lg:text-xl">{C.texto}</p>
        </div>
        <div ref={pieza} data-despeja className="id-js mt-3 scroll-mt-18 lg:mt-6 lg:scroll-mt-24">
          <div data-ventana className="scroll-mb-2 lg:scroll-mt-24">
            <div role="group" aria-label={C.aria_opciones} onKeyDown={flechas} className={css.opciones}>
              {C.opciones.map((o, k) => (
                <button key={o.id} type="button" aria-pressed={k === n} onClick={() => abre(k)} className={css.opcion}>
                  {o.boton} <span className={css.sigla}>{o.sigla}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-x-10 gap-y-4 lg:mt-8 xl:gap-x-14 lg:grid-cols-[21.5rem_minmax(0,1fr)] xl:grid-cols-[27rem_minmax(0,1fr)]">
              <div className="flex flex-col">
                <Aparta abierta={n} opciones={C.opciones.map((o) => <Numeros key={o.id} numeros={o.numeros} unidad={o.unidad} />)} />
                <Aparta
                  className="mt-1.5 lg:mt-6"
                  abierta={n}
                  opciones={C.opciones.map((o) => (
                    <p key={o.id} className="text-pretty text-lg leading-snug lg:text-[1.75rem] lg:font-extrabold lg:leading-[1.12] lg:tracking-tight">
                      {junta(o.comentario)}
                    </p>
                  ))}
                />
              </div>
              <div>
                <ol className={css.trimestres}>
                  {TRIMESTRES.map((t, k) => {
                    const { dibujo, valor } = marcas(t);
                    return (
                      <li key={k} className={css.trimestre}>
                        <span className={css.cuando}>{C.trimestres[k]}</span>
                        <div key={abierta.id} className={css.marcas} style={{ "--turno": k } as CSSProperties}>
                          {dibujo}
                        </div>
                        {abierta.id !== "urgente" && <span className={css.valor}>{valor}</span>}
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-base leading-snug lg:mt-3">
                  <Aparta
                    abierta={n}
                    opciones={C.opciones.map((o) => (
                      <ul key={o.id} className="flex min-h-6 flex-wrap items-center gap-x-5">
                        {o.leyenda.map((l, k) => (
                          <li key={l} className="flex items-center gap-2">
                            <span aria-hidden="true" className="flex h-5 w-5">
                              {o.id === "fallas" ? <Cruz /> : <span className={`h-full w-full ${o.id === "reparar" ? "bg-[#c81e2b]" : k ? css.programado : css.falla}`} />}
                            </span>
                            {l}
                          </li>
                        ))}
                      </ul>
                    ))}
                  />
                  <p aria-hidden={n > 0} className={`font-semibold ${n ? "invisible" : ""}`}>
                    {junta(C.nota)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <Aparta
            className="mt-4 border-t-3 border-secondary pt-3 lg:mt-6 lg:pt-4"
            abierta={n}
            opciones={C.opciones.map((o) => (
              <div key={o.id} className="grid gap-x-14 gap-y-1.5 text-base leading-snug lg:grid-cols-2 lg:text-xl lg:leading-snug">
                <p className="text-pretty font-bold">{junta(o.que_es)}</p>
                <p className="text-pretty">{junta(o.cuenta)}</p>
              </div>
            ))}
          />
        </div>
        <p role="status" className="sr-only">
          {anuncio}
        </p>
        <noscript>{children}</noscript>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 lg:mt-7 lg:flex-nowrap">
          <div className="max-w-2xl">
            <p className="text-pretty text-base leading-snug lg:text-lg lg:leading-snug">{junta(C.pie)}</p>
            <p className="mt-1 text-sm leading-tight">{C.rotulo}</p>
          </div>
          <a href={C.boton.href} className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-center text-base font-bold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:w-full lg:shrink-0 lg:text-lg">
            {C.boton.texto}
          </a>
        </div>
      </div>
    </section>
  );
}
