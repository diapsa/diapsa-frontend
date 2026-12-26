"use client";

import { useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FichaIndustria } from "@/lib/fichas-industria";

/**
 * InicioIndustrias
 * Las industrias de la portada (la eligió Emiliano el 2026-12-25; el mosaico
 * que estaba aquí pasó a Monitoreo de Condición). Una sola foto a sangre y los once giros en letra grande: al pasar por un
 * nombre (o tocarlo) cambia la foto y se leen sus equipos críticos. Cada
 * nombre lleva a la página de su industria; con el dedo, el primer toque la
 * enseña y el segundo entra. Cada foto se descarga hasta que se elige su giro.
 * El id "industrias" lo usan las migas de las páginas de industria.
 */
export default function InicioIndustrias({ fichas }: { fichas: FichaIndustria[] }) {
  const [activa, setActiva] = useState(0);
  const [vistas, setVistas] = useState<number[]>([0]);
  const [dedo, setDedo] = useState(false);

  const ver = (i: number) => {
    setActiva(i);
    setVistas((v) => (v.includes(i) ? v : [...v, i]));
  };
  const alApuntar = (e: PointerEvent) => setDedo(e.pointerType === "touch");
  const ficha = fichas[activa];

  return (
    <section id="industrias" aria-labelledby="inicio-industrias" className="relative w-full scroll-mt-24 overflow-hidden bg-primary text-white lg:flex lg:h-[clamp(27rem,60svh,34rem)] lg:items-center">
      <div className="relative h-60 overflow-hidden sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[68%]">
        {fichas.map(
          (f, i) =>
            vistas.includes(i) && (
              <Image
                key={f.slug}
                src={f.foto}
                alt=""
                fill
                sizes="(min-width: 64rem) 70vw, 110vw"
                className={`object-cover transition-opacity duration-500 motion-reduce:transition-none lg:object-[60%_50%] ${i === activa ? "opacity-100" : "opacity-0"}`}
              />
            ),
        )}
        <div className="absolute -left-px bottom-0 right-0 top-0 hidden bg-gradient-to-r from-primary from-1% via-primary/50 via-25% to-transparent to-50% lg:block" aria-hidden="true" />
        <p className="absolute bottom-0 left-0 bg-primary px-5 pb-0 pt-3 text-[14px] font-semibold leading-snug lg:left-auto lg:right-0 lg:px-6 lg:pb-4 lg:pt-4 lg:text-base" aria-live="polite">
          <span className="sr-only">{ficha.nombre}: </span>
          {ficha.equipos.join(" · ")}
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-6 sm:px-6 lg:py-0">
        <h2 id="inicio-industrias" className="text-[40px] font-extrabold uppercase leading-[0.96] tracking-[-0.025em] lg:text-[clamp(2.75rem,4.4vw,3.9rem)]">
          En plantas <span className="text-secondary lg:block">como la tuya</span>
        </h2>
        <ul className="mt-5 columns-2 gap-x-4 lg:mt-7 lg:w-fit lg:gap-x-12" onPointerDown={alApuntar}>
          {fichas.map((f, i) => {
            const es = i === activa;
            return (
              <li key={f.slug} className="break-inside-avoid">
                <Link
                  href={`/industrias/${f.slug}`}
                  prefetch={false}
                  onPointerEnter={(e) => e.pointerType !== "touch" && ver(i)}
                  onFocus={() => !dedo && ver(i)}
                  onClick={(e) => {
                    if (dedo && !es) {
                      e.preventDefault();
                      ver(i);
                    }
                  }}
                  className={`flex min-h-11 items-center gap-2 whitespace-nowrap text-base font-bold leading-tight tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-2xl lg:min-h-0 lg:py-1.5 lg:text-[clamp(1.35rem,1.9vw,1.75rem)] ${es ? "text-secondary" : "text-white hover:text-secondary"}`}
                >
                  {f.nombre}
                  <svg className={`hidden h-5 w-5 shrink-0 lg:block ${es ? "" : "invisible"}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h15m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            );
          })}
        </ul>
        {/* Con el dedo, el segundo toque no se adivina: aquí está la entrada escrita. */}
        <Link
          href={`/industrias/${ficha.slug}`}
          prefetch={false}
          className="mt-4 flex min-h-13 items-center justify-center rounded-xs border border-white/70 px-4 text-base font-bold text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
        >
          Ver {ficha.nombre.charAt(0).toLowerCase() + ficha.nombre.slice(1)}
        </Link>
      </div>
    </section>
  );
}
