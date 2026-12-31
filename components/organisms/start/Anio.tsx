"use client";

import { useRef, useState, type ReactNode } from "react";
import datos from "@/data/diapsa-start.json";
import Titulo from "../balanceo/Titulo";
import Barra from "./Barra";
import Lienzo from "./Lienzo";
import { CASOS, MESES, type Caso, type CasoId, type Momento } from "./medidas";
import { elige, useElegido } from "./memoria";
import Respuesta from "./Respuesta";

const { anio: a } = datos;
const llena = (molde: string, v: Record<string, string>) => molde.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const lee = ({ nombre, grande, texto, sobra, meses }: Caso, momento: Momento) => {
  const m = MESES.find((x) => x.id === momento);
  return m ? llena(a.anuncio.mes, { mes: m.mes, etapa: m.etapa, titulo: m.titulo, texto: m.texto, detalle: meses[m.id] }) : llena(a.anuncio.caso, { nombre, grande, texto, sobra });
};

const elCaso = (id: CasoId) => CASOS.find((c) => c.id === id)!;

/** Quien lee dice dónde se quedó, la página le contesta por dónde empieza y le enseña su año sobre la misma planta. */
export default function Anio({ children }: { children: ReactNode }) {
  /* abre contestando el primer caso; al formulario solo llega lo que se toca */
  const id = useElegido() ?? CASOS[0].id;
  const [momento, setMomento] = useState<Momento>("0");
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const casos = useRef<HTMLDivElement>(null);
  const caso = elCaso(id);

  /* si la respuesta no cupo, sube lo que se tocó, los casos o la planta con sus meses, para verlos juntos */
  const acomoda = (tocado: HTMLElement | null) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const caja = pieza.current;
        const boton = caja?.querySelector("[data-sigue]");
        if (!caja || !boton || !tocado) return;
        const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        if (matchMedia("(min-width: 64rem)").matches) return caja.scrollIntoView({ block: "nearest", behavior });
        if (boton.getBoundingClientRect().bottom <= innerHeight && tocado.getBoundingClientRect().top >= 64) return;
        tocado.scrollIntoView({ block: "start", behavior });
      }),
    );
  const ve = (nuevo: Momento, c = caso, tocado = pieza.current) => {
    setMomento(nuevo);
    setAnuncio(lee(c, nuevo));
    acomoda(tocado);
  };
  /* el último paso cambia el botón por un enlace: el foco pasa a él */
  const sigue = (nuevo: Momento) => {
    ve(nuevo);
    requestAnimationFrame(() => document.activeElement === document.body && pieza.current?.querySelector<HTMLElement>("a[data-sigue]")?.focus({ preventScroll: true }));
  };
  const toca = (nuevo: CasoId) => {
    elige(nuevo);
    ve("0", elCaso(nuevo), casos.current);
  };

  return (
    <section id="anio" aria-labelledby="st-anio" className="w-full scroll-mt-16 bg-white py-8 text-primary lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <Titulo id="st-anio" titulo={a.titulo} resalte={a.resalte.replaceAll(" ", "\u00a0")} />
          <p className="st-js mt-1.5 text-lg leading-snug lg:mt-0 lg:pb-1.5 lg:text-xl lg:leading-tight">{a.texto}</p>
        </div>
        <div className="st-js">
          <div ref={casos} role="group" aria-label={a.grupoCasos} className="mt-3 grid scroll-mt-18 grid-cols-2 gap-1.5 lg:mt-4 lg:grid-cols-5 lg:gap-2.5">
            {CASOS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === id}
                onClick={() => toca(c.id)}
                className={`min-h-12 cursor-pointer rounded-xs border-2 border-primary px-2 py-1 text-balance text-center text-base font-bold leading-[1.1] transition-colors last:max-lg:col-span-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:text-lg lg:leading-[1.1] ${c.id === id ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
              >
                {c.nombre}
              </button>
            ))}
          </div>
          <div ref={pieza} data-despeja className="mt-2 scroll-mt-16 border-primary max-lg:-mx-5 max-lg:border-y-2 lg:mt-2.5 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:border-2">
            <div className="flex flex-col border-primary lg:border-r-2">
              <Lienzo caso={caso} momento={momento} />
              <Barra momento={momento} alTocar={(m) => ve(m)} />
            </div>
            <div className="grid px-5 py-3 lg:px-8 lg:py-6">
              {/* aparta el lugar de las más largas: así nada brinca al tocar */}
              <Respuesta caso={elCaso("sefue")} momento="0" molde />
              <Respuesta caso={elCaso("reporte")} momento="3" molde />
              <Respuesta caso={caso} momento={momento} alVer={sigue} alCotizar={() => elige(id)} />
            </div>
          </div>
          <p role="status" className="sr-only">
            {anuncio}
          </p>
        </div>
        <noscript>{children}</noscript>
        <div className="mt-2.5">
          <p className="text-sm leading-snug text-primary/85">{a.rotulo}</p>
          <p className="mt-2.5 text-pretty text-lg leading-snug lg:mt-3 lg:text-xl lg:leading-snug">
            {a.soloDiagnostico.texto}{" "}
            <a href={a.soloDiagnostico.href} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {a.soloDiagnostico.enlace}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
