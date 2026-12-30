"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { DecisionIntegral, ServiceIntegral } from "@/types/servicio";
import AlAparecer from "../aceite/AlAparecer";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import { PLACA, Signo, TrazoSigno } from "./signos";
import { SILUETAS, type Silueta } from "./siluetas";
import css from "./integral.module.css";

type Datos = ServiceIntegral["lista"];

const [COLUMNAS, TOTAL, PASO, LADO] = [8, 40, 66, 60];
/** Dónde está en la planta cada una de las que piden algo: regadas, no en orden. */
const CASILLA: Record<number, number> = { 1: 26, 2: 5, 3: 19, 4: 36, 5: 8, 6: 31 };
/** Las demás, para que no se repitan en fila. */
const CLAVE: Record<string, Silueta> = { m: "motor", b: "bomba", v: "ventilador", c: "compresor", r: "reductor" };
const TIPOS = [..."mbvmcbmrrmbvmbmvbmrmvbmcmvvbmrbmbrmbcmvm"].map((t) => CLAVE[t]);

/** Las 40 máquinas: cada una deja su montón de papeles y se queda en una ficha. */
function Tablero({ lista, viendo }: { lista: Datos; viendo?: number }) {
  const piden = lista.grupos.flatMap((g) => (g.maquinas ?? []).map((m) => ({ ...m, decision: g.id })));
  return (
    <svg viewBox={`0 0 ${COLUMNAS * PASO - (PASO - LADO)} ${5 * PASO - (PASO - LADO)}`} className="block h-auto w-full overflow-visible" role="img" aria-label={lista.alt}>
      <defs>
        {(Object.keys(SILUETAS) as Silueta[]).map((s) => (
          <g key={s} id={`in-s-${s}`}>
            {SILUETAS[s]}
          </g>
        ))}
        <g id="in-monton" stroke="#002e46" strokeWidth="1.6">
          <rect x="13" y="9" width="34" height="43" fill="#c3d3de" transform="rotate(-13 30 30)" />
          <rect x="13" y="9" width="34" height="43" fill="#dfe9f0" transform="rotate(9 30 30)" />
          <rect x="13" y="9" width="34" height="43" fill="#fff" transform="rotate(-3 30 30)" />
          <path d="M20 21H40M20 28H40M20 35H33" stroke="#8fa9b8" strokeWidth="3" transform="rotate(-3 30 30)" />
        </g>
      </defs>
      {Array.from({ length: TOTAL }, (_, i) => {
        const pide = piden.find((p) => CASILLA[p.n] === i);
        const en = `translate(${(i % COLUMNAS) * PASO} ${Math.floor(i / COLUMNAS) * PASO})`;
        return (
          <g key={i} transform={en} style={{ "--i": i } as CSSProperties}>
            <g className={css.ficha}>
              <rect width={LADO} height={LADO} fill="#0b3d58" />
              {!pide && (
                <>
                  <use href={`#in-s-${TIPOS[i]}`} transform="translate(8 9) scale(1.05)" fill="#4f86a5" style={{ "--hueco": "#0b3d58" } as CSSProperties} />
                  <path d="M44.4 50.6L48 54.2L54.6 46.4" fill="none" stroke="#a9d3e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
            </g>
            {pide && (
              <g className={css.pide} style={{ "--n": pide.n } as CSSProperties}>
                <rect x="-3" y="-3" width={LADO + 6} height={LADO + 6} fill="#fff" stroke={viendo === pide.n ? "var(--secondary)" : "#002e46"} strokeWidth={viendo === pide.n ? 6 : 2} />
                <use href={`#in-s-${pide.tipo}`} transform="translate(2.4 21) scale(.9)" fill="#7ba6c0" style={{ "--hueco": "#fff" } as CSSProperties} />
                <text x="5" y="25" fontSize="27" fontWeight="800" fill="#002e46">
                  {pide.n}
                </text>
                <g transform="translate(47 13) scale(.66)">
                  <TrazoSigno de={pide.decision} />
                </g>
              </g>
            )}
            <use href="#in-monton" className={css.monton} />
          </g>
        );
      })}
    </svg>
  );
}

const Placa = ({ de, children }: { de: DecisionIntegral; children: ReactNode }) => (
  <h3 className={`inline-flex items-center gap-2 py-1 pl-1.5 pr-3.5 text-lg font-extrabold leading-tight tracking-tight ${PLACA[de]}`}>
    <Signo de={de} className="h-6.5 w-6.5" />
    {children}
  </h3>
);

/** Una decisión por máquina: seis piden algo y las demás no se tocan. Es un ejemplo ilustrativo. */
export default function Tablero40({ lista, children }: { lista: Datos; children?: ReactNode }) {
  const [viendo, setViendo] = useState<number>();
  const piden = lista.grupos.filter((g) => g.maquinas);
  const bien = lista.grupos.find((g) => g.cuantas);
  return (
    <section id="lista" aria-labelledby="in-lista" className="w-full scroll-mt-16 bg-white text-primary">
      <div className="bg-primary py-9 text-white lg:py-11">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="in-lista" titulo={lista.titulo} resalte={lista.resalte} claro />
          <p className="mt-2 flex flex-wrap items-baseline gap-x-4 text-lg leading-snug lg:text-xl lg:leading-snug">
            {lista.texto} <span className="text-base text-white/90">{lista.rotulo}</span>
          </p>
          <div className="mt-5 grid gap-x-14 gap-y-5 lg:mt-7 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
            <AlAparecer>
              <Tablero lista={lista} viendo={viendo} />
            </AlAparecer>
            <div data-despeja className="lg:row-span-2">
              {piden.map((g) => (
                <div key={g.id} className="not-first:mt-4 lg:not-first:mt-5">
                  <Placa de={g.id}>{g.nombre}</Placa>
                  <ol start={g.maquinas?.[0].n} className="mt-0.5">
                    {g.maquinas?.map((m) => (
                      <li key={m.n} onPointerEnter={() => setViendo(m.n)} onPointerLeave={() => setViendo(undefined)} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-b border-white/25 py-2 lg:min-h-12 lg:grid-cols-[2rem_8.25rem_minmax(0,1fr)] lg:items-center">
                        <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center bg-white text-xl font-extrabold leading-none text-primary max-lg:row-span-2 max-lg:mt-0.5">
                          {m.n}
                        </span>
                        <strong className="text-xl font-extrabold leading-tight tracking-tight">{m.nombre}</strong>
                        <span className="text-balance text-lg leading-snug">{NBSP(m.hacer)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            {bien && (
              <div data-despeja className="lg:self-end">
                <Placa de={bien.id}>{bien.nombre}</Placa>
                <p className="mt-2 flex items-center gap-4 lg:gap-6">
                  <strong className="text-[5rem] font-extrabold leading-[.8] tracking-[-.05em] lg:text-[7rem]">{bien.cuantas}</strong>
                  <span className="max-w-[17rem] text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:text-[1.625rem] lg:leading-tight">{bien.hacer}</span>
                </p>
              </div>
            )}
            <p className="border-t-2 border-secondary pt-3 text-balance text-xl font-extrabold leading-tight tracking-tight lg:col-span-2">{lista.cierre}</p>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-6">
        <div data-despeja className="flex items-center justify-between gap-x-8 gap-y-4 max-lg:flex-col max-lg:items-stretch">
          <p className="text-lg leading-snug lg:text-xl lg:leading-snug">
            <strong className="font-extrabold">
              {lista.quien.split(/(?<=\.) /).map((t) => (
                <span key={t} className="lg:inline-block">
                  {t}{" "}
                </span>
              ))}
            </strong>
            <span className="lg:block">
              {lista.idap.antes}
              <Link href={lista.idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                {lista.idap.texto}
              </Link>
              {lista.idap.sigue}
            </span>
          </p>
          <a href="#contacto" className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {lista.cotiza}
          </a>
        </div>
        {children}
      </div>
    </section>
  );
}
