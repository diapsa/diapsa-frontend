"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ClaveEquipoSensor, ServiceSensores } from "@/types/servicio";
import Sello from "./sellos";
import css from "./sensores.module.css";

interface Props {
  equipos: ServiceSensores["equipos"];
  dibujos: Record<ClaveEquipoSensor, ReactNode>;
  iconos: Record<ClaveEquipoSensor, ReactNode>;
  /** Liga de WhatsApp sin el texto. */
  whatsapp: string;
}

/**
 * EligeEquipo
 * Se elige el equipo y se ve dónde va cada sensor; con el interruptor, el lugar
 * donde muchos lo ponen y la lámina que ahí vibra sola. Los dibujos llegan
 * hechos del servidor y las seis fichas van siempre en el HTML.
 */
export default function EligeEquipo({ equipos, dibujos, iconos, whatsapp }: Props) {
  const [id, setId] = useState<ClaveEquipoSensor>("motor");
  const [mal, setMal] = useState(false);
  const { lista, botones } = equipos;
  const actual = lista.find((e) => e.id === id) ?? lista[0];

  return (
    <div className="mt-5 lg:mt-6">
      <noscript>
        <style>{`.sv-ficha{display:block!important;margin-bottom:2.5rem}.sv-par{display:block!important}.sv-ficha .${css.siNo}{visibility:visible!important;margin-bottom:.75rem}.sv-lugar{display:none!important}`}</style>
      </noscript>
      <div role="group" aria-label="Tu equipo" className="grid grid-cols-3 gap-1.5 md:grid-cols-6 lg:gap-2">
        {lista.map((e) => {
          const si = e.id === id;
          return (
            <button
              key={e.id}
              type="button"
              aria-pressed={si}
              aria-controls="sv-escena"
              onClick={() => setId(e.id)}
              className={`flex cursor-pointer flex-col items-center justify-between rounded-xs border-2 px-1 pb-1 pt-1.5 text-center text-sm font-bold leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:pb-1.5 lg:text-[.9375rem] lg:leading-tight ${si ? "border-secondary bg-white" : "border-transparent bg-white/60 hover:border-primary/30 hover:bg-white"}`}
            >
              {iconos[e.id]}
              <span className="flex min-h-9 items-center">{e.nombre}</span>
            </button>
          );
        })}
      </div>

      <div id="sv-escena" data-lugar={mal ? "no" : "va"} className="mt-5 grid grid-cols-1 items-start gap-x-8 gap-y-4 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:mt-5 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-4">
        <div className="mx-auto w-full max-w-[30rem] max-md:order-2 md:row-start-2 lg:row-span-2 lg:row-start-1">
          <div key={id}>{dibujos[id]}</div>
          <p className="mt-1 text-sm leading-snug text-gray-600">{equipos.rotulo}</p>
        </div>
        <div className="max-md:order-1 md:col-span-2 md:row-start-1 lg:col-span-1 lg:col-start-2">
          <div role="group" aria-label="Lugar del sensor" className="sv-lugar flex w-full max-w-[24rem] border-2 border-primary bg-primary max-md:max-w-none">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={mal === v}
                onClick={() => setMal(v)}
                className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 px-2 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${mal === v ? "bg-secondary text-primary" : "text-white hover:bg-white/15"}`}
              >
                <Sello clase={v ? "mal" : "bien"} className="h-6 w-6" />
                {botones[v ? "no" : "va"]}
              </button>
            ))}
          </div>
        </div>
        <div className="max-md:order-3 md:row-start-2 lg:col-start-2">
          {lista.map((e) => (
            <div key={e.id} className={`sv-ficha ${e.id === id ? "" : "hidden"}`}>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem] lg:leading-tight">{e.nombre}</h3>
              {/* las dos lecturas ocupan el mismo lugar: al cambiar, lo de abajo no brinca */}
              <div className="sv-par mt-1.5 grid text-lg leading-snug text-primary *:col-start-1 *:row-start-1 lg:text-xl lg:leading-snug">
                <div className={css.siVa}>
                  <p>
                    <strong className="font-extrabold">Va</strong> {e.va}
                  </p>
                  <p className="mt-3 text-base font-extrabold leading-tight lg:text-lg">Bien puesto, te avisa de:</p>
                  <ul className="mt-1.5 grid gap-x-6 gap-y-1 text-base leading-snug sm:grid-cols-2 lg:text-lg lg:leading-snug">
                    {e.avisa.map((a) => (
                      <li key={a} className="flex gap-2.5">
                        <span className="mt-[.45em] h-2 w-2 shrink-0 bg-secondary" aria-hidden="true" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={css.siNo}>
                  <p>
                    <strong className="font-extrabold">No</strong> {e.no}
                  </p>
                  <p className="mt-3 text-base leading-snug lg:text-lg lg:leading-snug">
                    {e.porque} <strong className="mt-1.5 block font-extrabold">{equipos.mal}</strong>
                  </p>
                </div>
              </div>
              {(e.ojo || e.enlace) && (
                <p className="mt-2.5 text-base leading-snug text-gray-700">
                  {e.ojo && (
                    <>
                      <strong className="font-extrabold text-primary">Ojo:</strong> {e.ojo}
                    </>
                  )}
                  {e.enlace && (
                    <Link href={e.enlace.href} prefetch={false} className="font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
                      {e.enlace.texto}
                    </Link>
                  )}
                </p>
              )}
              <div className="mt-4 border-t-2 border-primary pt-3.5">
                <p className="text-base leading-snug text-primary lg:text-lg lg:leading-snug">
                  <strong className="font-extrabold">Mándanos</strong> {e.manda}.
                </p>
                <a
                  href={`${whatsapp}?text=${encodeURIComponent(`Hola, quiero cotizar sensores de vibración para ${e.mi}. Les mando fotos y les digo cuántos equipos son.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3.5 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-6 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
                >
                  Mandar foto de {e.mi}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {`${actual.nombre}. ${mal ? `No ${actual.no} ${actual.porque}` : `Va ${actual.va}`}`}
      </span>
    </div>
  );
}
