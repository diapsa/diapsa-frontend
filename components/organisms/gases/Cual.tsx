"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { ServiceGases } from "@/types/servicio";
import Precaucion from "../acusticos/Precaucion";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import { alTocar, decide } from "./decide";
import { Cerrado } from "./Escena";
import { recuerda, useRecuerdo } from "./memoria";
import css from "./gases.module.css";

type Textos = ServiceGases["cual"];

/** Lo que contesta la página, con el transformador y lo que le toca conectado. */
function Respuesta({ cual }: { cual: Textos }) {
  const { tocadas } = useRecuerdo();
  const r = decide(cual, tocadas);
  const boton = (
    <a href="#contacto" className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:w-full">
      {r.boton}
    </a>
  );
  return (
    <div data-despeja className="flex flex-col border-2 border-primary bg-[#dfe9f0] max-lg:-mx-3 lg:grid lg:min-h-[32rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:content-center lg:items-center lg:gap-x-7 lg:gap-y-5 lg:px-6 lg:py-6 xl:min-h-[26.5rem] xl:py-3">
      <div aria-live="polite" className="px-3 pt-3.5 lg:col-start-2 lg:row-start-1 lg:p-0">
        <p className="text-balance text-[2rem] font-extrabold leading-[1.04] tracking-[-.03em] xl:text-[2.5rem] xl:leading-[1.04]">
          {/* si no cabe en un renglón, se parte en la coma */}
          {r.grande.split(/(?<=,) /).map((t) => (
            <span key={t} className="inline-block">
              {NBSP(t)}&nbsp;
            </span>
          ))}
        </p>
        <p className="mb-4 mt-2 text-pretty text-lg leading-snug lg:mb-5 lg:mt-3">
          {NBSP(r.textos.join(" "))}
          {r.enlace && (
            <>
              {" "}
              <Link href={r.enlace.href} prefetch={false} className="whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                {r.enlace.texto}
              </Link>
            </>
          )}
        </p>
        {!r.urge && boton}
      </div>
      {/* quien ya vio gases puede tener la falla en curso: esto va antes que cotizar */}
      <div aria-live="polite" className={r.urge ? "flex items-center gap-x-6 gap-y-4 max-lg:flex-col max-lg:px-3 lg:col-span-2 lg:row-start-2" : "hidden"}>
        {r.urge && (
          <>
            <p className="flex items-center gap-3 border-2 border-primary bg-[#fff0d3] px-3 py-2.5 text-pretty text-base font-bold leading-snug">
              <Precaucion className="h-9 w-9 max-lg:self-start" />
              <span>{cual.urge}</span>
            </p>
            {boton}
          </>
        )}
      </div>
      <div className="px-6 py-3 lg:col-start-1 lg:row-start-1 lg:p-0">
        <div key={r.dibujo} className={`${css.entra} mx-auto max-w-100`}>
          <Cerrado que={r.dibujo} alt={cual.alt[r.dibujo]} className="w-full" />
        </div>
      </div>
    </div>
  );
}

/** Quien lee toca lo que es cierto del suyo y la página le dice, también, cuándo le basta la muestra. */
export default function Cual({ cual, sinJs, children }: { cual: Textos; sinJs: ReactNode; children: ReactNode }) {
  const { tocadas } = useRecuerdo();
  const toca = (id: (typeof tocadas)[number]) => {
    const van = alTocar(cual, tocadas, id);
    recuerda({ tocadas: van, nota: decide(cual, van).nota });
  };
  return (
    <section id="cual" aria-labelledby="gs-cual" className="w-full scroll-mt-16 bg-white py-8 text-primary lg:pb-8 lg:pt-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="gs-cual" titulo={cual.titulo} resalte={cual.resalte} />
        <p className="gs-js mt-1.5 text-lg leading-snug lg:mt-2 lg:text-xl lg:leading-snug">{cual.texto}</p>
        <div className="gs-js mt-3.5 grid gap-x-6 gap-y-3 lg:mt-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <div className="flex flex-col">
            <div role="group" aria-labelledby="gs-cual" className="grid flex-1 auto-rows-fr grid-cols-2 gap-2 max-lg:-mx-3 lg:gap-3">
              {cual.opciones.map((o) => {
                const esta = tocadas.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={esta}
                    onClick={() => toca(o.id)}
                    className={`flex min-h-14.5 cursor-pointer items-center gap-2.5 rounded-xs border-2 border-primary px-2.5 py-1.5 text-left text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:gap-3 lg:px-3.5 lg:text-lg lg:leading-tight xl:text-xl xl:leading-tight ${esta ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
                  >
                    <svg viewBox="0 0 26 26" className="h-6 w-6 shrink-0 lg:h-7 lg:w-7" aria-hidden="true">
                      <rect x="1.6" y="1.6" width="22.8" height="22.8" rx="3" fill={esta ? "var(--secondary)" : "#fff"} stroke={esta ? "var(--secondary)" : "currentColor"} strokeWidth="2.4" />
                      {esta && <path d="M6.6 13.6L11.2 18.2L19.6 8.4" fill="none" stroke="#002e46" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />}
                    </svg>
                    {o.boton}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-lg leading-snug max-lg:hidden">
              {!tocadas.includes("seco") && <strong className="block font-extrabold">{cual.confirma[0]}</strong>}
              {cual.confirma[1]}
            </p>
          </div>
          <Respuesta cual={cual} />
          <p className="text-lg leading-snug lg:hidden">
            {!tocadas.includes("seco") && <strong className="font-extrabold">{cual.confirma[0]}</strong>} {cual.confirma[1]}
          </p>
        </div>
        <noscript>{sinJs}</noscript>
        {/* uno seco no da lecturas ni muestras que guardar */}
        {!tocadas.includes("seco") && (
          <p className="mt-6 text-lg leading-snug lg:text-xl lg:leading-snug">
            {cual.idap.antes}
            <Link href={cual.idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {cual.idap.texto}
            </Link>
            {cual.idap.sigue}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
