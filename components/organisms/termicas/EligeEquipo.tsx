"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { ClaveEquipoTermico, ServiceCamaras } from "@/types/servicio";
import css from "./termicas.module.css";

interface Props {
  grupos: ServiceCamaras["equipos"]["grupos"];
  etiquetas: Record<ClaveEquipoTermico, ReactNode>;
  cuadro: string;
  cuadroBoton: string;
  /** Liga de WhatsApp sin el texto. */
  whatsapp: string;
  rotulo: string;
  /** Enlace que solo sale en la banda, si se ofrece vigilarla completa. */
  enBanda?: { pregunta: string; enlace: string; href: string };
}

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark";

/**
 * EligeEquipo
 * Al elegir, el equipo se asienta, llega la cámara, se abre su vista y ahí
 * dentro aparece el color. Los dibujos ya vienen hechos del servidor y las
 * ocho fichas van siempre en el HTML. La primera pantalla puede abrir uno ya
 * elegido: cada botón es el destino de su enlace.
 */
export default function EligeEquipo({ grupos, etiquetas, cuadro, cuadroBoton, whatsapp, rotulo, enBanda }: Props) {
  const [id, setId] = useState<ClaveEquipoTermico>("tablero");
  /** La escena entra en movimiento solo cuando alguien elige. */
  const [elegido, setElegido] = useState(false);
  const todos = grupos.flatMap((g) => g.equipos);
  const equipo = todos.find((e) => e.id === id) ?? todos[0];

  useEffect(() => {
    const abrir = (hash: string) => {
      const boton = hash.startsWith("#equipo-") && document.getElementById(hash.slice(1));
      if (!boton) return;
      setId(hash.slice(8) as ClaveEquipoTermico);
      setElegido(true);
    };
    abrir(location.hash);
    const alTocar = (e: MouseEvent) => {
      const liga = (e.target as Element).closest?.('a[href^="#equipo-"]');
      if (liga) abrir(liga.getAttribute("href") ?? "");
    };
    document.addEventListener("click", alTocar);
    return () => document.removeEventListener("click", alTocar);
  }, []);

  const anima = (clase: string) => (elegido ? clase : undefined);

  return (
    <div className="mt-5 lg:mt-6">
      <noscript>
        <style>{".cam-ficha{display:block!important;margin-bottom:2rem}"}</style>
      </noscript>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[6fr_2fr] lg:gap-6">
        {grupos.map((g) => (
          <div key={g.titulo} role="group" aria-label={g.titulo}>
            <p className="flex items-center gap-2.5 text-base font-extrabold leading-tight text-primary lg:text-lg">
              <span className={`h-3 w-9 shrink-0 rounded-full ${g.material ? "bg-secondary" : "bg-primary"}`} aria-hidden="true" />
              {g.titulo}
            </p>
            <div className={`mt-2.5 grid gap-1.5 lg:gap-2 ${g.material ? "grid-cols-2" : "grid-cols-3 lg:grid-cols-6"}`}>
              {g.equipos.map((e) => {
                const si = e.id === id;
                return (
                  <button
                    key={e.id}
                    id={`equipo-${e.id}`}
                    type="button"
                    aria-pressed={si}
                    aria-controls="cam-escena"
                    onClick={() => {
                      setId(e.id);
                      setElegido(true);
                    }}
                    className={`flex scroll-mt-32 cursor-pointer flex-col items-center justify-between rounded-xs border-2 px-1 pb-1 pt-1.5 text-center text-sm font-bold leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:pb-2 lg:text-[.9375rem] lg:leading-tight ${si ? "border-secondary bg-white" : "border-transparent bg-white/60 hover:border-primary/30 hover:bg-white"}`}
                  >
                    <svg viewBox={cuadroBoton} className="h-auto w-full max-w-[5.25rem] lg:max-w-[6.25rem]" aria-hidden="true">
                      <use href={`#tc-${e.id}`} />
                    </svg>
                    <span className="flex min-h-9 items-center lg:min-h-10">{e.corto ?? e.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div id="cam-escena" className="mt-5 grid grid-cols-1 items-center gap-x-12 gap-y-4 lg:mt-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <svg key={id} viewBox={cuadro} className="h-auto w-full" role="img" aria-label={`${equipo.nombre} con su cámara térmica fija. ${equipo.va} Se marca lo que alcanza a ver y ahí adentro el punto que encontró`}>
            <use href="#tc-piso" />
            <g className={anima(css.asienta)}>
              <use href={`#tc-${id}`} />
            </g>
            <g className={anima(css.abre)}>
              <use href={`#tc-${id}-cono`} />
            </g>
            <g className={anima(css.revela)}>
              <use href={`#tc-${id}-ve`} />
            </g>
            <g className={anima(css.llega)}>
              <use href={`#tc-${id}-camara`} />
            </g>
            <g className={anima(css.rotula)}>{etiquetas[id]}</g>
          </svg>
          <p className="mt-1 text-sm leading-snug text-gray-600">{rotulo}</p>
        </div>
        <div aria-live="polite">
          {todos.map((e) => (
            <div key={e.id} className={`cam-ficha ${e.id === id ? "" : "hidden"}`}>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem]">{e.nombre}</h3>
              <p className="mt-2 text-base leading-snug text-primary lg:text-lg lg:leading-snug">
                <strong className="font-extrabold">La cámara va:</strong> {e.va.charAt(0).toLowerCase() + e.va.slice(1)}
              </p>
              <p className="mt-3 text-base font-extrabold leading-snug text-primary lg:text-lg">Encuentra:</p>
              <ul className="mt-1 space-y-1">
                {e.encuentra.map((f) => (
                  <li key={f} className="flex gap-3 text-base leading-snug text-primary lg:text-[1.0625rem]">
                    <span className="mt-[.45em] h-2 w-2 shrink-0 bg-secondary" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-base leading-snug text-gray-700">
                <strong className="font-extrabold text-primary">Ojo:</strong> {e.ojo}
              </p>
              {e.id === "banda" && enBanda && (
                <p className="mt-3 text-base leading-snug text-primary">
                  {enBanda.pregunta}{" "}
                  <a href={enBanda.href} className={LIGA}>
                    {enBanda.enlace}
                  </a>
                </p>
              )}
              <div className="mt-4 border-t-2 border-primary pt-4">
                <p className="text-base leading-snug text-primary lg:text-lg lg:leading-snug">
                  <strong className="font-extrabold">Mándanos</strong> {e.manda}.
                </p>
                <a
                  href={`${whatsapp}?text=${encodeURIComponent(`Hola, quiero cotizar una cámara térmica fija para ${e.una}. Les mando ${e.manda}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-6 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
                >
                  Mandar foto de {e.una}
                </a>
                {e.guia && (
                  <p className="mt-3 text-base text-primary">
                    <Link href={e.guia.href} prefetch={false} className={LIGA}>
                      {e.guia.texto}
                    </Link>
                  </p>
                )}
              </div>
              {e.campo && (
                <figure className="mt-4 flex items-center gap-3">
                  <Image src={e.campo.src} alt={e.campo.alt} width={148} height={99} sizes="148px" className="h-[5.5rem] w-[8.25rem] shrink-0 object-cover" />
                  <figcaption className="text-sm font-semibold leading-snug text-primary">{e.campo.pie}</figcaption>
                </figure>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
