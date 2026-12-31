"use client";

import type { Ref } from "react";
import datos from "@/data/seguridad-de-ductos.json";
import { SITE_CONFIG } from "@/lib/constants";
import { NBSP, pon } from "../../ultrasonido/textos";
import Etapa from "../Etapa";
import { nota, ordena, type Parte, type Plan } from "../memoria";
import { laParte, receta } from "./datos";
import css from "./plan.module.css";
import T from "./textos.json";

const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";
const BOTON = `inline-flex min-h-13 items-center justify-center gap-2.5 rounded-xs border-2 px-6 text-base font-bold leading-tight transition-colors max-sm:w-full ${FOCO}`;

/** La hoja que se cotiza: por dónde se empieza, qué sigue y con qué se atiende cada parte. */
export default function Hoja({ plan, papel, alPoner, alQuitar }: { plan: Plan; papel: Ref<HTMLDivElement>; alPoner: (id: Parte) => void; alQuitar: (id: Parte) => void }) {
  const van = ordena(plan);
  const escrito = nota(plan);
  const lleva = T.fluido.opciones.find(([id]) => id === plan.fluido)?.[1];
  const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(escrito ? pon(T.mensaje, "nota", escrito) : datos.cta.whatsapp)}`;
  return (
    <div id="mi-plan" className={css.hoja}>
      <div className={css.pestanas}>
        <h3 id="sd-plan-hoja">{T.pestana}</h3>
        {lleva && (
          <p key={lleva} className={css.entra}>
            {lleva}
          </p>
        )}
      </div>
      <div ref={papel} tabIndex={-1} role="group" aria-labelledby="sd-plan-hoja" className={css.papel}>
        {van.length === 0 ? (
          <div data-ventana className={css.vacia}>
            <p className="text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:text-[2.25rem]">{T.vacia[0]}</p>
            <p className="mt-2 text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{T.vacia[1]}</p>
            <ol aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  <span className={css.signo}>{n}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <ol className={css.renglones}>
            {van.map((id, i) => {
              const { nombre, etapa } = laParte(id);
              const { grande, texto } = receta(id, plan);
              return (
                <li key={id} data-etapa={etapa} data-primero={i === 0 || undefined} data-ventana={i === 0 ? "" : undefined} className={css.renglon}>
                  {i === 0 && <p className={css.banda}>{T.empieza}</p>}
                  <span aria-hidden="true" className={css.signo} data-va={i + 1}>
                    {i + 1}
                  </span>
                  <p className={css.parte}>{nombre}</p>
                  <p key={grande} className={`${css.grande} ${css.entra}`}>
                    {NBSP(grande)}
                  </p>
                  <p key={texto} className={`${css.texto} ${css.entra}`}>
                    {NBSP(texto)}
                  </p>
                  <div className={css.etapa}>
                    <Etapa de={etapa} />
                  </div>
                  {i > 0 && (
                    <button type="button" onClick={() => alPoner(id)} aria-label={`${T.primero}: ${nombre}`} className={css.primero}>
                      {T.primero}
                    </button>
                  )}
                  <button type="button" onClick={() => alQuitar(id)} aria-label={pon(T.quitar, "parte", nombre)} className={css.quitar}>
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M4 4l12 12M16 4L4 16" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
        <div className={css.salida}>
          <div className="flex flex-wrap gap-2.5">
            <a href="#contacto" className={`${BOTON} ${escrito ? "border-secondary bg-secondary hover:border-primary hover:bg-primary hover:text-white" : "border-primary bg-white hover:bg-primary hover:text-white"}`}>
              {escrito ? T.cotizar : T.sinPlan}
            </a>
            {escrito && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${BOTON} border-primary bg-white hover:bg-primary hover:text-white`}>
                {T.whatsapp}
              </a>
            )}
          </div>
          {/* por WhatsApp sale sin pasar por el formulario, que ya lo pide */}
          {escrito && <p className="mt-3 text-pretty text-base leading-snug">{T.nota}</p>}
        </div>
      </div>
    </div>
  );
}
