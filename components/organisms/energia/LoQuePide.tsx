"use client";

import type { ReactNode } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EnMovimiento from "../vibraciones/EnMovimiento";
import { EligePlanta } from "./controles";
import Figura from "./figuras";
import { useRecibo } from "./memoria";

/** Lo medimos: palomita sobre naranja. No va en este estudio: círculo vacío. */
const Marca = ({ medimos }: { medimos: boolean }) => (
  <svg viewBox="-23 -23 46 46" className="h-6 w-6 shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle r="19" fill={medimos ? "var(--secondary)" : "none"} stroke={medimos ? "var(--secondary)" : "#fff"} strokeWidth="3" />
    {medimos && <path d="M-9 .7L-2.6 7L9.4 -6" stroke="var(--primary)" strokeWidth="5" />}
  </svg>
);

interface Props {
  pide: ServiceEnergia["pide"];
  plantas: ServiceEnergia["plantas"];
  /** La planta con su punto de conexión, hecha en el servidor: con poste o con torre. */
  dibujos: Record<"media" | "alta", ReactNode>;
}

/** Cinco cosas que pide el Código, cuáles le tocan a esa planta y cuáles nunca salen en el recibo. */
export default function LoQuePide({ pide, plantas, dibujos }: Props) {
  const { planta } = useRecibo();
  const columnas = "lg:grid lg:grid-cols-[minmax(0,1fr)_8.25rem_10.25rem] lg:items-center lg:gap-x-4";
  return (
    <section id="codigo" className="w-full scroll-mt-16 bg-primary pt-8 text-white lg:pt-8 [&_h2]:text-balance" aria-labelledby="en-codigo">
      <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-6 lg:pb-5">
        <Titulo id="en-codigo" titulo={pide.titulo} resalte={pide.resalte} claro />
        <div className="mt-4 gap-x-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)]">
          <div className="flex flex-col">
            <p className="mb-2 text-[1.0625rem] leading-snug lg:text-xl">{pide.texto}</p>
            <EligePlanta plantas={plantas} etiqueta={pide.texto} />
            <noscript>
              <p className="text-lg leading-snug">{pide.sinGuion}</p>
            </noscript>
            {/* en celular la cuenta va en el hueco que deja el dibujo */}
            <p aria-live="polite" className="en-js relative z-10 mt-3 text-[1.25rem] font-extrabold leading-[1.15] tracking-tight text-secondary min-[380px]:max-lg:-mb-[4.7rem] min-[380px]:max-lg:min-h-[4.3rem] min-[380px]:max-lg:max-w-[12.5rem] min-[380px]:max-lg:self-end lg:text-[1.75rem] lg:leading-tight">
              {pide.cuenta[planta]}
            </p>
            <EnMovimiento sobre="marino" boton="left-0 bottom-0 lg:left-auto lg:bottom-auto lg:right-1 lg:top-1" className="lg:-ml-3 lg:mt-auto">
              <div className="flex aspect-[100/62] items-end" role="img" aria-label={pide.alt}>
                <div className="w-full">{dibujos[planta === "alta" ? "alta" : "media"]}</div>
              </div>
            </EnMovimiento>
          </div>
          <div data-despeja className="mt-3 lg:mt-0">
            <div className={`border-b-2 border-white pb-1.5 text-[.9375rem] font-semibold max-lg:hidden ${columnas}`} aria-hidden="true">
              {pide.columnas.map((c) => (
                <span key={c} className="leading-tight">
                  {c}
                </span>
              ))}
            </div>
            <ul className="max-lg:mt-2 max-lg:border-t-2 max-lg:border-white">
              {pide.requisitos.map((r) => {
                const toca = r.siempre || planta !== "media";
                return (
                  <li key={r.nombre} className={`relative border-b border-white/25 py-2 transition-colors lg:min-h-[3.8rem] ${columnas} ${toca ? "" : "text-white/65"}`}>
                    <p className="text-base leading-snug max-lg:inline lg:text-[1.0625rem] lg:leading-snug">
                      <strong className="text-lg max-lg:mb-0.5 max-lg:block max-lg:pr-[8.5rem] lg:block font-extrabold leading-tight tracking-tight lg:text-xl lg:leading-tight">{r.nombre}</strong>
                      {r.vara}
                    </p>
                    {" "}
                    <p className="text-base font-semibold leading-snug max-lg:inline lg:leading-tight">
                      <span className="font-normal lg:sr-only">En tu recibo: </span>
                      {r.recibo.toLowerCase()}
                    </p>
                    <p className="flex items-center gap-2 text-base font-bold leading-tight max-lg:absolute max-lg:right-0 max-lg:top-2 max-lg:max-w-[8.6rem]">
                      {toca ? <Marca medimos={r.medimos} /> : <Figura estado="aparte" sobre="marino" className="h-6 w-6" />}
                      {toca ? (r.medimos ? pide.medimos : pide.aparte) : pide.noPide}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 text-[1.0625rem] leading-snug lg:text-xl lg:leading-snug">
              <strong className="font-extrabold">{pide.final.fuerte}</strong> {pide.final.texto}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-snug text-white/80 lg:mt-4">
          <strong className="font-bold text-white">{pide.baja.fuerte}</strong> {pide.baja.texto} {pide.rotulo}
        </p>
      </div>
    </section>
  );
}
