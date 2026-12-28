"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { ServiceTermo } from "@/types/servicio";
import { PARES } from "./pares";
import css from "./termografia.module.css";

type Paso = ServiceTermo["rastro"]["pasos"][number];
/** Medidas de cada termograma: junto a su foto, los dos quedan del mismo alto. */
const TERMICA = { bombas: [1000, 882], arrancadores: [900, 567] } as const;
const CARPETA = "/images/servicios/termografia-infrarroja/";

/** Foto y termograma, uno junto al otro. */
function Evidencia({ id, alt, vistas }: { id: keyof typeof TERMICA; alt: [string, string]; vistas: [string, string] }) {
  const { foto, termica, ancho, alto } = PARES[id];
  const [an, al] = TERMICA[id];
  const cuadros = [
    { src: foto, ancho, alto, alt: alt[0] },
    { src: termica, ancho: an, alto: al, alt: alt[1] },
  ];
  return (
    <div className="grid gap-x-2 lg:gap-x-3" style={{ gridTemplateColumns: cuadros.map((c) => `minmax(0,${(c.ancho / c.alto).toFixed(3)}fr)`).join(" ") }}>
      {cuadros.map((c, i) => (
        <figure key={c.src}>
          <Image src={CARPETA + c.src} alt={c.alt} width={c.ancho} height={c.alto} sizes="(min-width: 64rem) 26rem, 50vw" className={`block h-auto w-full ${i ? css.barrido : ""}`} />
          <figcaption className="mt-1 text-[.9375rem] font-bold leading-tight lg:text-base">{vistas[i]}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * El caso de las dos bombas, contado en tres paradas. El dibujo dice por dónde
 * vamos y las fotos lo prueban; en la última ya no hay foto y queda la respuesta.
 */
export default function SigueElRastro({ rastro, children }: { rastro: ServiceTermo["rastro"]; children: ReactNode }) {
  const [paso, setPaso] = useState(0);
  /** La causa no se nombra hasta que alguien llega a ella. */
  const [llego, setLlego] = useState(false);
  const { pasos } = rastro;
  const ultimo = pasos.length - 1;
  const ve = (i: number) => {
    setPaso(i);
    if (i === ultimo) setLlego(true);
  };

  const respuesta = (p: Paso) =>
    p.alt && p.id !== "valvula" ? (
      <Evidencia id={p.id} alt={p.alt} vistas={rastro.vistas} />
    ) : (
      <p className="max-w-[40rem] border-l-8 border-secondary pl-4 text-[1.75rem] font-extrabold leading-[1.08] tracking-[-.03em] lg:mt-6 lg:pl-6 lg:text-[clamp(1.9rem,2.95vw,2.65rem)] lg:leading-[1.15]">
        {rastro.remate[0]} <span className="block">{rastro.remate[1]}</span>
      </p>
    );

  return (
    <div className="mt-4 lg:mt-5">
      <p id="tm-rastro-p" className="en-js mb-2.5 text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{rastro.control}</p>
      <div role="group" aria-labelledby="tm-rastro-p" className="en-js grid grid-cols-3">
        {pasos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={i === paso}
            aria-controls="tm-rastro"
            onClick={() => ve(i)}
            className="group/b relative flex cursor-pointer flex-col items-start pb-1 text-left focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {/* el rastro avanza de un botón al otro */}
            {i > 0 && <span className={`absolute left-0 top-[1.2rem] h-1.5 w-full -translate-x-full ${i <= paso ? "bg-secondary" : "bg-primary/20"}`} aria-hidden="true" />}
            <span className={`relative z-[1] flex h-11 w-11 items-center justify-center rounded-full border-[3px] text-xl font-extrabold leading-none transition-colors ${i === paso ? "border-primary bg-secondary" : i < paso ? "border-secondary bg-white" : "border-primary bg-white group-hover/b:bg-[#ffe6b8]"}`}>{i + 1}</span>
            <span className={`mt-1.5 block pr-2 text-base font-extrabold leading-tight tracking-tight max-[400px]:text-[.9375rem] lg:text-2xl ${i === paso ? "underline decoration-secondary decoration-4 underline-offset-4" : ""}`}>{(!llego && p.tapado) || p.boton}</span>
          </button>
        ))}
      </div>

      <div id="tm-rastro" data-paso={paso + 1} className="mt-4 items-start gap-x-10 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
        <div>
        <div aria-live="polite" className="lg:grid">
          {pasos.map((p, i) => (
            <div key={p.id} className={`tm-todo lg:col-start-1 lg:row-start-1 ${i === paso ? "" : "max-lg:hidden lg:invisible"}`}>
              <p className="mb-3 text-lg font-semibold leading-snug lg:text-2xl lg:leading-snug">{p.texto}</p>
              {/* al llegar se vuelve a montar para que la cámara pase otra vez */}
              <div key={i === paso ? "ve" : "no"}>{respuesta(p)}</div>
              <p className="mt-2 text-sm leading-snug text-gray-600">{p.alt ? rastro.rotulo : rastro.sinFoto}</p>
            </div>
          ))}
        </div>
        {/* un solo botón que cambia de nombre: quien usa teclado no pierde su lugar */}
        <button
          type="button"
          aria-controls="tm-rastro"
          onClick={() => ve(paso === ultimo ? 0 : paso + 1)}
          className={`en-js mt-3 inline-flex min-h-13 cursor-pointer items-center justify-center gap-3 rounded-xs border-2 px-6 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:w-full lg:text-lg ${paso === ultimo ? "border-primary hover:bg-primary hover:text-white" : "border-secondary bg-secondary hover:border-primary hover:bg-primary hover:text-white"}`}
        >
          {rastro.avanza[paso]}
          <svg viewBox="0 0 24 24" className={`h-5 w-5 ${paso === ultimo ? "-order-1 rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12H20M13 5L20 12L13 19" />
          </svg>
        </button>
        </div>
        <figure data-despeja className="max-lg:mt-3">
          {children}
          <figcaption className="mt-1.5 text-sm leading-snug text-gray-600">{rastro.dibujo}</figcaption>
        </figure>
      </div>
    </div>
  );
}
