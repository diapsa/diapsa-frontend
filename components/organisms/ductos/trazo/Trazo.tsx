"use client";

import { useRef, useState, type ReactNode } from "react";
import Precaucion from "../../acusticos/Precaucion";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../../start/acomoda";
import { NBSP, pon } from "../../ultrasonido/textos";
import Lienzo from "./Lienzo";
import LineaTiempo from "./LineaTiempo";
import Respuesta from "./Respuesta";
import { EVENTOS, TEXTOS as d, type DatosEvento, type Evento, type Modo } from "./tipos";
import css from "./trazo.module.css";

const MODOS: [Modo, string][] = [
  ["patrulla", d.modo.patrulla],
  ["vigilancia", d.modo.vigilancia],
];
/** La respuesta más larga: aparta el alto para que nada brinque al elegir. */
const LARGA = EVENTOS.find((e) => e.id === "fuga")!;

const anuncia = (e: DatosEvento, modo: Modo) => {
  const dice: Record<string, string | string[] | number | null> = e[modo];
  return ["grande", "texto", "quien", "llega", "hace"].reduce((t, k) => pon(t, k, [dice[k] ?? ""].flat().join(" ")), pon(d.anuncio[modo], "evento", e.boton.join(" ")));
};

/** Quien lee elige qué pasa en el ducto y ve en qué momento se entera: hoy, con patrulla, y con equipo en el trazo. */
export function Trazo({ children }: { children: ReactNode }) {
  const [{ id, modo, toco, viaja }, setEstado] = useState<{ id: Evento; modo: Modo; toco: boolean; viaja: boolean }>({ id: "excava", modo: "patrulla", toco: false, viaja: false });
  const pieza = useRef<HTMLDivElement>(null);
  const evento = EVENTOS.find((e) => e.id === id)!;

  const pasa = (nuevo: Evento) => {
    setEstado({ id: nuevo, modo, toco: true, viaja: nuevo !== id });
    acomoda(pieza.current);
  };
  const vigila = (como: Modo) => {
    setEstado({ id, modo: como, toco: true, viaja: false });
    acomoda(pieza.current);
  };
  /* el botón grande desaparece: quien lo activó sigue en el interruptor */
  const ver = () => {
    vigila("vigilancia");
    pieza.current?.querySelector<HTMLElement>('[data-modo="vigilancia"]')?.focus({ preventScroll: true });
  };

  return (
    <section id="trazo" aria-labelledby="sd-trazo" className="w-full scroll-mt-16 bg-[#dfe9f0] pb-8 pt-8 text-primary lg:pb-9 lg:pt-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:flex lg:items-end lg:justify-between lg:gap-10">
        <Titulo id="sd-trazo" titulo={d.titulo} resalte={d.resalte} />
        <p className="sd-js text-lg leading-snug max-lg:mt-1.5 lg:pb-1.5 lg:text-xl lg:leading-tight">{d.texto}</p>
      </div>
      <div ref={pieza} className="sd-js mt-3 scroll-mt-16 lg:mt-4">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div data-despeja role="group" aria-label={d.grupo} className="grid grid-cols-2 gap-1.5 lg:grid-cols-4 lg:gap-2.5">
            {EVENTOS.map(({ id: cual, boton: [uno, dos] }) => (
              <button
                key={cual}
                type="button"
                aria-pressed={id === cual}
                onClick={() => pasa(cual)}
                className={`flex min-h-13 cursor-pointer flex-col justify-center rounded-xs border-2 border-primary px-2.5 py-1 text-left text-base leading-[1.15] tracking-[-.01em] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-[24rem]:px-2 max-[24rem]:text-[.9375rem] max-[22rem]:text-sm lg:min-h-14 lg:px-4 lg:text-lg lg:leading-[1.15] ${id === cual ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
              >
                <strong className="font-extrabold">{uno}</strong> <span>{dos}</span>
              </button>
            ))}
          </div>
        </div>
        {/* la escena sale hasta la orilla y lo blanco sigue hasta la otra: no lleva marco */}
        <div className={css.banda}>
          <Lienzo evento={evento} modo={modo} viaja={viaja} toco={toco} className={css.escena} />
          <div data-despeja className={css.cuando}>
            <LineaTiempo evento={evento} modo={modo} />
          </div>
          <div data-despeja className={css.dice}>
            <div role="group" aria-label={d.modo.grupo} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] border-2 border-primary">
              {MODOS.map(([cual, dice], i) => (
                <button
                  key={cual}
                  type="button"
                  data-modo={cual}
                  aria-pressed={modo === cual}
                  onClick={() => vigila(cual)}
                  className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 px-1.5 text-base font-bold leading-[1.1] tracking-[-.01em] transition-colors focus-visible:outline-3 focus-visible:-outline-offset-4 max-[22rem]:text-[.9375rem] ${i ? "border-l-2 border-primary" : ""} ${modo === cual ? "bg-primary text-white focus-visible:outline-secondary" : "bg-white hover:bg-[#fff0d3] focus-visible:outline-primary"}`}
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 max-sm:hidden" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.6" />
                    {modo === cual && <circle cx="10" cy="10" r="4" fill="var(--secondary)" />}
                  </svg>
                  {dice}
                </button>
              ))}
            </div>
            <div className="grid flex-1">
              <Respuesta evento={LARGA} modo="vigilancia" molde />
              <Respuesta evento={evento} modo={modo} alVer={ver} />
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {toco ? anuncia(evento, modo) : ""}
        </p>
      </div>
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <noscript>{children}</noscript>
        <p className="mt-2 text-base leading-snug">{d.rotulo}</p>
        <p data-despeja className="mt-3 flex items-center gap-4 bg-[#fff0d3] px-4 py-3 text-pretty text-lg leading-snug lg:px-5">
          <Precaucion className="h-10 w-10 max-sm:hidden" />
          <span>
            <strong className="font-extrabold">{d.limite[0]}</strong> {NBSP(d.limite[1])}
          </span>
        </p>
      </div>
    </section>
  );
}
