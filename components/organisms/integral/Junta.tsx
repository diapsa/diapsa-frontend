"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ClaveIntegral, ServiceIntegral, TecnicaIntegral } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { quieto } from "../ultrasonido/cuentas";
import { NBSP } from "../ultrasonido/textos";
import { Cuerpo } from "./Escena";
import Hoja from "./Hoja";
import type { Dibujo } from "./Maquinas";
import { leeMesa, pon, useMesa } from "./memoria";
import Papel from "./Papel";
import Seguridad from "./Seguridad";

type Juego = ServiceIntegral["juego"];

/** Lo que tardan los papeles en llegar al montón. */
const VIAJE = 560;
const BOTON = "inline-flex min-h-12 cursor-pointer items-center justify-center whitespace-nowrap rounded-xs border-2 px-3 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:flex-1 lg:min-h-13 lg:px-7";
const LLENO = "border-secondary bg-secondary hover:border-primary hover:bg-primary hover:text-white";

/**
 * Junta
 * Los reportes de una máquina, sueltos sobre la mesa y sin coincidir. Con uno
 * solo siempre falta algo; juntos contestan qué pieza es, qué urge y qué hacer.
 * Lo que dice la página va siempre en el mismo renglón, arriba de los papeles.
 */
export default function Junta({ juego, dibujos, children }: { juego: Juego; dibujos: Record<ClaveIntegral, Dibujo>; children: ReactNode }) {
  const { maquina, papel, junta } = useMesa();
  const [paso, setPaso] = useState<"" | "junta" | "abre" | "regresa">("");
  const [dice, setDice] = useState("");
  const reloj = useRef<number>(undefined);
  const mesa = useRef<HTMLDivElement>(null);
  const pestanas = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const m = juego.maquinas.find((x) => x.id === maquina)!;
  const tocado = m.reportes.find((r) => r.tecnica === papel[maquina]);
  const juntos = !!junta[maquina];
  const orden = juego.maquinas.map((x) => x.id);
  const desde = orden.indexOf(maquina);
  const siguiente = [1, 2].map((k) => juego.maquinas[(desde + k) % orden.length]).find((x) => !junta[x.id]);

  const elige = (id: ClaveIntegral) => {
    clearTimeout(reloj.current);
    setPaso("");
    setDice("");
    pon({ maquina: id }, juego.maquinas.find((x) => x.id === id)!.nota);
  };
  const toca = (t: TecnicaIntegral) => {
    if (paso === "junta") return;
    const suelta = papel[maquina] === t;
    pon({ papel: { ...papel, [maquina]: suelta ? undefined : t } }, m.nota);
    setDice(suelta ? juego.pregunta : m.reportes.find((r) => r.tecnica === t)!.solo);
  };
  const termina = () => {
    pon({ junta: { ...leeMesa().junta, [maquina]: true } }, m.nota);
    setPaso("abre");
    setDice(`${juego.contesta}. ${m.respuesta.join(" ")} ${m.urgencia}. ${m.hacer}`);
  };
  const juntaOSepara = () => {
    if (paso === "junta") return;
    if (juntos) {
      pon({ junta: { ...junta, [maquina]: false }, papel: { ...papel, [maquina]: undefined } }, m.nota);
      setPaso("regresa");
      setDice(juego.pregunta);
      return;
    }
    /* en celular, si la mesa ya quedó arriba, se regresa a su inicio */
    const caja = mesa.current;
    if (caja && caja.getBoundingClientRect().top < 60) caja.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" });
    if (quieto()) return termina();
    setPaso("junta");
    reloj.current = window.setTimeout(termina, VIAJE);
  };

  const [primera, segunda] = tocado ? tocado.solo.split(/(?<=\.) (?=Y )/) : [];
  return (
    <section id="juntar" aria-labelledby="in-titulo" className="w-full scroll-mt-16 bg-white py-7 text-primary lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="in-titulo" titulo={juego.titulo} resalte={juego.resalte} />
        <p className="in-js mt-1.5 text-lg leading-snug lg:mt-2 lg:text-xl lg:leading-snug">{juego.texto}</p>

        <div id="in-juego" className="scroll-mt-17 lg:scroll-mt-24">
          <div className="in-js">
            <div ref={pestanas} role="group" aria-labelledby="in-titulo" className="mt-3.5 grid grid-cols-3 max-lg:-mx-3 lg:mt-5">
              {juego.maquinas.map((x) => {
                const esta = x.id === maquina;
                return (
                  <button
                    key={x.id}
                    type="button"
                    data-maquina={x.id}
                    aria-pressed={esta}
                    aria-controls="in-mesa"
                    onClick={() => elige(x.id)}
                    className={`relative -mb-0.5 flex min-h-21 cursor-pointer items-center justify-center border-2 border-primary text-lg font-extrabold leading-none tracking-tight transition-colors not-first:-ml-0.5 focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-primary max-lg:flex-col max-lg:gap-1 max-lg:px-1 max-lg:py-1.5 lg:gap-3 lg:px-2 xl:gap-4 xl:text-xl ${esta ? "bg-secondary" : "bg-white hover:bg-[#fff0d3]"}`}
                  >
                    <Cuerpo m={x} sizes="260px" className="w-18 shrink-0 lg:w-24 xl:w-29" />
                    <span className="flex flex-col items-center gap-1 lg:items-start lg:gap-1.5">
                      <span className="xl:hidden">{x.corto}</span>
                      <span className="max-xl:hidden">{x.nombre}</span>
                      {x.real && <span className={`px-1.5 py-0.5 text-sm font-bold leading-tight tracking-normal lg:px-2 ${esta ? "bg-primary text-white" : "bg-secondary text-primary"}`}>{x.real}</span>}
                    </span>
                    {junta[x.id] && (
                      <svg viewBox="0 0 24 24" className="absolute right-1.5 top-1.5 h-5 w-5 lg:right-2 lg:top-2 lg:h-6 lg:w-6" role="img" aria-label={juego.contesta}>
                        <circle cx="12" cy="12" r="10.6" fill="#fff" stroke="var(--primary)" strokeWidth="2.2" />
                        <path d="M7 12.4L10.6 16L17 8.6" fill="none" stroke="var(--primary)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            <div ref={mesa} data-despeja id="in-mesa" className="flex scroll-mt-17 flex-col border-2 border-primary bg-[#dfe9f0] max-lg:-mx-3 lg:min-h-[39rem] lg:scroll-mt-24 xl:min-h-[37.5rem]">
              <div className={`flex ${juntos ? "" : "min-h-[9.5rem]"} flex-col justify-between gap-2.5 px-3 pb-3 pt-3 lg:min-h-24 lg:flex-row lg:items-center lg:gap-8 lg:px-5 lg:py-3`}>
                {/* lo que contesta la página */}
                <div className="lg:min-w-0 lg:flex-1">
                  {juntos ? (
                    <p className="text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[1.875rem]">{juego.contesta}</p>
                  ) : tocado ? (
                    <p className="text-pretty text-[1.3125rem] font-extrabold leading-[1.16] tracking-[-.02em] lg:text-[1.625rem]">
                      {primera} <span className="text-[#9a5200] lg:block">{segunda}</span>
                    </p>
                  ) : (
                    <>
                      <p className="text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[1.875rem]">{juego.pregunta}</p>
                      <p className="mt-0.5 text-pretty text-base leading-snug lg:text-lg lg:leading-snug">{NBSP(m.son ?? juego.invita)}</p>
                    </>
                  )}
                </div>
                <div className="flex shrink-0 gap-2 lg:gap-3">
                  <button type="button" aria-disabled={paso === "junta" || undefined} onClick={juntaOSepara} className={`${BOTON} ${juntos ? "border-primary bg-white hover:bg-primary hover:text-white" : LLENO}`}>
                    {juntos ? juego.separa : m.junta}
                  </button>
                  {juntos && siguiente && (
                    <button
                      type="button"
                      onClick={() => {
                        elige(siguiente.id);
                        pestanas.current?.querySelector<HTMLButtonElement>(`[data-maquina=${siguiente.id}]`)?.focus({ preventScroll: true });
                      }}
                      className={`${BOTON} ${LLENO}`}
                    >
                      {juego.sigue.replace("{maquina}", siguiente.corto)}
                    </button>
                  )}
                  {juntos && !siguiente && (
                    <a href="#contacto" className={`${BOTON} ${LLENO}`}>
                      {juego.boton}
                    </a>
                  )}
                </div>
              </div>
              <div data-junta={paso === "junta" || undefined} data-abre={paso === "abre" || undefined} data-regresa={paso === "regresa" || undefined} className="flex-1 px-2 lg:flex lg:flex-col lg:px-5">
                {juntos ? (
                  <Hoja key={maquina} m={m} juego={juego} dibujo={dibujos[maquina]} />
                ) : (
                  <div key={maquina} className={`grid gap-2 lg:flex-1 lg:gap-5 lg:py-1.5 ${m.reportes.length === 3 ? "lg:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
                    {m.reportes.map((r, i) => (
                      <Papel key={r.tecnica} i={i} r={r} m={m} juego={juego} dibujo={dibujos[maquina]} tocado={r === tocado} otro={!!tocado && r !== tocado} alTocar={() => toca(r.tecnica)} />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-balance px-3 py-2.5 text-base font-bold leading-tight lg:px-5">{m.rotulo ?? juego.ilustrativo}</p>
            </div>
            <p role="status" className="sr-only">
              {dice}
            </p>
          </div>
          <noscript>{children}</noscript>
        </div>
        <Seguridad {...juego.seguridad} />

        <div data-despeja className="mt-4 flex items-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:items-stretch">
          <a href="#contacto" className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {juego.boton}
          </a>
          <p className="text-base leading-snug lg:text-lg lg:leading-snug">{juego.confirma}</p>
        </div>
      </div>
    </section>
  );
}
