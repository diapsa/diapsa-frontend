"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ServiceAcusticos } from "@/types/servicio";
import { LIGA, opcion } from "./estilos";
import { MOTIVO_SIN_RESPALDO, recuerda, useRecuerdo } from "./memoria";

type Textos = ServiceAcusticos["apertura"]["respaldo"];

/** La pregunta que decide todo. El dibujo la contesta: la planta se apaga o sigue. */
export default function Respaldo({ textos, dibujo }: { textos: Textos; dibujo: ReactNode }) {
  const [hay, setHay] = useState<"no" | "si">();
  const { motivo } = useRecuerdo();
  const elige = (r: "no" | "si") => {
    setHay(r);
    /* si todo depende de ese equipo, el formulario ya lo trae; se puede quitar ahí */
    if (r === "no") recuerda({ motivo: MOTIVO_SIN_RESPALDO });
    else if (motivo === MOTIVO_SIN_RESPALDO) recuerda({ motivo: undefined });
  };
  return (
    <section aria-labelledby="au-respaldo" data-planta={hay === "no" ? "para" : hay === "si" ? "sigue" : undefined}>
      <h2 id="au-respaldo" className="text-[min(1.45rem,5.7vw)] font-extrabold leading-tight tracking-tight lg:text-[1.9rem] lg:leading-tight">{textos.pregunta}</h2>
      <div className="mt-1 max-lg:-mx-2">{dibujo}</div>
      <div data-despeja role="group" aria-labelledby="au-respaldo" className="au-js mt-2 grid grid-cols-2 gap-2">
        {(["no", "si"] as const).map((r) => (
          <button key={r} type="button" aria-pressed={hay === r} onClick={() => elige(r)} className={`${opcion(hay === r)} max-lg:!px-2`}>
            {textos.opciones[r]}
          </button>
        ))}
      </div>
      {/* guarda su lugar: al contestar nada brinca */}
      <div data-despeja aria-live="polite" className="mt-3 min-h-[6.9rem] sm:min-h-[3.9rem] lg:min-h-[7.7rem] xl:min-h-[6.1rem]">
        {!hay && <p className="au-js text-base leading-snug text-white/90 lg:text-lg">{textos.falta}</p>}
        {(["no", "si"] as const).map((r) => {
          const { titulo, texto, liga } = textos.respuestas[r];
          return (
            <div key={r} className={`au-todo ${hay === r ? "" : "hidden"}`}>
              {/* sin JavaScript no hay botones: aquí se lee a cuál contesta */}
              <p className="au-sin hidden text-base font-bold">{textos.opciones[r]}</p>
              <p className="text-[1.35rem] font-extrabold leading-tight tracking-tight text-secondary lg:text-2xl lg:leading-tight">{titulo}</p>
              <p className="mt-1 text-base leading-snug lg:text-lg lg:leading-snug">
                {texto} <Link href={liga.href} prefetch={false} className={`${LIGA} inline-block py-1`}>{liga.texto}</Link>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
