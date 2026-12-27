"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ClaveFallaVibracion, ServiceVibraciones } from "@/types/servicio";
import { useDecision } from "./decision";
import EnMovimiento from "./EnMovimiento";
import Espectro, { Huella, type ModoEspectro } from "./Espectro";
import { espectroDe, nivel, zona, type Direccion } from "./espectros";
import { Direcciones, ZonaIso } from "./Indicadores";

export interface Equipo {
  maquina: ReactNode;
  caratula: ReactNode;
  /** El ritmo de la misma máquina cuando está bien. */
  sana: ReactNode;
}

interface Props {
  fallas: ServiceVibraciones["fallas"];
  equipos: Record<ClaveFallaVibracion, Equipo>;
  /** Liga de WhatsApp sin el texto. */
  whatsapp: string;
}

const MODOS: { id: ModoEspectro; muestra?: string; activo: string }[] = [
  { id: "falla", muestra: "border-[#a65600] bg-secondary", activo: "bg-secondary text-primary" },
  { id: "sana", muestra: "border-[#3b7ca8] bg-[#a9cfe8]", activo: "bg-[#a9cfe8] text-primary" },
  { id: "parecida", activo: "bg-white text-primary" },
];
const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
/** Las siete van en la misma celda: manda la más alta y nada brinca al cambiar. */
const PILA = "[grid-area:1/1]";

/**
 * EligeFalla
 * Siete fallas, siete huellas. Al tocar una cambian la máquina, su reloj de
 * empujones, la respuesta y el espectro. En celular los botones se quedan
 * pegados arriba, así todo se ve junto. Las máquinas llegan hechas del servidor;
 * la gráfica se calcula aquí. Las siete fichas van siempre en el HTML.
 */
