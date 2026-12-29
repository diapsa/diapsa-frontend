"use client";

import { useEffect, useRef, useState } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { sinMovimiento } from "./avance";
import { DIAS, mes, type Estado } from "./calculos";
import { Rango, SoloMedia } from "./controles";
import Figura from "./figuras";
import Caratula from "./Medidores";
import Recibo, { MesPorHora, Voltea } from "./Recibo";
import css from "./energia.module.css";

const BASTAN = 5;

/**
 * Por qué no se había enterado: el mismo mes, hora por hora. Al llegar el recibo
 * se voltea solo y se apagan cinco noches, una por una: su aguja casi no se mueve
 * y la del Código sí. Al primer toque el control es de quien lee. Sin JavaScript
 * ya está volteado y con las cinco.
 */
export default function Reverso({ noches }: { noches: ServiceEnergia["noches"] }) {
  const [malas, setMalas] = useState(BASTAN);
  const [frente, setFrente] = useState(false);
  /** Lo que se oye al usar los botones; la barra ya lo dice sola. */
  const [oye, setOye] = useState("");
  const escena = useRef<HTMLDivElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toco = useRef(false);

  useEffect(() => {
    if (!escena.current || sinMovimiento()) return;
    const tiempos = espera.current;
    let lista = false;
    const mira = new IntersectionObserver(
      ([v]) => {
        /* en una pantalla baja la escena no cabe: basta con media pantalla */
        const seVe = v.intersectionRatio >= 0.6 || (innerHeight < 500 && v.intersectionRect.height > innerHeight * 0.5);
        if (!seVe) {
          if (lista || toco.current) return;
          lista = true;
          setFrente(true);
          setMalas(0);
          return;
        }
        mira.disconnect();
        if (!lista || toco.current) return;
        tiempos.push(setTimeout(() => setFrente(false), 600));
        for (let n = 1; n <= BASTAN; n++) tiempos.push(setTimeout(() => setMalas(n), 1500 + n * 380));
      },
      { threshold: Array.from({ length: 13 }, (_, k) => k / 20) },
    );
    mira.observe(escena.current);
    return () => {
      mira.disconnect();
      tiempos.forEach(clearTimeout);
    };
  }, []);

  const { recibo, codigo } = noches;
  /** Las dos respuestas con `n` noches malas, y cómo se oyen. */
  const cuenta = (n: number) => {
    const { fp, dentro, cumple } = mes(n);
    const dice = !cumple ? codigo.mal : dentro < 96 ? codigo.apenas : codigo.bien;
    return { fp, dentro, cumple, dice, lee: `${n} ${n === 1 ? "noche" : "noches"}. ${recibo.nombre}: ${fp.toFixed(3)}, ${recibo.bien}. ${codigo.nombre}: ${dentro.toFixed(1)} % del tiempo, ${dice}` };
  };
  const { fp, dentro, cumple, dice, lee } = cuenta(malas);

  /** Quien toca manda: lo que venía solo ya no llega. */
  const mueve = (n: number) => {
    toco.current = true;
    setOye(document.activeElement?.id === "en-noches" ? "" : cuenta(n).lee);
    espera.current.forEach(clearTimeout);
    espera.current.length = 0;
    setFrente(false);
    setMalas(n);
  };

  const lado = (nombre: string, que: string, cual: "recibo" | "codigo", valor: number, seLee: string, estado: Estado, texto: string) => (
    <div>
      <p className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{nombre}</p>
      <p className="text-base leading-tight text-white/90">{que}</p>
      <div className="mt-2">
        <Caratula cual={cual} valor={valor} />
        <span className="sr-only">{seLee}</span>
      </div>
      <p className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap text-base font-extrabold leading-tight tracking-tight sm:gap-2 lg:text-xl">
        <Figura estado={estado} sobre="marino" className="h-7 w-7 sm:h-8 sm:w-8" />
        {texto}
      </p>
    </div>
  );

  return (
    <section id="reverso" className="w-full scroll-mt-16 bg-primary py-9 text-white [&_h2]:text-balance" aria-labelledby="en-reverso">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div data-despeja className={css.dosIdeas}>
          <Titulo id="en-reverso" titulo={noches.titulo} resalte={noches.resalte} claro />
        </div>
        <p className="mt-3 text-lg leading-snug text-white/90 lg:text-xl lg:leading-snug">{noches.texto}</p>
        <SoloMedia className="mt-3 max-w-[56rem] border-l-4 border-secondary pl-3 text-base leading-snug lg:text-lg lg:leading-snug">{noches.menos}</SoloMedia>
        <div ref={escena} data-despeja className="mt-5 items-start gap-x-12 lg:grid lg:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)]">
          <div>
            <div data-lado={frente ? "frente" : undefined}>
              <Voltea className="sm:hidden" frente={<Recibo fp={fp} decimales={3} forma="chica" />} reverso={<MesPorHora malas={malas} forma="chica" />} />
              <Voltea className="max-sm:hidden" frente={<Recibo fp={fp} decimales={3} forma="ancha" />} reverso={<MesPorHora malas={malas} forma="ancha" />} />
            </div>
            <label htmlFor="en-noches" className="en-js mt-3 block text-lg font-extrabold leading-tight tracking-tight lg:text-xl">
              {noches.control}
            </label>
            <div className="en-js mt-1 flex items-center gap-4">
              <output htmlFor="en-noches" aria-live="off" className="w-11 shrink-0 text-center text-[2.25rem] font-extrabold leading-none tracking-tight tabular-nums text-secondary">
                {malas}
              </output>
              <div className="min-w-0 flex-1">
                <Rango id="en-noches" valor={malas} min={0} max={DIAS} lee={lee} menos="Una noche mala menos" mas="Una noche mala más" mueve={mueve} />
              </div>
            </div>
            <p className="sr-only" aria-live="polite">{oye}</p>
          </div>
          <div className="mt-6 lg:mt-0">
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              {lado(recibo.nombre, recibo.que, "recibo", fp, fp.toFixed(3), "bien", recibo.bien)}
              {lado(codigo.nombre, codigo.que, "codigo", dentro, `${dentro.toFixed(1)} %`, cumple ? "bien" : "mal", dice)}
            </div>
            <p className="mt-5 min-h-[2.3em] text-[1.75rem] font-extrabold leading-[1.15] tracking-tight text-secondary max-[379px]:text-[1.5rem] xl:text-[2.125rem]">
              {malas >= BASTAN ? (
                <>
                  {noches.remate[0]} <span className="block">{noches.remate[1]}</span>
                </>
              ) : (
                noches.pista
              )}
            </p>
            <p className="mt-4 border-l-4 border-secondary pl-4 text-lg leading-snug lg:text-xl lg:leading-snug">
              {noches.final.texto} <strong className="font-extrabold">{noches.final.fuerte}</strong>
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-snug text-white/80">{noches.rotulo}</p>
      </div>
    </section>
  );
}
