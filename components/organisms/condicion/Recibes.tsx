"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import DescargaRecurso from "@/components/organisms/DescargaRecurso";
import type { LeadMagnet } from "@/lib/lead-magnets";
import { FONDO_IDAP, RUTA_IDAP } from "@/lib/idap-estilo";
import { ENTREGAS, HALLAZGO, PUNTOS, COLOR, type Entrega } from "./recibes/datos";
import Aro from "./recibes/Aro";
import Historial from "./recibes/Historial";
import Hoja from "./recibes/Hoja";

/**
 * Lo que recibes
 * El informe es el protagonista: una hoja enorme que sangra por abajo, con
 * cuatro puntos que la acercan. A la izquierda, el aviso que llegó antes; a
 * la derecha, el historial que queda después. Es el mismo hallazgo en los
 * tres. Al elegir uno de los lados, ese lado se abre y la hoja le deja lugar.
 *
 * En celular se ve una entrega a la vez y lo que no se ve no se descarga.
 * Sin WebGL, sin librerías y sin nada que se mueva solo.
 */

const COLUMNAS: Record<Entrega, string> = { aviso: "50% 26% 24%", informe: "23% 54% 23%", historial: "24% 26% 50%" };
const SUAVE = "duration-700 ease-[cubic-bezier(.3,.7,.2,1)] motion-reduce:transition-none";
const FOCO = "focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white";

