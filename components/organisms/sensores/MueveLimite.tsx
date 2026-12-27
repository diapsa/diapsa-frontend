"use client";

import { useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import type { ServiceSensores } from "@/types/servicio";
import Grafica, { limiteEn } from "./Grafica";
import { DE_FABRICA, RANGO, avisos, configurado, dia, hora, parejo, resumen } from "./lecturas";
import Sello from "./sellos";
import css from "./sensores.module.css";

type Modo = "parejo" | "configurado";
const EN_PASOS = (v: number) => Math.round(Math.min(RANGO[1], Math.max(RANGO[0], v)) * 10) / 10;

/**
 * MueveLimite
 * El límite se sube y se baja con la barra o, con el ratón, arrastrándolo en la
 * gráfica. Los avisos se calculan con cada lectura. Al configurarlo, la línea
 * se parte en escalones y queda un solo aviso, que dice qué es y qué hacer.
 */
export default function MueveLimite({ limite, equipo }: { limite: ServiceSensores["limite"]; equipo: string }) {
  const [modo, setModo] = useState<Modo>("parejo");
  const [mm, setMm] = useState(DE_FABRICA);
  const [movido, setMovido] = useState(false);
  const listo = modo === "configurado";
  const titular = useRef<HTMLParagraphElement>(null);
  const suenan = avisos(parejo(mm));
  const { cuenta, dice } = resumen(suenan);
  const calla = !suenan.some((a) => a.causa === "falla");
  const unico = avisos(configurado)[0];

  const mueve = (v: number) => {
    setModo("parejo");
    setMovido(true);
    setMm(EN_PASOS(v));
  };
  /* el botón que se toca desaparece: el foco pasa a lo que quedó en su lugar */
  const configura = () => {
    flushSync(() => setModo("configurado"));
    titular.current?.focus({ preventScroll: true });
  };
  const arrastra = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { top, height } = e.currentTarget.getBoundingClientRect();
    mueve(limiteEn("ancha", (e.clientY - top) / height));
  };

  const que = listo ? `${equipo}, una semana con el límite configurado: ${limite.listo.cuenta}, el ${dia(unico.h).toLowerCase()} a las ${hora(unico.h)}. ${limite.listo.dice}` : `${equipo}, una semana con un solo límite de ${mm.toFixed(1)} mm/s: ${cuenta}. ${dice}`;

  return (
    <div data-modo={modo} className="mt-4 lg:mt-5">
      <noscript>
        <style>{".sv-listo{visibility:visible!important;grid-row:2!important;margin-top:1.25rem}.sv-barra,.sv-modos{display:none!important}"}</style>
      </noscript>
      <div role="group" aria-label="Cómo está puesto el límite" className="sv-modos flex w-full max-w-[32rem] border-2 border-primary bg-primary">
        {(["parejo", "configurado"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={modo === m}
            onClick={() => {
              setModo(m);
              if (m === "parejo") setMm(DE_FABRICA);
            }}
            className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center px-2 text-center text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${modo === m ? "bg-secondary text-primary" : "text-white hover:bg-white/15"}`}
          >
            {limite.modos[m]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:items-center">
        <div>
          <div className="mx-auto max-w-[30rem] xl:hidden" data-despeja="">
            <Grafica forma="alta" modo={modo} limite={mm} id="svga" titulo={que} />
          </div>
          <div onPointerDown={arrastra} onPointerMove={arrastra} className="hidden cursor-ns-resize touch-pan-y select-none xl:block">
            <Grafica forma="ancha" modo={modo} limite={mm} id="svgb" titulo={que} />
          </div>
          <p className="mt-1 text-sm leading-snug text-gray-600">{limite.rotulo}</p>
        </div>

        {/* las dos lecturas ocupan el mismo lugar: al cambiar, la página no brinca */}
        <div className="grid" data-despeja="">
          <div className={`col-start-1 row-start-1 flex flex-col ${listo ? "invisible" : ""}`}>
            <noscript><p className="mb-1 text-base font-bold text-gray-700">{limite.modos.parejo}:</p></noscript>
            <p className="text-lg font-semibold leading-snug text-gray-700">
              <span className="block text-[2.75rem] font-extrabold leading-none tracking-tight text-primary lg:text-[3.5rem]">{cuenta}</span>
              <span className="mt-1.5 block text-xl font-bold leading-snug text-primary lg:text-2xl">{dice}</span>
              <span className={`mt-1 block text-base font-medium leading-snug ${calla ? "" : "invisible"}`}>{limite.calla}</span>
            </p>
            <div className="sv-barra mt-3">
              <label htmlFor="sv-barra" className="block text-base font-bold text-primary">
                {limite.control}
              </label>
              <input id="sv-barra" type="range" min={RANGO[0]} max={RANGO[1]} step={0.1} value={mm} onChange={(e) => mueve(Number(e.target.value))} aria-valuetext={`${mm.toFixed(1)} mm/s. ${cuenta}. ${dice}`} className={css.barra} />
              <p className="flex justify-between text-sm font-semibold text-gray-600" aria-hidden="true">
                <span>{limite.extremos[0]}</span>
                <span>{limite.extremos[1]}</span>
              </p>
              <p className="mt-3 text-base leading-snug text-gray-700">
                {limite.pista[0]} <span className={`font-bold text-primary transition-opacity duration-300 ${movido ? "" : "opacity-0"}`} aria-hidden={!movido}>{limite.pista[1]}</span>
              </p>
              <button
                type="button"
                onClick={configura}
                className="mt-3 min-h-13 w-full cursor-pointer rounded-xs bg-secondary px-5 text-base font-bold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {limite.boton}
              </button>
            </div>
          </div>

          <div className={`sv-listo col-start-1 row-start-1 ${listo ? "" : "invisible"}`} aria-hidden={!listo}>
            <noscript><p className="mb-1 text-base font-bold text-gray-700">{limite.modos.configurado}:</p></noscript>
            <p ref={titular} tabIndex={-1} className="w-fit text-[2.75rem] font-extrabold leading-none tracking-tight text-primary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary lg:text-[3.5rem]">{limite.listo.cuenta}</p>
            <p className="mt-1.5 text-xl font-bold leading-snug text-primary lg:text-2xl">{limite.listo.dice}</p>
            <div className={`mt-3 border-2 border-primary bg-white shadow-[5px_6px_0_#d3e6f3] ${listo ? css.llegaAviso : ""}`}>
              <p className="flex items-center gap-3 bg-primary px-4 py-2.5 text-white">
                <Sello clase="precaucion" className="h-8 w-8" />
                <span className="text-base leading-tight">
                  <strong className="block font-extrabold">{equipo} · {limite.aviso.estado}</strong>
                  {dia(unico.h)} {hora(unico.h)}
                </span>
              </p>
              <div className="space-y-2 px-4 py-3 text-base leading-snug text-gray-800">
                <p><strong className="font-extrabold text-primary">Qué es:</strong> {limite.aviso.que}</p>
                <p><strong className="font-extrabold text-primary">Qué hacer:</strong> {limite.aviso.hacer}</p>
                <p className="flex items-center gap-2 border-t border-gray-300 pt-2 text-sm font-bold text-primary">
                  <Sello clase="bien" className="h-5 w-5" />
                  {limite.aviso.firma}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {listo ? que : ""}
      </span>
    </div>
  );
}
