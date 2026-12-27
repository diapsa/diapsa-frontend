"use client";

import { useState, type ReactNode } from "react";
import type { ServiceTierras } from "@/types/servicio";
import Marca from "./Marca";

type Lugar = { left: number; top: number };

interface Props {
  resultado: Pick<ServiceTierras["resultado"], "texto" | "hallazgos" | "abre" | "correccion" | "rotulo">;
  total: number;
  /** Dónde quedó cada rojo en los dos dibujos, en porcentaje. */
  lugares: Record<"ancho" | "alto", Lugar[]>;
  ancho: ReactNode;
  alto: ReactNode;
  /** Lo que tiene cada uno, en corte. Solo cabe en computadora. */
  dibujos: ReactNode[];
}

/**
 * PlanoVivo
 * Cada punto en rojo es un botón. En celular su ficha se queda pegada abajo
 * mientras el plano está a la vista, para no tener que buscarla. Sin
 * JavaScript se leen las cuatro.
 */
export default function PlanoVivo({ resultado, total, lugares, ancho, alto, dibujos }: Props) {
  const { hallazgos, abre, correccion } = resultado;
  const [n, setN] = useState(abre);
  const [bien, setBien] = useState(false);
  const malos = hallazgos.length - (bien ? 1 : 0);
  const cuentas: [number, string, boolean?][] = [
    [total, "medidos"],
    [total - malos, "cumplen", true],
    [malos, "no cumplen", false],
  ];
  const arreglado = (i: number) => bien && i === abre;

  const botones = (formato: "ancho" | "alto") =>
    hallazgos.map((h, i) => (
      <button
        key={h.nombre}
        type="button"
        aria-pressed={i === n}
        aria-controls="tf-hallazgo"
        aria-label={`${h.nombre}: ${arreglado(i) ? `${correccion.valor}, ${correccion.estado.toLowerCase()}` : `${h.valor}, no cumple`}`}
        onClick={() => setN(i)}
        style={{ left: `${lugares[formato][i].left}%`, top: `${lugares[formato][i].top}%` }}
        className="absolute h-16 w-16 -translate-x-1/2 -translate-y-5 cursor-pointer rounded-xs focus-visible:outline-3 focus-visible:outline-primary"
      />
    ));

  return (
    <div data-elegido={n} data-estado={bien ? "bien" : "falla"}>
      <noscript>
        <style>{".tf-hallazgo{display:block!important;margin-bottom:1.5rem}.tf-corrige{display:none!important}.tf-pegada{position:static!important}"}</style>
      </noscript>
      <div className="mt-3 flex flex-col gap-x-8 gap-y-3 lg:flex-row lg:items-end lg:justify-between">
        <p className="text-lg leading-snug text-white/90 lg:text-xl">{resultado.texto}</p>
        <dl className="grid grid-cols-3 gap-x-3 sm:flex sm:gap-x-8" aria-live="polite">
          {cuentas.map(([v, t, si]) => (
            <div key={t} className="flex flex-col-reverse gap-x-2 gap-y-1 sm:flex-row-reverse sm:items-center">
              <dt className="whitespace-nowrap text-base leading-none">{t}</dt>
              <dd className="flex items-center gap-2 text-[1.75rem] font-extrabold leading-none tracking-tight lg:text-[2.25rem]">
                {si !== undefined && <Marca cumple={si} className="h-6 w-6 lg:h-7 lg:w-7" />}
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-x-10 lg:grid-cols-[minmax(0,1.92fr)_minmax(0,1fr)]">
        <div className="self-start bg-white max-lg:mx-auto max-lg:w-full max-lg:max-w-[30rem] lg:p-3">
          <div className="relative lg:hidden">
            {alto}
            {botones("alto")}
          </div>
          <div className="relative hidden lg:block">
            {ancho}
            {botones("ancho")}
          </div>
        </div>
        <div className="tf-pegada relative z-10 max-lg:sticky max-lg:bottom-0 max-lg:-mx-5 max-lg:border-t-4 max-lg:border-secondary max-lg:bg-primary max-lg:px-5 max-lg:pb-3 max-lg:pt-3">
          <div id="tf-hallazgo" aria-live="polite" className="lg:min-h-[33.75rem]">
            {hallazgos.map((h, i) => (
              <div key={h.nombre} className={`tf-hallazgo ${i === n ? "" : "hidden"}`}>
                <h3 className="text-lg font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{h.nombre}</h3>
                <div className="mt-2 hidden overflow-hidden lg:block">{dibujos[i]}</div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2.5 lg:mt-3">
                  <Marca cumple={arreglado(i)} className="h-8 w-8 lg:h-10 lg:w-10" />
                  <span className="text-[1.75rem] font-extrabold leading-none tracking-tight lg:text-[2.25rem]">{arreglado(i) ? correccion.valor : h.valor}</span>
                  {arreglado(i) ? (
                    <span className="text-base font-semibold">
                      {correccion.nota}.
                    </span>
                  ) : (
                    h.limite && <span className="text-base font-semibold lg:text-lg lg:leading-tight">{h.limite}</span>
                  )}
                </p>
                {!arreglado(i) && (
                  <>
                    <p className="mt-2 text-base leading-snug lg:mt-3 lg:text-lg lg:leading-snug">
                      <strong className="font-extrabold">Qué tiene:</strong> {h.tiene}
                    </p>
                    <p className="mt-1 text-base leading-snug lg:text-lg lg:leading-snug">
                      <strong className="font-extrabold">Qué hacer:</strong> {h.hacer} {h.urge && <strong className="font-extrabold text-secondary">{h.urge}</strong>}
                    </p>
                  </>
                )}
                {i === abre && (
                  <button
                    type="button"
                    onClick={() => setBien(!bien)}
                    className={`tf-corrige mt-3 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xs px-6 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:mt-4 lg:min-h-13 lg:w-auto ${bien ? "border-2 border-white hover:bg-white hover:text-primary" : "bg-secondary text-primary hover:bg-white"}`}
                  >
                    {bien ? correccion.regresa : correccion.boton}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-snug text-white/80">{resultado.rotulo}</p>
    </div>
  );
}
