"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { RenglonUltra, ServiceUltrasonido } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Icono, { Colgante, type ClaveIcono } from "./iconos";
import { NBSP } from "./textos";
import { alturas, barras, type ClaseOnda } from "./ondas";
import css from "./ultrasonido.module.css";

type Datos = ServiceUltrasonido["lista"];

/** Con qué dibujo sale cada pendiente y cómo suena: la misma onda que en el juego. */
const COMO: Record<RenglonUltra["id"], { icono: ClaveIcono; onda: ClaseOnda; fuerza: number }> = {
  tablero: { icono: "tablero", onda: "pulsos", fuerza: 0.86 },
  motor8: { icono: "motor", onda: "golpes", fuerza: 1 },
  motor3: { icono: "motor", onda: "siseo", fuerza: 0.72 },
  conexion: { icono: "conexion", onda: "aire", fuerza: 1 },
  manguera: { icono: "manguera", onda: "aire", fuerza: 0.72 },
  filtro: { icono: "filtro", onda: "aire", fuerza: 0.44 },
};

function Pendiente({ r, i, lista, tachado }: { r: RenglonUltra; i: number; lista: Datos; tachado: boolean }) {
  const { icono, onda, fuerza } = COMO[r.id];
  const sigue = tachado && !r.listo;
  const hecho = tachado && r.listo;
  const dice = tachado ? r.sigue : r.cuando;
  return (
    <li style={{ "--i": i } as CSSProperties} data-listo={hecho || undefined} className="grid grid-cols-[2rem_minmax(0,1fr)_5.5rem] items-center max-[379px]:grid-cols-[2rem_minmax(0,1fr)_4.25rem] gap-x-3 border-t border-primary/20 py-2 lg:min-h-[3.625rem] lg:grid-cols-[2rem_2.75rem_12.5rem_minmax(0,1fr)_13.5rem_7.5rem] lg:gap-x-5 lg:py-1">
      <span aria-hidden="true" className="relative max-lg:row-span-2 max-lg:self-start">
        <Colgante n={i + 1} />
        {hecho && (
          <svg viewBox="0 0 24 24" className="absolute -bottom-2 -right-2 h-5 w-5 lg:-bottom-1.5 lg:-right-3 lg:h-6 lg:w-6">
            <circle cx="12" cy="12" r="10.4" fill="#fff" stroke="var(--primary)" strokeWidth="2.2" />
            <path d="M7 12.4L10.6 16L17 8.6" fill="none" stroke="var(--primary)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <Icono id={icono} className="h-11 w-11 max-lg:hidden" />
      <span className={`text-xl font-extrabold leading-tight tracking-tight ${hecho ? "text-primary/75" : ""}`}>
        {hecho && <span className="sr-only">{lista.tachado} </span>}
        <span className={css.raya}>{NBSP(r.donde)}</span>
      </span>
      <span className={`text-pretty text-base leading-snug max-lg:col-span-2 max-lg:col-start-2 max-lg:row-start-2 lg:text-lg lg:leading-tight ${hecho ? "text-primary/75" : ""}`}>
        <span className={css.raya}>{r.hacer}</span>
        <span className="lg:hidden">. </span>
        <strong className={`inline-block whitespace-nowrap font-bold lg:hidden ${sigue ? "text-secondary-dark" : ""}`}>{dice}</strong>
      </span>
      <strong className={`text-balance text-lg font-bold leading-tight max-lg:hidden ${sigue ? "text-secondary-dark" : ""}`}>{NBSP(dice)}</strong>
      <svg viewBox="0 -17 120 34" className="h-auto w-full max-lg:col-start-3 max-lg:row-start-1" aria-hidden="true">
        <path
          d={barras(
            alturas(onda, 30, 5 + i).map((h) => h * fuerza),
            4,
            34,
            2,
          )}
          fill="none"
          stroke="#e08a00"
          strokeWidth="2.5"
          className={css.onda}
        />
      </svg>
    </li>
  );
}

/** Lo que se queda quien lee: las mismas seis cosas del juego, en el orden en que se atienden. Se repara, se vuelve a medir y se tacha. */
export default function Lista({ lista, children }: { lista: Datos; children?: React.ReactNode }) {
  const [vista, setVista] = useState<Datos["vistas"][number]["id"]>("hoy");
  const tachado = vista === "despues";
  const { cuenta } = lista.vistas[tachado ? 1 : 0];
  return (
    <section id="lista" aria-labelledby="us-lista" className="w-full scroll-mt-16 bg-white text-primary">
      <div className="bg-primary pb-9 pt-9 lg:pb-8 lg:pt-8">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="items-end justify-between gap-x-10 text-white lg:flex lg:[&_h2]:shrink-0 lg:[&_h2]:whitespace-nowrap max-lg:[&_h2>span]:inline-block">
            <Titulo id="us-lista" titulo={lista.titulo} resalte={lista.resalte} claro />
            <p className="text-pretty text-lg leading-snug max-lg:mt-2 lg:max-w-[31rem]">{NBSP(lista.texto)}</p>
          </div>
          <div data-despeja className="mt-5 border-t-[10px] border-secondary bg-white px-4 pb-4 pt-3.5 max-lg:-mx-2 lg:px-7">
            <div className="flex items-center justify-between gap-x-6 gap-y-3 pb-3 max-lg:flex-col max-lg:items-stretch">
              <div>
                <h3 className="text-2xl font-extrabold leading-tight tracking-tight">{lista.hoja}</h3>
                <p className="flex flex-wrap gap-x-4 text-base leading-snug">
                  {lista.rotulo}
                  <strong aria-live="polite" className="font-bold">
                    {cuenta}
                  </strong>
                </p>
              </div>
              <div role="group" aria-label={lista.hoja} className="us-js flex">
                {lista.vistas.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={v.id === vista}
                    onClick={() => setVista(v.id)}
                    className={`min-h-12 cursor-pointer border-2 border-primary px-6 text-base font-bold transition-colors not-first:-ml-0.5 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap max-lg:flex-1 max-lg:px-1.5 ${v.id === vista ? "bg-secondary" : "bg-white hover:bg-primary hover:text-white"}`}
                  >
                    {v.boton}
                  </button>
                ))}
              </div>
            </div>
            <ol>
              {lista.renglones.map((r, i) => (
                <Pendiente key={r.id} r={r} i={i} lista={lista} tachado={tachado} />
              ))}
            </ol>
            <p className="border-t border-primary/20 pt-3 text-balance text-xl font-extrabold leading-tight tracking-tight">{lista.cierre}</p>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-6">
        <div data-despeja className="flex items-center justify-between gap-x-8 gap-y-4 max-lg:flex-col max-lg:items-stretch">
          <p className="text-lg leading-snug lg:text-xl lg:leading-snug">
            <strong className="font-extrabold">
              {lista.quien.split(/(?<=,) /).map((t) => (
                <span key={t} className="inline-block whitespace-nowrap">
                  {t}&nbsp;
                </span>
              ))}
            </strong>{" "}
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
