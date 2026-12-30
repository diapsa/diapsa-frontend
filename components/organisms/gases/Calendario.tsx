"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { ServiceGases } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { Signo } from "../integral/signos";
import { NBSP } from "../ultrasonido/textos";
import { Abierto, TrazoGas } from "./Escena";
import { recuerda, useRecuerdo } from "./memoria";
import Sabes from "./Sabes";
import { Marca } from "./signos";
import css from "./gases.module.css";

type Textos = ServiceGases["calendario"];

/** Con el dedo, hasta aquí todavía puede ser que esté bajando la página. */
const DUDA = 8;

const Flecha = ({ alla }: { alla?: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={alla ? "M8.5 4.5L16 12L8.5 19.5" : "M15.5 4.5L8 12L15.5 19.5"} />
  </svg>
);

/** Las siete hojas colgadas: se tocan, se recorren con las flechas del teclado o se arrastran de lado. */
function Hojas({ c, mes, alElegir }: { c: Textos; mes: number; alElegir: (i: number) => void }) {
  const toque = useRef<{ x0: number; mueve: boolean } | null>(null);
  const debajo = (e: PointerEvent<HTMLElement>) => {
    const caja = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(c.meses.length - 1, Math.floor(((e.clientX - caja.left) / caja.width) * c.meses.length)));
  };
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{c.control}</legend>
      <div
        className="relative grid cursor-pointer touch-pan-y select-none grid-cols-7 gap-1 pt-3 before:absolute before:inset-x-0 before:top-1.5 before:h-1 before:rounded-full before:bg-primary lg:gap-2.5 lg:pt-4 lg:before:top-2 lg:before:h-1.5"
        onPointerDown={(e) => {
          if (e.button === 0) toque.current = { x0: e.clientX, mueve: false };
        }}
        onPointerMove={(e) => {
          const t = toque.current;
          if (!t) return;
          if (!t.mueve) {
            if (Math.abs(e.clientX - t.x0) < DUDA) return;
            t.mueve = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          alElegir(debajo(e));
        }}
        onPointerUp={() => (toque.current = null)}
        onPointerCancel={() => (toque.current = null)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !toque.current?.mueve) toque.current = null;
        }}
      >
        {c.meses.map((m, i) => {
          const esta = i === mes;
          return (
            <label
              key={m.nombre}
              className={`${css.hoja} ${css.pasa} flex min-h-14.5 cursor-pointer flex-col items-center justify-center gap-0.5 border-2 border-primary text-primary has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary lg:min-h-21 lg:gap-1 ${esta ? "translate-y-1.5 bg-secondary shadow-[inset_0_0_0_2px_var(--primary)] lg:translate-y-2" : "bg-white hover:bg-[#fff0d3]"}`}
            >
              <input type="radio" name="gs-mes" value={i} checked={esta} onChange={() => alElegir(i)} className="sr-only" />
              <span className="text-base font-extrabold leading-none tracking-tight lg:text-xl lg:leading-none">
                <span className="lg:hidden" aria-hidden="true">
                  {m.corto}
                </span>
                <span className="max-lg:sr-only">{m.nombre}</span>
              </span>
              {m.marca && (
                <span className="flex items-center gap-1.5 text-base font-bold leading-none">
                  <Marca de={m.marca} className="h-5.5 w-5.5 lg:h-6 lg:w-6" />
                  <span className="max-lg:sr-only">{c.marcas[m.marca]}</span>
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Lo que mide el gas ese mes, sobre el dibujo. */
function Medida({ gas, valor, unidad, cual }: { gas: string; valor: number; unidad: string; cual: "etileno" | "acetileno" }) {
  return (
    <p className={`flex items-center gap-1 border-2 px-1.5 py-1 text-sm max-[379px]:gap-0.5 max-[379px]:px-1 lg:text-base font-bold leading-none lg:grid lg:w-30 lg:grid-cols-[auto_1fr] lg:gap-x-1 lg:gap-y-1.5 lg:px-1.5 lg:py-2 lg:tracking-tight ${cual === "acetileno" ? "border-white bg-[#c81e1e] text-white" : "border-primary bg-white text-primary"}`}>
      <svg viewBox="-15 -15 30 28" className="h-5 w-5 shrink-0 max-[379px]:h-4 max-[379px]:w-4 lg:h-5.5 lg:w-5.5" aria-hidden="true">
        <TrazoGas cual={cual} />
      </svg>
      {gas}
      <strong className="text-lg font-extrabold leading-none tracking-tight tabular-nums lg:col-span-2 lg:text-center lg:text-[1.4375rem] lg:leading-none">
        {valor}
        {"\u00a0"}
        {unidad}
      </strong>
    </p>
  );
}

/**
 * Calendario
 * Entre una muestra y otra pasan seis meses. Quien lee pasa las hojas y ve a la
 * vez tres cosas: lo que ocurre adentro del tanque si nadie hace nada, el papel
 * que sigue diciendo "Bien" y lo que ya le habría dicho el monitor.
 */
export default function Calendario({ calendario: c, children }: { calendario: Textos; children: ReactNode }) {
  const { mes = c.abre } = useRecuerdo();
  const [dice, setDice] = useState("");
  const m = c.meses[mes];
  const elige = (i: number) => {
    if (i === mes || !c.meses[i]) return;
    recuerda({ mes: i });
    const x = c.meses[i];
    const pon: Record<string, string> = { nombre: x.nombre, grande: x.grande.join(" "), papel: x.sin.papel, diceSin: x.sin.dice, textoSin: x.sin.texto, diceCon: x.con.dice, textoCon: x.con.texto };
    setDice(c.lee.replace(/\{(\w+)\}/g, (_, k: string) => pon[k]));
  };
  const [antes, cuanto] = c.margen.split(/(?<=te avisa) /);
  const boton = "inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xs border-2 border-primary bg-white transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-white aria-disabled:hover:text-primary";
  return (
    <section id="meses" aria-labelledby="gs-titulo" className="w-full scroll-mt-16 bg-white py-7 text-primary lg:pb-7 lg:pt-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        {/* en computadora, cada mitad en su renglón */}
        <div className="lg:[&_h2>span]:inline-block">
          <Titulo id="gs-titulo" titulo={c.titulo} resalte={c.resalte} />
        </div>
        <p className="gs-js mt-1.5 text-lg leading-snug lg:mt-2 lg:text-xl lg:leading-snug">{c.texto}</p>

        <div id="gs-mes" className="scroll-mt-16 lg:scroll-mt-24">
          <div className="gs-js sticky top-16 z-20 bg-white pb-2 pt-2 max-lg:-mx-3 max-lg:px-3 lg:static lg:pb-3 lg:pt-3">
            <Hojas c={c} mes={mes} alElegir={elige} />
          </div>

          {/* la llave: de septiembre a enero */}
          <div className="grid grid-cols-7 gap-x-1 max-lg:-mx-3 lg:gap-x-2.5">
            <span aria-hidden="true" className="relative col-span-5 col-start-3 mx-[10%] h-3 border-x-[5px] border-secondary before:absolute before:inset-x-0 before:top-1/2 before:h-[5px] before:-translate-y-1/2 before:bg-secondary lg:h-4.5 lg:border-x-[6px] lg:before:h-1.5" />
            <p className="col-span-7 mt-1 text-balance text-center text-[1.0625rem] font-bold leading-tight tracking-tight lg:col-span-5 lg:col-start-3 lg:mt-0.5 lg:text-[1.5rem] lg:leading-tight">
              {antes} <strong className="whitespace-nowrap font-extrabold">{cuanto}</strong>
            </p>
          </div>

          <div data-despeja className="mt-2.5 border-2 border-primary bg-[#dfe9f0] max-lg:-mx-3 lg:mt-3 lg:grid lg:grid-cols-[minmax(0,53fr)_minmax(0,47fr)]">
            <div className="flex flex-col px-3 pt-2.5 lg:order-2 lg:py-4 lg:pl-2 lg:pr-5">
              <div className="gs-js flex items-center justify-between gap-3 lg:justify-start">
                <button type="button" aria-label={c.anterior} aria-disabled={mes === 0 || undefined} onClick={() => elige(mes - 1)} className={boton}>
                  <Flecha />
                </button>
                <p className="min-w-38 text-center text-[1.375rem] font-extrabold leading-none tracking-tight lg:text-[1.625rem]">{m.nombre}</p>
                <button type="button" aria-label={c.siguiente} aria-disabled={mes === c.meses.length - 1 || undefined} onClick={() => elige(mes + 1)} className={boton}>
                  <Flecha alla />
                </button>
              </div>
              <h3 key={m.nombre} className={`${css.entra} mt-2 min-h-[3.3em] max-lg:mb-2 text-[1.5625rem] font-extrabold leading-[1.1] tracking-[-.025em] lg:my-auto lg:flex lg:min-h-[9.25rem] lg:flex-col xl:min-h-0 lg:justify-center lg:py-3 lg:text-[1.75rem] xl:text-[2.125rem] xl:leading-[1.1]`}>
                <span className="text-balance lg:block">{NBSP(m.grande[0])}</span> <span className="text-balance text-[#9a5200] lg:block">{NBSP(m.grande[1])}</span>
              </h3>
              <div className="max-lg:hidden">
                <Sabes calendario={c} m={m} i={mes} />
              </div>
            </div>
            <div className="relative overflow-hidden lg:order-1 lg:flex lg:flex-col lg:justify-end">
              <p className="absolute left-0 top-0 z-10 bg-primary px-3 py-1.5 text-base font-bold leading-tight text-white max-lg:relative max-lg:text-center lg:px-4 lg:py-2 lg:text-xl lg:leading-tight">{c.tanque}</p>
              {/* en celular el recorte deja la ventana y el monitor */}
              <div className="overflow-hidden max-lg:aspect-[552/304]">
                <Abierto mes={m} alt={`Transformador abierto. ${m.alt}`} className="w-full max-w-none max-lg:-ml-[1.1%] max-lg:-mt-[20.3%] max-lg:w-[127.5%] lg:mt-10" />
              </div>
              <div className="absolute bottom-1.5 right-1.5 z-10 flex gap-1 min-[380px]:gap-1.5 lg:bottom-9 lg:right-2 lg:flex-col">
                {m.acetileno > 0 && <Medida gas={c.gases.acetileno} valor={m.acetileno} unidad={c.gases.unidad} cual="acetileno" />}
                <Medida gas={c.gases.etileno} valor={m.etileno} unidad={c.gases.unidad} cual="etileno" />
              </div>
            </div>
            <div className="px-2 pb-3 pt-2 lg:hidden">
              <Sabes calendario={c} m={m} i={mes} />
            </div>
          </div>
          <p role="status" className="sr-only">
            {dice}
          </p>
          <noscript>{children}</noscript>
        </div>

        <p className="flex items-start gap-3 border-2 border-t-0 border-primary bg-[#fff0d3] px-3 py-3 text-pretty text-lg leading-snug max-lg:-mx-3 lg:items-center lg:px-5">
          <Signo de="precaucion" className="h-8 w-8" />
          <span>
            <strong className="font-extrabold tracking-tight lg:text-xl lg:leading-snug">{c.limite[0]}</strong> {c.limite[1]}
          </span>
        </p>
        <p className="mt-2 text-pretty text-base leading-snug">{c.rotulo}</p>
      </div>
    </section>
  );
}
