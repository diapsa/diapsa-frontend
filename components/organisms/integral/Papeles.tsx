"use client";

import type { CSSProperties } from "react";
import type { MaquinaIntegral, ServiceIntegral } from "@/types/servicio";
import { leeMesa, pon } from "./memoria";
import { Signo } from "./signos";
import css from "./integral.module.css";

const GIROS = [-4, 2, -2, 3];

/** Los cuatro reportes de la bomba, dejados sobre la mesa. Tocar uno lleva al juego con ese papel ya elegido. */
export default function Papeles({ m, papeles, juego: { estados, tecnicas } }: { m: MaquinaIntegral; papeles: ServiceIntegral["apertura"]["papeles"]; juego: Pick<ServiceIntegral["juego"], "estados" | "tecnicas"> }) {
  const alTocar = (t: MaquinaIntegral["reportes"][number]["tecnica"]) => {
    const { papel, junta } = leeMesa();
    pon({ maquina: m.id, papel: { ...papel, [m.id]: t }, junta: { ...junta, [m.id]: false } }, m.nota);
  };
  return (
    <div className="relative z-10 max-lg:-mt-8 max-lg:px-5 sm:max-lg:px-6 lg:-mt-14">
      <nav aria-label={papeles.etiqueta} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:-mx-1.5 lg:gap-0">
        {m.reportes.map((r, i) => (
          <a
            key={r.tecnica}
            href="#in-juego"
            onClick={() => alTocar(r.tecnica)}
            style={{ "--i": i, "--giro": `${GIROS[i]}deg` } as CSSProperties}
            className={`${css.suelto} relative flex min-h-15.5 items-center gap-2 bg-white px-2.5 py-1.5 text-primary shadow-[0_3px_12px_rgb(0_21_38/.45)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary max-sm:[--giro:0deg] lg:-mx-0.5 lg:min-h-28 lg:flex-col lg:items-start lg:justify-between lg:gap-1.5 lg:p-3`}
          >
            <Signo de={r.estado} className="h-8 w-8 lg:order-2 lg:h-8.5 lg:w-8.5" />
            <span className="lg:contents">
              <span className="block text-base font-extrabold leading-tight tracking-tight lg:order-1 max-[379px]:text-[.9375rem]">
                {tecnicas[r.tecnica]}
                <span className="sr-only">: </span>
              </span>
              <span className="block text-base leading-tight lg:order-3 lg:font-bold">{estados[r.estado]}</span>
            </span>
          </a>
        ))}
      </nav>
      <p className="mt-3 flex justify-between gap-4 text-base leading-snug lg:mt-4">
        <strong className="in-js font-bold">{papeles.invita}</strong>
        <span className="text-white/90">{papeles.rotulo}</span>
      </p>
    </div>
  );
}
