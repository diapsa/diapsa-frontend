"use client";

import Link from "next/link";
import type { ServiceRemoto, TieneRemoto } from "@/types/servicio";
import { NBSP } from "../ultrasonido/textos";
import { elige, useElegido } from "./memoria";
import css from "./remoto.module.css";

/** El sensor y la cámara: lo que tiene se pinta, lo que no se queda en contorno. */
function Dibujo({ tiene }: { tiene?: TieneRemoto }) {
  const con = (de: TieneRemoto) => tiene === de || tiene === "dos";
  const trazo = { stroke: "#fff", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const color = (si: boolean) => (si ? "#fc9f01" : "transparent");
  const cuerpo = (si: boolean) => (si ? "#fff" : "transparent");
  return (
    <svg viewBox="0 -8 210 110" className="h-auto w-full" aria-hidden="true">
      <g opacity={tiene && tiene !== "nada" && !con("sensores") ? 0.45 : 1} strokeDasharray={tiene === "nada" ? "6 7" : undefined}>
        <path d="M6 92h84M18 92v-8h60v8" {...trazo} fill="none" />
        <rect x="30" y="40" width="36" height="44" rx="4" {...trazo} fill={color(con("sensores"))} />
        <path d="M30 54h36" {...trazo} fill="none" />
        <path d="M34 40c0-9 6-14 14-14s14 5 14 14z" {...trazo} fill={color(con("sensores"))} />
        <path d="M35 14a19 19 0 0 1 26 0M28 5a29 29 0 0 1 40 0" {...trazo} fill="none" />
      </g>
      <g opacity={tiene && tiene !== "nada" && !con("camaras") ? 0.45 : 1} strokeDasharray={tiene === "nada" ? "6 7" : undefined}>
        <path d="M160 58v26h32M192 72v24" {...trazo} fill="none" />
        <path d="M128 30h62a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5h-62z" {...trazo} fill={color(con("camaras"))} />
        <path d="M120 24h82" {...trazo} fill="none" />
        <path d="M128 35l-14-3v24l14-3z" {...trazo} fill={cuerpo(con("camaras"))} />
      </g>
    </svg>
  );
}

/** Lo que quien lee ya tiene: es lo que llega al formulario y a WhatsApp. */
export default function Tienes({ tienes: t }: { tienes: ServiceRemoto["oferta"]["tienes"] }) {
  const elegido = useElegido();
  const o = t.opciones.find((x) => x.id === elegido);
  return (
    <div className="rm-js mt-7 lg:mt-9 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="bg-white p-4 sm:p-6 lg:px-8 lg:py-7">
        <h3 className="text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:text-[2.25rem] lg:leading-none">{t.pregunta}</h3>
        <div role="group" aria-label={t.grupo} className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-5 lg:gap-3">
          {t.opciones.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === elegido}
              onClick={() => elige(x.id)}
              className={`min-h-16 cursor-pointer rounded-xs border-2 px-3 text-balance text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-4 lg:text-lg lg:leading-tight ${x.id === elegido ? "border-primary bg-primary text-white" : "border-primary/50 bg-white hover:border-primary hover:bg-[#dfe9f0]"}`}
            >
              {x.nombre}
            </button>
          ))}
        </div>
      </div>
      <div className="grid items-center sm:min-h-52 gap-x-8 bg-primary px-4 py-5 text-white sm:p-6 sm:grid-cols-[10rem_minmax(0,1fr)] lg:min-h-[17.25rem] lg:grid-cols-[12rem_minmax(0,1fr)] lg:px-8 lg:py-6">
        <div className={o ? "w-28 max-sm:mb-3 sm:w-full" : "w-44 max-sm:mx-auto sm:col-span-2 sm:mx-auto sm:w-72"}>
          <Dibujo tiene={elegido} />
        </div>
        <div aria-live="polite" className={o ? "" : "sr-only"}>
          {o && (
            <div key={o.id} className={css.entra}>
              <p className="text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:text-[2.125rem] lg:leading-none">{o.grande}</p>
              <p className="mt-2 text-pretty text-lg leading-snug lg:mt-3">{NBSP(o.texto)}</p>
              {o.boton && (
                <a href="#contacto" className="mt-3.5 inline-flex min-h-13 items-center rounded-xs bg-secondary px-7 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:mt-4 lg:text-lg">
                  {o.boton}
                </a>
              )}
              {o.enlaces && (
                <ul className="mt-2 flex flex-wrap gap-x-7">
                  {o.enlaces.map((e) => (
                    <li key={e.href}>
                      <Link href={e.href} prefetch={false} className="inline-flex min-h-11 items-center text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                        {e.texto}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
