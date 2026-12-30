"use client";

import type { CSSProperties } from "react";
import type { MesGases, ServiceGases } from "@/types/servicio";
import { Signo } from "../integral/signos";
import { recuerda } from "./memoria";
import css from "./gases.module.css";

/** Las primeras cuatro hojas del calendario: de julio sí se sabe, de las demás no. Tocar una abre el juego en ese mes. */
export default function Hojas({ meses, hojas }: { meses: Pick<MesGases, "nombre" | "corto">[]; hojas: ServiceGases["apertura"]["hojas"] }) {
  return (
    <div className="relative z-10">
      <nav aria-label={hojas.etiqueta} className="relative grid grid-cols-4 gap-1.5 px-1 pt-3 before:absolute before:inset-x-0 before:top-1 before:h-1.5 before:rounded-full before:bg-[#bcd2df] lg:gap-3 lg:px-3">
        {meses.map((m, i) => (
          <a
            key={m.nombre}
            href="#gs-mes"
            onClick={() => recuerda({ mes: i })}
            style={{ "--i": i } as CSSProperties}
            className={`${css.hoja} ${css.cae} flex min-h-22 flex-col bg-white text-center text-primary shadow-[0_4px_14px_rgb(0_21_38/.5)] transition-[translate] hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary lg:min-h-28`}
          >
            <span className="bg-[#0f3f5a] pb-1 pt-2 text-sm font-bold leading-tight tracking-tight text-white sm:text-base lg:pt-2.5 xl:text-lg xl:leading-tight">
              <span aria-hidden="true" className="min-[380px]:hidden">
                {m.corto}
              </span>
              <span className="max-[379px]:sr-only">{m.nombre}</span>
            </span>
            <span className="sr-only">: {i ? hojas.sr.noSabes : hojas.sr.sabes}</span>
            <span aria-hidden="true" className="flex flex-1 items-center justify-center gap-1 px-1 font-extrabold leading-none tracking-tight xl:gap-2">
              {i ? (
                <span className="text-[2.4rem] text-secondary-dark lg:text-[3rem]">{hojas.noSabes}</span>
              ) : (
                <>
                  <Signo de="bien" className="h-7 w-7 max-[379px]:h-6 max-[379px]:w-6 xl:h-8 xl:w-8" />
                  <span className="text-lg lg:text-xl xl:text-2xl">{hojas.sabes}</span>
                </>
              )}
            </span>
          </a>
        ))}
      </nav>
      <p className="mt-3 flex justify-between gap-4 text-base leading-snug lg:px-3">
        <strong className="gs-js font-bold">{hojas.invita}</strong>
        <span className="text-white/90">{hojas.rotulo}</span>
      </p>
    </div>
  );
}
