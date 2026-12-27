"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { sinMovimiento } from "./avance";
import { DIAS, mes, type Estado } from "./calculos";
import { Rango } from "./controles";
import Figura from "./figuras";
import css from "./energia.module.css";
import Caratula from "./Medidores";
import { useRecibo } from "./memoria";
import Recibo, { MesPorHora, Voltea } from "./Recibo";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";
const BASTAN = 5;

/**
 * El reverso del recibo: el mismo mes, hora por hora. Al llegar se voltea solo y
 * se apagan cinco noches, una por una: la aguja del recibo no se mueve y la del
 * Código sí. Al primer toque el control es de quien lee. Sin JavaScript ya está
 * volteado y con las cinco.
 */
export default function Reverso({ noches }: { noches: ServiceEnergia["noches"] }) {
  const { planta } = useRecibo();
  const [malas, setMalas] = useState(BASTAN);
  const [frente, setFrente] = useState(false);
  const escena = useRef<HTMLDivElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!escena.current || sinMovimiento()) return;
    const tiempos = espera.current;
    let lista = false;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) {
          if (lista) return;
          lista = true;
          setFrente(true);
          setMalas(0);
          return;
        }
        mira.disconnect();
        if (!lista) return;
        tiempos.push(setTimeout(() => setFrente(false), 600));
        for (let n = 1; n <= BASTAN; n++) tiempos.push(setTimeout(() => setMalas(n), 1500 + n * 380));
      },
      { threshold: 0.6 },
    );
    mira.observe(escena.current);
    return () => {
      mira.disconnect();
      tiempos.forEach(clearTimeout);
    };
  }, []);

  /** Quien toca manda: lo que venía solo ya no llega. */
  const toma = () => {
    espera.current.forEach(clearTimeout);
    espera.current.length = 0;
  };
  const mueve = (n: number) => {
    toma();
    setFrente(false);
    setMalas(n);
  };

  const { fp, dentro, cumple } = mes(malas);
  const { recibo, codigo } = noches;
  const dice = !cumple ? codigo.mal : dentro < 96 ? codigo.apenas : codigo.bien;
  const lado = (nombre: string, que: string, cual: "recibo" | "codigo", valor: number, estado: Estado, texto: string) => (
    <div>
      <p className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{nombre}</p>
      <p className="text-[.9375rem] leading-tight">{que}</p>
      <div className="mt-1.5">
        <Caratula cual={cual} valor={valor} />
      </div>
      <p className="mt-1 flex items-center gap-2 text-base font-extrabold leading-tight tracking-tight lg:text-xl">
        <Figura estado={estado} className="h-7 w-7 lg:h-8 lg:w-8" />
        {texto}
      </p>
    </div>
  );

  return (
    <section id="reverso" className="w-full scroll-mt-16 bg-white pb-6 pt-8 text-primary lg:pb-7 lg:pt-8 [&_h2]:text-balance" aria-labelledby="en-reverso">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="en-reverso" titulo={noches.titulo} resalte={noches.resalte} />
        <p className="mt-2 text-[1.0625rem] leading-snug text-gray-700 lg:text-xl lg:leading-snug">{noches.texto}</p>
        {planta === "media" && (
          <p className="mt-3 border-l-4 border-secondary pl-3 text-base leading-snug lg:text-lg">
            {noches.menos.texto}{" "}
            <a href="#codigo" className={LIGA}>
              {noches.menos.enlace}
            </a>
          </p>
        )}
        <div ref={escena} data-despeja className="mt-4 items-start gap-x-12 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
          <div>
            <div data-lado={frente ? "frente" : undefined}>
              <Voltea className="sm:hidden" frente={<Recibo fp={fp} decimales={3} forma="chica" />} reverso={<MesPorHora malas={malas} forma="chica" />} />
              <Voltea className="max-sm:hidden" frente={<Recibo fp={fp} decimales={3} forma="ancha" />} reverso={<MesPorHora malas={malas} forma="ancha" />} />
            </div>
            <div className="mt-2 flex items-center justify-between gap-4">
              <label htmlFor="en-noches" className="text-base font-extrabold leading-tight tracking-tight lg:text-xl">
                {noches.control}
              </label>
              <button
                type="button"
                onClick={() => {
                  toma();
                  setFrente(!frente);
                }}
                className={`en-js min-h-11 shrink-0 cursor-pointer text-base ${LIGA}`}
              >
                {noches.voltea[frente ? "reverso" : "frente"]}
              </button>
            </div>
            <div className="flex items-center gap-4">
              <output htmlFor="en-noches" className="w-11 shrink-0 text-center text-[2.25rem] font-extrabold leading-none tracking-tight tabular-nums">
                {malas}
              </output>
              <div className="min-w-0 flex-1">
                <Rango id="en-noches" sobre="claro" valor={malas} min={0} max={DIAS} lee={`${malas} noches. ${recibo.nombre}: ${fp.toFixed(3)}, ${recibo.bien}. ${codigo.nombre}: ${dentro.toFixed(1)} % del tiempo, ${dice}`} menos="Una noche mala menos" mas="Una noche mala más" mueve={mueve} />
              </div>
            </div>
          </div>
          <div className="mt-3 lg:row-span-2 lg:mt-0">
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              {lado(recibo.nombre, recibo.que, "recibo", fp, "bien", recibo.bien)}
              {lado(codigo.nombre, codigo.que, "codigo", dentro, cumple ? "bien" : "mal", dice)}
            </div>
            <p className="mt-3 min-h-[4.1rem] text-[1.75rem] font-extrabold leading-[1.15] tracking-tight lg:min-h-[4.6rem] lg:text-[2rem]">
              {malas >= BASTAN ? (
                <>
                  {noches.remate[0]} <span className="block">{noches.remate[1]}</span>
                </>
              ) : (
                noches.pista
              )}
            </p>
            {/* en celular se pliega; en computadora se lee siempre */}
            <details className={`${css.pliega} group mt-2 border-y border-primary/20 lg:mt-3 lg:border-b-0 lg:pt-3`}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold leading-tight tracking-tight focus-visible:outline-3 focus-visible:outline-primary lg:min-h-0 [&::-webkit-details-marker]:hidden">
                {noches.ojo.fuerte}
                <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 lg:hidden" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="text-base leading-snug">{noches.ojo.texto}</p>
              <p className="mt-2 text-base leading-snug max-lg:pb-3 lg:border-t lg:border-primary/20 lg:pt-2">
                {noches.dato}{" "}
                <Link href={noches.enlace.href} prefetch={false} className={`${LIGA} inline-block`}>
                  {noches.enlace.texto}
                </Link>
              </p>
            </details>
          </div>
          <p className="mt-2 text-sm leading-snug text-gray-600 lg:col-start-1 lg:row-start-2">{noches.rotulo}</p>
        </div>
      </div>
    </section>
  );
}
