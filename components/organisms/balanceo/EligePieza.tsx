"use client";

import { useState, type ReactNode } from "react";
import type { ClavePiezaBalanceo, ServiceBalanceo } from "@/types/servicio";
import css from "./balanceo.module.css";

interface Props {
  grupos: ServiceBalanceo["lugar"]["grupos"];
  limite: string;
  /** Liga de WhatsApp sin el texto. */
  whatsapp: string;
  cuadro: string;
  cuadroBoton: string;
  marcas: Record<ClavePiezaBalanceo, ReactNode>;
}

/**
 * EligePieza
 * Nueve piezas y una sola máquina. Al elegir una, baja y se asienta en los dos
 * apoyos: con su flecha si la trae, o con una de prueba (naranja) si no. Los
 * dibujos llegan hechos del servidor; aquí solo se guarda cuál está puesta.
 * Los textos de las nueve van siempre en el HTML.
 */
export default function EligePieza({ grupos, limite, whatsapp, cuadro, cuadroBoton, marcas }: Props) {
  const [id, setId] = useState<ClavePiezaBalanceo>("rotor");
  const todas = grupos.flatMap((g) => g.piezas.map((p) => ({ ...p, prueba: g.prueba, mandar: g.mandar, datos: g.datos })));
  const pieza = todas.find((p) => p.id === id) ?? todas[0];
  const mensaje = `Hola, quiero balancear ${pieza.una} en taller. Les mando ${pieza.datos}.`;

  return (
    <div className="mt-5 lg:mt-6">
      <noscript>
        <style>{".bal-ficha{display:block!important;margin-bottom:.75rem}"}</style>
      </noscript>
      {/* Las nueve a la vista: un renglón en computadora, tres en celular */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[5fr_4fr] lg:gap-6">
        {grupos.map((g) => (
          <div key={g.titulo} role="group" aria-label={g.titulo}>
            <p className="flex items-center gap-2.5 text-base font-extrabold leading-tight text-primary lg:text-lg">
              <span className={`h-3 w-9 shrink-0 rounded-full ${g.prueba ? "bg-secondary" : "bg-primary"}`} aria-hidden="true" />
              {g.titulo}
            </p>
            <div className={`mt-2.5 grid gap-1.5 lg:gap-2 ${g.prueba ? "grid-cols-4" : "grid-cols-6 sm:grid-cols-5"}`}>
              {g.piezas.map((p, i) => {
                const si = p.id === id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={si}
                    aria-controls="bal-maquina"
                    onClick={() => setId(p.id)}
                    className={`flex cursor-pointer flex-col items-center justify-between rounded-xs border-2 px-1 pb-1 pt-1 text-center text-sm font-bold leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary ${g.prueba ? "" : i < 3 ? "max-sm:col-span-2" : "max-sm:col-span-3"} lg:pb-2 lg:text-[.9375rem] lg:leading-tight ${si ? "border-secondary bg-white" : "border-transparent bg-white/60 hover:border-primary/30 hover:bg-white"}`}
                  >
                    <svg viewBox={cuadroBoton} className="h-auto w-full max-w-[6rem] lg:max-w-[8rem]" aria-hidden="true">
                      <use href={`#pz-${p.id}`} />
                    </svg>
                    <span className="flex min-h-9 items-center lg:min-h-10">{p.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div id="bal-maquina" className="mt-5 grid grid-cols-1 items-center gap-x-12 gap-y-4 lg:mt-7 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <svg viewBox={cuadro} className="h-auto w-full" role="img" aria-label={`${pieza.nombre} sobre los dos apoyos de la máquina${pieza.prueba ? ", montado en una flecha de prueba" : ", con su propia flecha"}. Se señalan ${pieza.prueba ? "el ancho" : "el largo"}, el diámetro y dónde se corrige el peso`}>
          <use href="#mq-atras" />
          <g key={`p-${id}`} className={css.baja}>
            <use href={`#pz-${id}`} />
          </g>
          <use href="#mq-frente" />
          <g key={`m-${id}`} className={css.marca}>
            {marcas[id]}
          </g>
        </svg>
        <div>
          <div aria-live="polite" className="lg:min-h-[9.75rem]">
            {todas.map((p) => (
              <div key={p.id} className={`bal-ficha ${p.id === id ? "" : "hidden"}`}>
                <h4 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem]">{p.nombre}</h4>
                <p className="mt-1.5 text-base font-bold leading-snug text-primary lg:text-lg">{p.prueba ? "Se monta en una flecha de prueba." : "Va directo sobre los dos apoyos."}</p>
                <p className="mt-1 text-base leading-snug text-gray-700 lg:text-lg lg:leading-snug">{p.texto}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t-2 border-primary pt-4 text-lg font-extrabold leading-snug text-primary lg:text-xl">{limite}</p>
          <p className="mt-1.5 text-base leading-snug text-gray-700 lg:text-[1.0625rem]">{pieza.mandar}</p>
          <a
            href={`${whatsapp}?text=${encodeURIComponent(mensaje)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-6 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
          >
            Mandar foto de {pieza.una}
          </a>
        </div>
      </div>
    </div>
  );
}
