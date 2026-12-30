"use client";

import { useRef, useState, type ReactNode } from "react";
import type { AlarmaNoche, AlarmaRemoto, ServiceRemoto } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Lienzo from "./Lienzo";
import Respuesta from "./Respuesta";
import { Sello } from "./signos";

type Dicho = "si" | "no";
const LARGO = (a: AlarmaNoche) => (a.no + a.grande + a.como + a.hizo).length;
const llena = (molde: string, v: Record<string, string>) => molde.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** Quien lee pasa la noche: decide si despierta a alguien y la página le contesta qué era y qué se hizo. */
export default function Guardia({ guardia: g, children }: { guardia: ServiceRemoto["guardia"]; children: ReactNode }) {
  const [id, setId] = useState<AlarmaRemoto>(g.alarmas[0].id);
  const [dicho, setDicho] = useState<Partial<Record<AlarmaRemoto, Dicho>>>({});
  const [fin, setFin] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const recien = useRef(0);
  /* la respuesta más larga aparta el lugar de todas */
  const larga = g.alarmas.reduce((m, x) => (LARGO(x) > LARGO(m) ? x : m));

  const a = g.alarmas.find((x) => x.id === id)!;
  const abierta = !fin && dicho[id] !== undefined;
  const lugar = g.alarmas.indexOf(a);
  const sigue = [...g.alarmas.slice(lugar + 1), ...g.alarmas.slice(0, lugar)].find((x) => !dicho[x.id]);

  /* el segundo toque de un doble clic no salta lo que abrió el primero; repetir una hora no hace daño y no se cuida */
  const doble = (e: { timeStamp: number }) => {
    if (e.timeStamp - recien.current < 450) return true;
    recien.current = e.timeStamp;
    return false;
  };
  /* el botón que se tocó desaparece: el foco pasa al que sigue, y en celular la planta y la respuesta se ven juntas */
  const acomoda = (conFoco: boolean) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const caja = pieza.current;
        const boton = caja?.querySelector<HTMLElement>("[data-sigue]");
        if (!caja || !boton) return;
        if (conFoco) boton.focus({ preventScroll: true });
        if (matchMedia("(min-width: 64rem)").matches || (boton.getBoundingClientRect().bottom <= innerHeight && caja.getBoundingClientRect().top >= 0)) return;
        caja.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }),
    );
  const lee = ({ hora, equipo, origen, midio, grande, como, hizo, sello, ...x }: AlarmaNoche, d?: Dicho) =>
    llena(d ? g.anuncio.respuesta : g.anuncio.elegida, { hora, equipo, origen, midio, grande, como, hizo, sello, reaccion: d ? x[d] : "" });

  const abre = (nueva: AlarmaRemoto, conFoco: boolean) => {
    setFin(false);
    setId(nueva);
    setAnuncio(lee(g.alarmas.find((x) => x.id === nueva)!, dicho[nueva]));
    acomoda(conFoco);
  };
  const contesta = (d: Dicho) => {
    setDicho({ ...dicho, [id]: d });
    setAnuncio(lee(a, d));
    acomoda(true);
  };
  const termina = () => {
    setFin(true);
    setAnuncio(`${g.final.grande} ${g.final.texto}`);
    acomoda(true);
  };
  const repite = () => {
    setDicho({});
    abre(g.alarmas[0].id, true);
  };

  return (
    <section id="guardia" aria-labelledby="rm-guardia" className="w-full scroll-mt-16 bg-[#002338] pb-8 pt-8 text-white lg:pb-9 lg:pt-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <Titulo id="rm-guardia" titulo={g.titulo} resalte={g.resalte} claro />
          <p className="rm-js mt-1.5 text-lg font-bold leading-snug lg:mt-0 lg:shrink-0 lg:text-xl lg:leading-tight">
            {g.texto.split(/(?<=\.) /).map((f) => (
              <span key={f} className="block">
                {f}{" "}
              </span>
            ))}
          </p>
        </div>
        <div ref={pieza} data-despeja className="mt-3 scroll-mt-18 max-lg:-mx-3 lg:mt-5">
          <div role="group" aria-label={g.horas} className="rm-js grid grid-cols-5 gap-1.5 lg:gap-2.5">
            {g.alarmas.map((x) => {
              const esta = !fin && x.id === id;
              const hecha = dicho[x.id] !== undefined;
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={esta}
                  onClick={() => abre(x.id, false)}
                  className={`flex min-h-13 cursor-pointer flex-col items-center justify-center gap-x-2.5 gap-y-1 rounded-xs border-2 px-0.5 text-base font-extrabold leading-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:flex-row lg:justify-between lg:px-4 lg:text-xl lg:leading-none ${esta ? "border-secondary bg-secondary text-primary" : hecha && x.tono === "llamada" ? "border-secondary text-secondary hover:bg-secondary/15" : hecha ? "border-white/35 text-white/90 hover:border-white" : "border-white/70 bg-white/10 hover:bg-white/20"}`}
                >
                  {x.hora}
                  <span className="sr-only">, {x.equipo}</span>
                  {hecha ? (
                    <span className="flex items-center gap-1.5 text-base font-bold leading-none">
                      <Sello tono={x.tono} className="h-4.5 w-4.5 lg:h-5 lg:w-5" />
                      <span className="sr-only">, </span>
                      <span className="max-xl:sr-only">{x.sello}</span>
                    </span>
                  ) : (
                    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full lg:h-3 lg:w-3 ${esta ? "bg-primary" : "bg-secondary"}`} />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-2 lg:mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_27.5rem]">
            <Lienzo guardia={g} actual={a} hechas={dicho} abierta={abierta} fin={fin} alTocar={(x) => abre(x, false)} />
            <div className="rm-js grid max-lg:mt-3 max-lg:px-1">
              {/* aparta el lugar de la más larga: así nada brinca al contestar */}
              <Respuesta guardia={g} alarma={larga} dicho="no" sigue={g.alarmas[0]} molde />
              <Respuesta guardia={g} alarma={a} dicho={dicho[id]} sigue={sigue} fin={fin} doble={doble} alContestar={contesta} alSeguir={() => (sigue ? abre(sigue.id, true) : termina())} alRepetir={repite} />
            </div>
          </div>
          <p role="status" className="sr-only">
            {anuncio}
          </p>
        </div>
        <noscript>{children}</noscript>
        <p className="mt-3 text-sm leading-none text-white/90 max-lg:text-right lg:mt-2">{g.rotulo}</p>
      </div>
    </section>
  );
}
