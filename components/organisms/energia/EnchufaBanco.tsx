"use client";

import { useState, type ReactNode } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import EnMovimiento from "../vibraciones/EnMovimiento";
import { useAvance } from "./avance";
import { corriente, lecturas, type Banco } from "./calculos";
import { Regla } from "./Medidores";
import OndaBancoTrazo, { Atraso } from "./OndaBanco";

const ANTES = corriente("sin").thd;

/** El banco se enchufa a la vista: la corriente deja de llegar tarde y la onda empeora, o no. */
export default function EnchufaBanco({ banco, children }: { banco: Pick<ServiceEnergia["banco"], "posiciones" | "lecturas" | "texto">; children: ReactNode }) {
  const [[desde, id], setPaso] = useState<[Banco, Banco]>(["sin", "sin"]);
  const [t, arranca] = useAvance();
  const { posiciones, lecturas: dice } = banco;
  const { tarde, distorsion } = lecturas(id);
  const frase = posiciones.find((p) => p.id === id)?.frase ?? posiciones[0].frase;

  return (
    <div className="mt-3">
      <div role="group" aria-label={banco.texto} className="en-js grid grid-cols-3 border-2 border-white">
        {posiciones.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === id}
            onClick={() => {
              if (p.id === id) return;
              setPaso([id, p.id]);
              arranca();
            }}
            className={`min-h-13 cursor-pointer px-1.5 text-base font-extrabold leading-tight tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white lg:text-lg ${p.id === id ? "bg-secondary text-primary" : "hover:bg-white/15"}`}
          >
            {p.boton}
          </button>
        ))}
      </div>
      <div data-despeja className="mt-3 items-end gap-x-10 lg:mt-4 lg:grid lg:grid-cols-2">
        <EnMovimiento sobre="marino" className="max-lg:mx-auto max-lg:max-w-[32rem]">
          <div data-banco={id}>{children}</div>
        </EnMovimiento>
        <div>
          <p aria-live="polite" className="text-[1.75rem] font-extrabold leading-[1.1] tracking-tight max-lg:mt-1 lg:text-[2.25rem]">
            {frase[0]} <span className={id === "solo" ? "text-[#ff9c90]" : "text-secondary"}>{frase[1]}</span>
          </p>
          <div className="sm:hidden">
            <OndaBancoTrazo banco={id} desde={desde} avance={t} forma="alta" />
          </div>
          <div className="mt-2 max-sm:hidden">
            <OndaBancoTrazo banco={id} desde={desde} avance={t} />
          </div>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 border-t border-white/25 pt-2.5 lg:mt-3 lg:gap-x-10">
        <div className="content-start items-center gap-x-6 lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
          <dt className="text-base font-semibold leading-tight lg:col-span-2 lg:text-lg">
            {dice.atraso}: {dice.atrasoEs}
          </dt>
          <dd className="whitespace-nowrap text-[2.5rem] font-extrabold leading-none tracking-[-.04em] tabular-nums lg:text-[3.5rem]">
            {tarde} <span className="text-base tracking-normal lg:text-xl">{dice.tarde}</span>
          </dd>
          <dd className="max-w-[19rem] max-lg:hidden" aria-hidden="true">
            <Atraso banco={id} />
          </dd>
          <dd className="mt-2 text-sm leading-tight lg:hidden">{dice.contra}</dd>
        </div>
        <div className="content-start items-center gap-x-6 lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
          <dt className="text-base font-semibold leading-tight lg:col-span-2 lg:text-lg">{dice.distorsion}</dt>
          <dd className={`text-[2.5rem] font-extrabold leading-none tracking-[-.04em] tabular-nums lg:text-[3.5rem] ${id === "solo" ? "text-[#ff9c90]" : ""}`}>{distorsion} %</dd>
          <dd className="max-w-[24rem] max-lg:mt-2">
            <Regla valor={corriente(id).thd} max={62} vara={ANTES} sobre="marino" neutra={id === "sin"} />
            <span className="block text-sm leading-tight lg:text-base">{dice.antes}</span>
          </dd>
        </div>
      </dl>
      {/* sin JavaScript no hay botones: los otros dos casos se leen */}
      <noscript>
        {posiciones.slice(1).map((p) => {
          const v = lecturas(p.id);
          return (
            <p key={p.id} className="mt-3 border-t border-white/25 pt-3 text-lg leading-snug">
              <strong className="font-extrabold">{p.boton}.</strong> {p.frase.join(" ")} {dice.atraso}: {v.tarde} {dice.tarde}. {dice.distorsion}: {v.distorsion} %.
            </p>
          );
        })}
      </noscript>
    </div>
  );
}