export default function EligeFalla({ fallas, equipos, whatsapp }: Props) {
  const { lista, modos, rotulos } = fallas;
  const { falla: id, escoge } = useDecision();
  const [modo, setModo] = useState<ModoEspectro>("falla");
  const [elegida, setElegida] = useState<{ de: ClaveFallaVibracion; dir: Direccion }>();
  const fila = useRef<HTMLDivElement>(null);

  /* en celular la fila se desliza: la escogida queda al centro */
  useEffect(() => {
    const caja = fila.current;
    const boton = caja?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (caja && boton) caja.scrollTo({ left: boton.offsetLeft - (caja.clientWidth - boton.offsetWidth) / 2 });
  }, [id]);

  const actual = lista.find((f) => f.id === id) ?? lista[0];
  const datos = espectroDe(id);
  const otra = lista.find((f) => f.id === datos.parecida?.es);
  const dir = elegida?.de === id ? elegida.dir : datos.dominante;
  const sana = modo === "sana";
  const visto = sana ? datos.sana : id;
  const nombres: [string, string] = [actual.nombre, otra?.nombre ?? ""];
  const titulo = sana
    ? `Espectro de la misma máquina, sana: picos bajos.${datos.normal ? ` El de ${datos.normal[0]}X es de ${datos.normal[1]}.` : ""}`
    : modo === "parecida"
      ? `Arriba, ${nombres[0]}; abajo, ${nombres[1]}. ${actual.distingue}`
      : `Espectro con ${actual.tiene}. ${actual.ve}`;
  const grafica = { falla: id, modo, direccion: dir, nombres };
  /* la lupa del rodamiento va a la izquierda; el reloj se pasa al otro lado */
  const alReves = id === "rodamiento";

  const cambia = (f: ClaveFallaVibracion) => {
    escoge(f);
    if (sana) setModo("falla");
  };

  return (
    <div className="mt-4">
      <noscript>
        <style>{".vb-pila>*{visibility:visible!important;grid-area:auto!important;margin-bottom:2rem}.vb-sinjs{display:block!important}"}</style>
      </noscript>
      <div>
        <div ref={fila} role="group" aria-label={fallas.titulo} className="vb-js relative z-20 -mx-5 flex gap-2 overflow-x-auto bg-primary px-5 py-2 [scrollbar-width:none] max-md:sticky max-md:top-16 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-7 md:gap-1.5 md:overflow-visible md:p-0 lg:gap-2">
          {lista.map((f) => {
            const si = f.id === id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={si}
                aria-controls="vb-escena"
                onClick={() => cambia(f.id)}
                className={`cursor-pointer rounded-xs border-2 px-2.5 pb-1 pt-1.5 text-center text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:-outline-offset-1 focus-visible:outline-white max-md:shrink-0 md:px-1 md:pb-1.5 md:pt-2 md:focus-visible:outline-offset-2 md:max-lg:px-0 md:max-lg:text-sm md:max-lg:tracking-[-.04em] lg:px-3 ${si ? "border-secondary bg-white text-primary" : "border-white/25 bg-white/[.06] text-white hover:border-white/70"}`}
              >
                <Huella falla={f.id} sobre={si ? "blanco" : "marino"} className="mx-auto h-auto w-full max-md:w-16" />
                <span className="mt-0.5 block md:mt-1">{f.nombre}</span>
              </button>
            );
          })}
        </div>

        <div id="vb-escena" data-despeja className="grid grid-cols-1 bg-[#e8f1f8] text-primary max-sm:-mx-5 md:mt-3 md:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:mt-4 xl:grid-cols-[minmax(0,1fr)_33rem]">
          {/* la máquina, su ritmo y la respuesta */}
          <div className="flex flex-col p-2 max-md:pb-0 sm:p-4 md:order-2 md:pl-0 md:max-lg:p-3 md:max-lg:pl-0 xl:pl-1">
            <EnMovimiento className="md:my-auto" boton={alReves ? "bottom-0 left-0" : "bottom-0 right-0"}>
              {/* la máquina y su reloj arrancan juntos */}
              <div key={visto + id} data-sana={sana || undefined} className={`mx-auto max-w-[36rem] max-lg:flex max-lg:items-start max-lg:gap-1 max-md:max-w-[30rem] md:max-lg:flex-col ${alReves ? "max-md:flex-row-reverse" : ""}`}>
                <div className={`flex shrink-0 gap-2.5 max-md:w-[5.6rem] max-md:flex-col max-md:gap-1.5 md:max-lg:items-center lg:absolute lg:top-1 lg:items-center ${alReves ? "lg:right-0 lg:flex-row-reverse lg:text-right" : "lg:left-0"}`}>
                  <div className="w-full md:max-lg:w-24 lg:w-[7.5rem]">{equipos[id][sana ? "sana" : "caratula"]}</div>
                  <p className="text-base leading-tight lg:w-[6.5rem]">
                    {fallas.vuelta}
                    <strong className="block font-extrabold">{sana ? fallas.sana.vuelta : actual.vuelta}</strong>
                  </p>
                </div>
                <div className="min-w-0 grow md:max-lg:w-full">{equipos[id].maquina}</div>
              </div>
            </EnMovimiento>
            <div className="mt-1 grid bg-primary px-4 py-2.5 text-white sm:px-5 lg:mt-2 lg:py-3">
              {[...lista.map((f) => ({ id: f.id as string, cambias: f.cambias })), { id: "sana", cambias: fallas.sana.cambias }].map((f) => (
                <p key={f.id} className={`${PILA} text-base leading-snug lg:text-lg lg:leading-snug ${f.id === (sana ? "sana" : id) ? "" : "invisible"}`}>
                  <span className="block text-base font-semibold">{rotulos.cambias}</span>
                  <strong className="block text-[1.75rem] font-extrabold leading-[1.1] tracking-tight text-secondary lg:text-[2.25rem]">{f.cambias[0]}</strong>
                  {f.cambias[1]}
                </p>
              ))}
            </div>
          </div>

          {/* su huella */}
          <div className="flex flex-col p-2 sm:p-4 md:order-1 md:max-lg:p-3">
            <div className="grow bg-white px-1 pb-1 pt-2 sm:px-4 sm:pb-2 sm:pt-3 md:max-lg:px-1.5 md:max-lg:pt-1.5">
              <div role="group" aria-label="Qué se compara" className="vb-js flex border-2 border-primary bg-primary xl:w-fit">
                {MODOS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={modo === m.id}
                    onClick={() => setModo(m.id)}
                    className={`flex min-h-11 flex-auto cursor-pointer items-center justify-center gap-1.5 px-1.5 text-[.9375rem] font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:px-3 xl:px-4 xl:text-base ${modo === m.id ? m.activo : "text-white hover:bg-white/15"}`}
                  >
                    {m.muestra && <i className={`h-3.5 w-3.5 shrink-0 border-2 ${m.muestra}`} aria-hidden="true" />}
                    {modos[m.id]}
                  </button>
                ))}
              </div>
              <div key={`${id}${modo}${dir}`} className="mx-auto mt-2 max-w-[29rem] xl:max-w-none">
                <div className="hidden xl:block">
                  <Espectro {...grafica} titulo={titulo} />
                </div>
                <div className="xl:hidden">
                  <Espectro {...grafica} forma="alta" titulo={titulo} />
                </div>
              </div>
            </div>
            <div className="mt-2">
              <Direcciones falla={visto} activa={dir} onElige={(d) => setElegida({ de: id, dir: d })} />
              <p className="mt-2 flex min-h-8 flex-wrap items-center gap-x-3 px-1 text-base leading-snug">
                <span>
                  <strong className="text-2xl font-extrabold leading-none tracking-tight">{nivel(visto).toFixed(1)}</strong> mm/s
                </span>
                {zona(id) ? <ZonaIso valor={nivel(visto)} /> : <span className="font-bold">{fallas.sinZona}</span>}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-sm leading-snug text-white/80">{fallas.rotulo}</p>

      <div className="vb-pila mt-5 grid">
        {lista.map((f) => {
          const par = lista.find((x) => x.id === espectroDe(f.id).parecida?.es);
          return (
            <div key={f.id} data-despeja className={`${PILA} grid content-start gap-x-10 gap-y-4 md:grid-cols-2 lg:grid-cols-3 ${f.id === id ? "" : "invisible"}`}>
              <div>
                <h3 className="text-[1.75rem] font-extrabold leading-none tracking-tight lg:text-[2.125rem]">{f.nombre}</h3>
                <p className="mt-3 text-lg leading-snug">
                  <strong className="block font-extrabold text-secondary">{rotulos.ve}</strong>
                  {f.ve}
                </p>
                <p className="vb-sinjs mt-3 hidden text-lg leading-snug">
                  <strong className="block font-extrabold text-secondary">{rotulos.cambias}</strong>
                  {f.cambias.join(" ")}
                </p>
              </div>
              <div>
                <p className="text-lg leading-snug">
                  <strong className="block font-extrabold text-secondary">{rotulos.mueve}</strong>
                  {f.mueve}
                </p>
                <p className="mt-3 text-lg leading-snug">
                  <strong className="block font-extrabold text-secondary">
                    {rotulos.parece} {par?.nombre.toLowerCase()}
                  </strong>
                  {f.distingue}
                </p>
              </div>
              <div className="max-lg:md:col-span-2">
                <p className="text-base leading-snug">
                  <strong className="font-extrabold">Ojo:</strong> {f.ojo}{" "}
                  {f.enlace && (
                    <Link href={f.enlace.href} prefetch={false} className={`inline-block py-1 ${LIGA}`}>
                      {f.enlace.texto}
                    </Link>
                  )}
                </p>
                <a
                  href={`${whatsapp}?text=${encodeURIComponent(fallas.mensaje.replace("{falla}", f.tiene))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex min-h-13 items-center justify-center gap-2.5 rounded-xs bg-secondary px-6 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:w-fit"
                >
                  <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3.5 20.5l1.3-4.6a8.6 8.6 0 1 1 3.4 3.3z" />
                    <path d="M8.8 8.2c-.6 3.4 3.6 7.6 7 7l.6-1.7-2.2-1.2-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1.2-2.2z" fill="currentColor" stroke="none" />
                  </svg>
                  {fallas.boton} por WhatsApp
                </a>
              </div>
            </div>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {sana ? `${titulo} ${rotulos.cambias} ${fallas.sana.cambias.join(" ")}` : `${actual.nombre}. ${titulo} ${rotulos.cambias} ${actual.cambias.join(" ")}`}
      </span>
    </div>
  );
}
