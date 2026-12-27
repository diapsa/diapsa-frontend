"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { ServiceTierras } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { RECORRIDO, REGLA, lectura, zona } from "./curva";
import css from "./tierras.module.css";

type Carril = { left: number; width: number; top: number };

/**
 * MueveEstaca
 * La cabeza de la estaca es la perilla: se arrastra ahí o en cualquier parte
 * del dibujo; con teclado, las flechas. Los dos dibujos (computadora y celular)
 * vienen hechos del servidor y se acomodan con dos variables de CSS. Sin
 * JavaScript la estaca queda cerca del 62 %, con el valor bueno.
 */
export default function MueveEstaca({ medicion, carril, ancho, alto, pantalla }: { medicion: Pick<ServiceTierras["medicion"], "titulo" | "resalte" | "texto" | "control" | "lecturas" | "rotulo">; carril: Record<"ancho" | "alto", Carril>; ancho: ReactNode; alto: ReactNode; pantalla: ReactNode }) {
  const [p, setP] = useState(REGLA);
  /** Quien ya la movió no necesita que se lo pidan. */
  const [movida, setMovida] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const [min, max] = RECORRIDO;
  const z = zona(p);
  const [fuerte, resto] = medicion.lecturas[z];
  const mueve = (v: number) => {
    setP(v);
    setMovida(true);
  };

  /* La historia empieza mal: la estaca junto al registro y una lectura que engaña. */
  useEffect(() => {
    if (!caja.current) return;
    const mira = new IntersectionObserver(() => {
      setP(min + 0.02);
      mira.disconnect();
    });
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, [min]);

  const arrastra = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const c = carril[matchMedia("(min-width: 64rem)").matches ? "ancho" : "alto"];
    const q = ((e.clientX - left) / width) * 100;
    const v = min + ((q - c.left) / c.width) * (max - min);
    mueve(Math.round(Math.min(max, Math.max(min, v)) * 100) / 100);
  };

  const estilo = {
    "--p": p,
    "--y": lectura(p),
    "--l1": `${carril.alto.left}%`,
    "--w1": `${carril.alto.width}%`,
    "--t1": `${carril.alto.top}%`,
    "--l2": `${carril.ancho.left}%`,
    "--w2": `${carril.ancho.width}%`,
    "--t2": `${carril.ancho.top}%`,
  } as CSSProperties;

  return (
    <div data-zona={z} data-movida={movida ? "si" : "no"} style={estilo}>
      <Titulo id="tf-medicion" titulo={medicion.titulo} resalte={medicion.resalte} claro />
      <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{medicion.texto}</p>
      {/* en computadora la lectura va en el hueco que deja la gráfica, sobre el aparato */}
      <div className="relative z-10 mt-3 flex items-center gap-4 lg:mt-4 lg:h-0 lg:items-start">
        <div className="w-[7.75rem] shrink-0 lg:hidden">{pantalla}</div>
        <p className="flex min-h-[5.25rem] flex-col justify-center text-base leading-snug lg:block lg:max-w-[12rem] lg:border-l-4 lg:border-secondary lg:pl-4 xl:max-w-[14.5rem]">
          <span className="block text-xl font-extrabold leading-tight tracking-tight lg:text-[1.75rem] lg:leading-tight">{fuerte}</span>
          {resto}
        </p>
      </div>
      <div ref={caja} className="relative mx-auto mt-1 max-sm:-mx-5 sm:max-w-[30rem] lg:mt-2 lg:max-w-[66rem]">
        <div onPointerDown={arrastra} onPointerMove={arrastra} className="cursor-grab touch-pan-y select-none active:cursor-grabbing">
          <div className="lg:hidden">{alto}</div>
          <div className="hidden lg:block">{ancho}</div>
          <div className="pointer-events-none absolute -inset-x-[50vw] -mt-4 h-[1.125rem] bg-gradient-to-b from-transparent to-primary" aria-hidden="true" />
        </div>
        <input
          id="tf-estaca"
          type="range"
          min={min}
          max={max}
          step={0.01}
          value={p}
          onChange={(e) => mueve(Number(e.target.value))}
          aria-label={medicion.control}
          aria-valuetext={`${Math.round(p * 100)} % de la distancia. ${fuerte} ${resto}`}
          className={`${css.perilla} absolute left-[calc(var(--l1)-1.25rem)] top-[var(--t1)] z-10 w-[calc(var(--w1)+2.5rem)] -translate-y-1/2 scroll-mt-80 lg:left-[calc(var(--l2)-1.25rem)] lg:top-[var(--t2)] lg:w-[calc(var(--w2)+2.5rem)]`}
        />
      </div>
      <p className="mt-3 text-sm leading-snug text-white/80 lg:text-center">{medicion.rotulo}</p>
    </div>
  );
}
