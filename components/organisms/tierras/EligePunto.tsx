"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { ClavePuntoTierra, ServiceTierras } from "@/types/servicio";
import Marca from "./Marca";
import css from "./tierras.module.css";

interface Props {
  puntos: ServiceTierras["puntos"];
  escenas: Record<ClavePuntoTierra, ReactNode>;
  iconos: Record<ClavePuntoTierra, ReactNode>;
  /** Liga de WhatsApp sin el texto. */
  whatsapp: string;
}

/** Aviso en la ventana: qué punto se eligió. */
export const ELEGIDO = "tf-elegido";
const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark";

/**
 * EligePunto
 * Se elige el punto y se ve dónde se corta su camino a tierra; con el
 * interruptor, cómo queda corregido. Los dibujos llegan hechos del servidor y
 * las seis fichas van siempre en el HTML. Cada botón sirve de ancla
 * (#punto-tanque): quien llega con ella encuentra ese punto abierto.
 */
export default function EligePunto({ puntos, escenas, iconos, whatsapp }: Props) {
  const [id, setId] = useState<ClavePuntoTierra>("tanque");
  const [bien, setBien] = useState(false);
  const todos = puntos.grupos.flatMap((g) => g.puntos);
  const punto = todos.find((p) => p.id === id) ?? todos[0];

  const elige = (p: ClavePuntoTierra) => {
    setId(p);
    /* el contador del final ya trae sumado el que se eligió aquí */
    dispatchEvent(new CustomEvent(ELEGIDO, { detail: p }));
  };

  useEffect(() => {
    const abrir = () => {
      const pedido = location.hash.replace("#punto-", "");
      if (document.getElementById(`punto-${pedido}`)) setId(pedido as ClavePuntoTierra);
    };
    abrir();
    addEventListener("hashchange", abrir);
    return () => removeEventListener("hashchange", abrir);
  }, []);

  return (
    <div className="mt-5 lg:mt-6">
      <noscript>
        <style>{`.tf-ficha{display:block!important;margin-bottom:2.5rem}.tf-ficha .${css.siBien}{display:block!important}.tf-estado{display:none!important}`}</style>
      </noscript>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_7.5rem] md:gap-3 lg:grid-cols-[minmax(0,1fr)_15.75rem] lg:gap-6">
        {puntos.grupos.map((g) => (
          <div key={g.titulo} role="group" aria-label={g.titulo} className="flex flex-col">
            <p className="flex flex-1 items-center gap-2.5 text-base font-extrabold leading-tight text-primary lg:whitespace-nowrap lg:text-lg">
              <span className={`h-3 w-9 shrink-0 rounded-full md:max-lg:w-3 ${g.pararrayos ? "bg-secondary" : "bg-primary"}`} aria-hidden="true" />
              {g.titulo}
            </p>
            <div className={`mt-2.5 grid gap-1.5 lg:gap-2 ${g.pararrayos ? "grid-cols-1" : "grid-cols-6 md:grid-cols-5"}`}>
              {g.puntos.map((p, i) => {
                const si = p.id === id;
                return (
                  <button
                    key={p.id}
                    id={`punto-${p.id}`}
                    type="button"
                    aria-pressed={si}
                    aria-controls="tf-escena"
                    onClick={() => elige(p.id)}
                    className={`flex scroll-mt-32 cursor-pointer items-center rounded-xs border-2 px-1 pb-1 pt-1.5 text-center text-sm font-bold leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary md:min-h-32 lg:pb-2 lg:text-[.9375rem] lg:leading-tight ${g.pararrayos ? "justify-center gap-3 md:flex-col md:justify-between md:gap-0" : `flex-col justify-between ${i < 3 ? "col-span-2" : "col-span-3"} md:col-span-1`} ${si ? "border-secondary bg-white" : "border-transparent bg-white/60 hover:border-primary/30 hover:bg-white"}`}
                  >
                    {iconos[p.id]}
                    <span className="flex min-h-9 items-center lg:min-h-10">{p.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div id="tf-escena" data-estado={bien ? "bien" : "falla"} className="mt-5 grid grid-cols-1 items-start gap-x-8 gap-y-4 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:mt-6 lg:grid-cols-[minmax(0,35rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-5">
        <div className="mx-auto w-full max-w-[35rem] max-md:order-2 md:row-start-2 lg:row-span-2 lg:row-start-1">
          <div key={id}>{escenas[id]}</div>
          <p className="mt-1 text-sm leading-snug text-gray-600">{puntos.rotulo}</p>
        </div>
        <div className="max-md:order-1 md:col-span-2 md:row-start-1 lg:col-span-1 lg:col-start-2 lg:pt-6">
          <div role="group" aria-label="Estado del punto" className="tf-estado flex w-full max-md:max-w-none max-w-[24rem] border-2 border-primary bg-primary">
            {([false, true] as const).map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={bien === v}
                onClick={() => setBien(v)}
                className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 px-2 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${bien === v ? "bg-secondary text-primary" : "text-white hover:bg-white/15"}`}
              >
                {puntos.botones[v ? "bien" : "falla"]}
              </button>
            ))}
          </div>
        </div>
        <div className="max-md:order-3 md:row-start-2 lg:col-start-2">
          {todos.map((p) => (
            <div key={p.id} className={`tf-ficha ${p.id === id ? "" : "hidden"}`}>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem]">{p.nombre}</h3>
              {p.medicion.map((m, i) => (
                <p key={m} className={`mt-2 ${i ? css.siBien : css.siFalla}`}>
                  <span className="block text-base leading-tight text-gray-700">{i ? "Se vuelve a medir:" : "La medición dice:"}</span>
                  <span className="mt-1 flex items-center gap-2.5 text-[1.75rem] font-extrabold leading-none tracking-tight text-primary lg:text-[2.25rem]">
                    <Marca cumple={i === 1} className="h-9 w-9" />
                    {m}
                  </span>
                </p>
              ))}
              <p className={`mt-3 text-base leading-snug text-primary lg:text-lg lg:leading-snug ${css.siFalla}`}>
                <strong className="font-extrabold">Qué pasó:</strong> {p.falla}
              </p>
              <p className={`mt-3 text-base leading-snug text-primary lg:text-lg lg:leading-snug ${css.siBien}`}>
                <strong className="font-extrabold">Se corrige:</strong> {p.corrige}
              </p>
              <p className="mt-2 text-base leading-snug text-gray-700">
                <strong className="font-extrabold text-primary">Se mide:</strong> {p.mide}
              </p>
              {p.ojo && (
                <p className="mt-2 text-base leading-snug text-gray-700">
                  <strong className="font-extrabold text-primary">Ojo:</strong> {p.ojo}
                </p>
              )}
              <div className="mt-4 border-t-2 border-primary pt-4">
                <p className="text-base leading-snug text-primary lg:text-lg lg:leading-snug">
                  <strong className="font-extrabold">Mándanos</strong> {p.manda}.
                </p>
                <a
                  href={`${whatsapp}?text=${encodeURIComponent(`Hola, quiero cotizar la medición de tierras físicas de ${p.una}. ${p.mensaje}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-6 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
                >
                  Mandar foto de {p.una}
                </a>
              </div>
              {(p.campo || p.enlace) && (
                <div className="mt-4 flex items-center gap-4 text-base leading-snug text-primary">
                  {p.campo && <Image src={p.campo.src} alt={p.campo.alt} width={148} height={99} sizes="148px" className="h-[5.5rem] w-[8.25rem] shrink-0 object-cover" />}
                  <p>
                    {p.campo && <span className="mb-1.5 block text-sm font-semibold">{p.campo.pie}</span>}
                    {p.enlace && (
                      <>
                        {p.enlace.pregunta}{" "}
                        <Link href={p.enlace.href} prefetch={false} className={LIGA}>
                          {p.enlace.texto}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {bien ? `${punto.nombre}: ${punto.corregido ?? puntos.corregido}` : `${punto.nombre}: ${punto.causa}`}
      </span>
    </div>
  );
}