function Flecha({ atras = false }: { atras?: boolean }) {
  return (
    <svg className={`h-5 w-5 ${atras ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function Recibes({ recurso }: { recurso: LeadMagnet | null }) {
  const [activa, setActiva] = useState<Entrega>("informe");
  const [punto, setPunto] = useState<number | null>(null);
  const pestanas = useRef<Partial<Record<Entrega, HTMLButtonElement | null>>>({});

  const elegir = (id: Entrega) => {
    setActiva(id);
    if (id !== activa) setPunto(null);
  };
  const conFlechas = (ev: KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    const n = ENTREGAS[(ENTREGAS.findIndex((e) => e.id === activa) + d + 3) % 3].id;
    elegir(n);
    pestanas.current[n]?.focus();
  };
  /** Regresa a la hoja completa y deja el foco en su pestaña, porque la franja se esconde. */
  const verCompleta = () => {
    setPunto(null);
    pestanas.current.informe?.focus({ preventScroll: true });
  };
  const mover = (d: number) => setPunto((p) => ((p ?? 0) + d + PUNTOS.length) % PUNTOS.length);

  const columnas = { "--columnas": COLUMNAS[activa] } as CSSProperties;
  const rejilla = `lg:grid-cols-[var(--columnas)] lg:transition-[grid-template-columns] ${SUAVE}`;

  /** Cada lado es su panel; si está cerrado, un clic en él lo abre (el teclado usa las pestañas). */
  const panel = (id: Entrega, clase: string, hijos: ReactNode, fondo?: string) => (
    <div className={`relative h-full min-w-0 overflow-clip ${clase} ${activa === id ? "" : "max-lg:hidden lg:cursor-pointer"}`} style={{ background: fondo }} onClick={() => activa !== id && elegir(id)}>
      <div id={`recibes-panel-${id}`} role="tabpanel" aria-labelledby={`recibes-${id}`} inert={activa !== id} className="h-full">
        {hijos}
      </div>
    </div>
  );

  return (
    <section className="w-full bg-primary text-white" aria-labelledby="recibes-titulo">
      <div className="[container-type:inline-size]">
        <div className="relative flex flex-col [--orilla:1.5rem] lg:[--orilla:clamp(1.5rem,50cqw-38.5rem,6rem)]">
          <div className="px-[var(--orilla)] pt-8 lg:pb-5">
            <h2 id="recibes-titulo" className="text-[min(2.5rem,10.2cqw)] font-extrabold leading-[.96] tracking-[-.025em] lg:text-[clamp(2.75rem,3.9cqw,4.5rem)]">
              LO QUE <span className="text-secondary">RECIBES</span>
            </h2>
            <p className="mt-2 text-base leading-snug text-white/90 xl:text-lg">
              Un mismo hallazgo, de principio a fin. <span className="text-white/75 max-sm:block">Ejemplo con datos ilustrativos.</span>
            </p>
          </div>

          {/* Las tres entregas, sobre la columna de cada una */}
          <div role="tablist" aria-label="Lo que recibes" onKeyDown={conFlechas} style={columnas} className={`mt-4 grid grid-cols-3 lg:mt-0 ${rejilla}`}>
            {ENTREGAS.map((e, i) => {
              const si = e.id === activa;
              return (
                <div key={e.id} role="presentation" onClick={() => elegir(e.id)} className={`flex min-w-0 overflow-clip border-t-4 transition-colors duration-500 lg:h-20 lg:cursor-pointer ${si ? "border-secondary bg-white/[.08]" : "border-white/25"}`}>
                  <button
                    ref={(el) => {
                      pestanas.current[e.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`recibes-${e.id}`}
                    aria-selected={si}
                    aria-controls={`recibes-panel-${e.id}`}
                    tabIndex={si ? 0 : -1}
                    className={`group cursor-pointer whitespace-nowrap py-3 text-center max-lg:w-full lg:pr-3 lg:text-left ${i === 0 ? "lg:pl-[var(--orilla)]" : "lg:pl-5"} ${FOCO}`}
                  >
                    <span className={`block text-lg font-extrabold leading-tight tracking-tight transition-colors lg:text-xl xl:text-2xl 2xl:text-[1.75rem] ${si ? "text-secondary" : "text-white group-hover:text-secondary"}`}>
                      <span className="lg:hidden">{e.corto}</span>
                      <span className="max-lg:hidden">{e.nombre}</span>
                      <svg className={`ml-2 h-4 w-4 align-[-.02em] text-secondary ${si ? "hidden" : "hidden xl:inline"}`} fill="none" stroke="currentColor" strokeWidth={3.5} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" d="M12 3v18M3 12h18" />
                      </svg>
                    </span>
                    <span className="mt-0.5 block text-base leading-tight text-white/85 max-lg:hidden 2xl:text-lg">{e.cuando}</span>
                  </button>
                  <p className={`hidden min-w-0 max-w-[26cqw] flex-1 self-center pl-3 pr-4 xl:pl-6 text-[1.0625rem] leading-snug text-balance text-white transition-opacity motion-reduce:transition-none 2xl:text-xl ${si ? "opacity-100 delay-300 duration-500 lg:block" : "opacity-0"}`}>
                    {e.frase}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="grid px-6 py-3 lg:hidden">
            {ENTREGAS.map((e) => (
              <p key={e.id} aria-hidden={e.id !== activa} className={`col-start-1 row-start-1 text-base leading-snug text-white ${e.id === activa ? "" : "invisible"}`}>
                <span className="font-bold text-secondary">{e.cuando}.</span> {e.frase}
              </p>
            ))}
          </div>

          <div style={columnas} className={`grid h-[33.5rem] grid-cols-1 [--alto:max(31rem,min(36.4cqw,44rem))] lg:h-[var(--alto)] ${rejilla}`}>
            {/* Antes: el aviso, mandado desde la planta */}
            {panel(
              "aviso",
              "bg-[#0a3a56]",
              <>
                {/* En celular la foto va arriba y completa; en computadora llena el panel y se acerca al abrirlo */}
                <div
                  className={`absolute left-0 top-0 aspect-[4/3] w-[133cqw] origin-top-left max-sm:-translate-x-[9%] sm:w-[max(100cqw,45rem)] lg:w-[max(52cqw,calc(var(--alto)*1.787))] lg:transition-transform ${SUAVE} ${activa === "aviso" ? "lg:-translate-y-[7.5%] lg:max-xl:-translate-x-[11%]" : "lg:-translate-x-[28.5%] lg:scale-[.76]"}`}
                >
                  <Image
                    src="/images/servicios/analisis-de-ultrasonido/campo-bomba-alimentacion.webp"
                    alt="Analista de DIAPSA midiendo una bomba de alimentación en operación, con un aro rojo en el rodamiento del lado acoplado"
                    fill
                    sizes="(min-width: 64rem) 65vw, (min-width: 40rem) 100vw, 133vw"
                    className="object-cover"
                  />
                  <Aro x={47.7} y={68} d={10.3} className={`transition-opacity duration-500 motion-reduce:transition-none ${activa === "aviso" ? "delay-300" : "lg:opacity-0"}`} />
                </div>
                <div
                  className={`absolute inset-x-4 bottom-4 origin-bottom-left sm:right-auto sm:w-[18rem] lg:bottom-6 lg:left-[var(--orilla)] lg:w-[min(22rem,calc(23cqw-var(--orilla)-1rem))] lg:transition-transform ${SUAVE} ${activa === "aviso" ? "lg:scale-[1.18]" : ""}`}
                >
                  <div className="overflow-hidden rounded-lg rounded-bl-none bg-white text-primary shadow-[0_14px_44px_rgba(0,14,24,.5)]">
                    <p className="flex items-center gap-2 bg-secondary px-4 py-2 text-base font-extrabold min-[110rem]:text-lg">
                      <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.25} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 10a6 6 0 1112 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.500h4" />
                      </svg>
                      <span className="whitespace-nowrap">Aviso DIAPSA</span>
                      <span className="ml-auto whitespace-nowrap lg:max-xl:hidden">{HALLAZGO.ruta}</span>
                    </p>
                    <div className="px-4 pb-4 pt-3">
                      <p className="text-[1.35rem] font-extrabold leading-[1.1] tracking-tight min-[110rem]:text-3xl">{HALLAZGO.equipo}</p>
                      <p className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 rounded-[4px] px-2.5 py-1.5 text-base font-bold leading-tight text-white min-[110rem]:text-lg" style={{ background: COLOR.alarma }}>
                        {HALLAZGO.alarma} <span className="text-2xl font-extrabold leading-none min-[110rem]:text-3xl">{HALLAZGO.valor}</span>
                      </p>
                      <p className="mt-2.5 text-base leading-snug min-[110rem]:text-lg">{HALLAZGO.falla}.</p>
                      <p className="mt-1.5 text-base font-extrabold leading-snug min-[110rem]:text-lg">Cambiar el rodamiento.</p>
                    </div>
                  </div>
                </div>
              </>,
            )}

            {/* El informe */}
            {panel(
              "informe",
              "",
              <div className="h-full" onKeyDown={(e) => e.key === "Escape" && punto !== null && verCompleta()}>
                <div className="absolute inset-x-4 bottom-0 top-3 lg:right-auto lg:top-5 lg:w-[calc(54cqw-2rem)]">
                  <Hoja punto={punto} activa={activa === "informe"} onPunto={setPunto} />
                </div>
                <div
                  id="recibes-franja"
                  className={`absolute inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t-4 border-secondary bg-primary px-4 py-3 transition-[translate,visibility] lg:gap-4 lg:px-5 lg:py-4 ${SUAVE} ${punto === null ? "invisible translate-y-full" : ""}`}
                >
                  <p className="min-w-0 flex-1 text-base leading-snug text-white lg:text-lg 2xl:text-xl" aria-live="polite">
                    {punto !== null && (
                      <>
                        <span className="font-extrabold text-secondary">{PUNTOS[punto].nombre}.</span> {PUNTOS[punto].frase}
                      </>
                    )}
                  </p>
                  <div className="flex shrink-0 gap-2">
                    {[-1, 1].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => mover(d)}
                        aria-label={d < 0 ? "Punto anterior" : "Punto siguiente"}
                        className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-secondary text-primary transition-colors hover:bg-white ${d < 0 ? "max-sm:hidden" : ""} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white`}
                      >
                        <Flecha atras={d < 0} />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={verCompleta}
                      aria-label="Ver la hoja completa"
                      className="flex h-11 min-w-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/60 text-base font-bold text-white transition-colors hover:border-white hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-4"
                    >
                      <svg className="h-5 w-5 lg:hidden" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                      </svg>
                      <span className="max-lg:hidden">Ver completa</span>
                    </button>
                  </div>
                </div>
              </div>,
            )}

            {/* Después: el historial en la plataforma */}
            {panel(
              "historial",
              `z-10 lg:transition-shadow lg:duration-700 ${activa === "informe" ? "" : "lg:shadow-[-18px_0_44px_rgba(0,14,24,.45)]"}`,
              <Historial activa={activa === "historial"} />,
              FONDO_IDAP,
            )}
          </div>

          <div className="flex flex-col gap-3 px-6 pb-9 pt-5 sm:flex-row lg:absolute lg:right-[var(--orilla)] lg:top-9 lg:p-0">
            {recurso && (
              <div className="sm:flex-none [&>button]:border-secondary! [&>button]:bg-secondary! [&>button]:px-6! [&>button]:py-3! [&>button]:text-base! [&>button]:text-primary! [&>button]:hover:bg-white! [&>button]:focus-visible:outline-3 [&>button]:focus-visible:outline-offset-2 [&>button]:focus-visible:outline-white">
                <DescargaRecurso recurso={recurso} interes="Monitoreo de condición" variante="boton" etiqueta="Pedir el reporte de ejemplo" />
              </div>
            )}
            <Link
              href={RUTA_IDAP}
              prefetch={false}
              className="inline-flex items-center justify-center rounded-xs border border-white/60 px-6 py-3 font-bold text-white transition-colors hover:border-secondary hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              Conocer IDAP
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
