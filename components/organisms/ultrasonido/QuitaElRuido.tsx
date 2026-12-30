"use client";

import { useRef, useState } from "react";
import type { ClaveUltra, ServiceUltrasonido } from "@/types/servicio";
import { ponNota, ponOpcion } from "./memoria";
import { alturas, azar, barras, type ClaseOnda } from "./ondas";
import css from "./ultrasonido.module.css";

const [POR_SENAL, PASO, ALTO] = [30, 6, 92];
/** Las de en medio de cada tercio suenan a algo; las de las orillas, no. */
const [DESDE, CUANTAS] = [5, 20];
const CLASE: Record<ClaveUltra, ClaseOnda> = { aire: "aire", rodamiento: "golpes", tablero: "pulsos" };
const FUERZA: Record<ClaveUltra, number> = { aire: 0.62, rodamiento: 0.76, tablero: 0.7 };

const a = azar(17);
const RUIDO = barras(
  Array.from({ length: POR_SENAL * 3 }, () => 0.8 + a() * 0.2),
  PASO,
  ALTO,
  PASO / 2,
);

/** La franja del ruido: quitándolo quedan las tres señales que ya estaban ahí, y cada una lleva a la suya. Aquí no suena nada. */
export default function QuitaElRuido({ ruido, notas }: { ruido: ServiceUltrasonido["apertura"]["ruido"]; notas: Record<ClaveUltra, string> }) {
  const [listo, setListo] = useState(false);
  const primera = useRef<HTMLAnchorElement>(null);
  const quita = () => {
    setListo(true);
    requestAnimationFrame(() => primera.current?.focus({ preventScroll: true }));
  };
  return (
    <div className="us-ruido relative h-37 overflow-hidden bg-[#001526] text-white lg:h-40">
      <p aria-live="polite" className="absolute inset-x-0 top-2.5 px-4 text-base font-bold leading-none lg:px-5">
        <span className={listo ? "hidden" : "us-js"}>{ruido.pregunta}</span>
        <span className={listo ? "" : "us-oculto hidden"}>{ruido.listo}</span>
      </p>
      <svg viewBox={`0 ${-ALTO / 2} ${POR_SENAL * 3 * PASO} ${ALTO}`} preserveAspectRatio="none" className="absolute inset-x-0 top-9 h-[4.25rem] w-full lg:h-[4.75rem]" role="img" aria-label={listo ? ruido.altListo : ruido.alt}>
        {ruido.senales.map(({ id }, i) => (
          <path
            key={id}
            d={barras(
              alturas(CLASE[id], CUANTAS, 7).map((h) => h * FUERZA[id]),
              PASO,
              ALTO,
              (i * POR_SENAL + DESDE + 0.5) * PASO,
            )}
            stroke="var(--secondary)"
            strokeWidth="3.4"
          />
        ))}
        <path d={RUIDO} stroke="#5b7284" strokeWidth="4.2" className={`${css.ruido} us-gris`} data-listo={listo || undefined} />
      </svg>
      {!listo && (
        <button type="button" onClick={quita} className="us-js absolute bottom-3 left-1/2 inline-flex min-h-12 -translate-x-1/2 cursor-pointer items-center justify-center whitespace-nowrap rounded-xs bg-white px-7 text-base font-bold text-primary shadow-[0_0_0_5px_#001526] transition-colors hover:bg-secondary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">
          {ruido.quita}
        </button>
      )}
      <div className={`us-senales absolute inset-x-0 bottom-0 top-8 grid-cols-3 ${listo ? "grid" : "hidden"}`}>
        {ruido.senales.map(({ id, nombre }, i) => (
          <a
            key={id}
            ref={i === 0 ? primera : undefined}
            href="#us-juego"
            onClick={() => {
              ponOpcion(id);
              ponNota(notas[id]);
            }}
            className="flex items-end justify-center pb-3 text-base font-bold leading-none underline decoration-secondary decoration-2 underline-offset-[6px] transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white lg:text-lg lg:leading-none"
          >
            {nombre}
          </a>
        ))}
      </div>
    </div>
  );
}
