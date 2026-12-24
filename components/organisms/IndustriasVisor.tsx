"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

/**
 * IndustriasVisor
 * Una sola lista de enlaces con dos formas: en escritorio, los nombres a la
 * izquierda y, al pasar el cursor o el foco, la foto del giro a la derecha;
 * en celular y tableta (aunque sea ancha: sin cursor no se podría explorar),
 * tarjetas con foto que se deslizan. En los dos casos el
 * clic lleva a /industrias/<slug>.
 *
 * En escritorio las fotos que no se ven quedan con display: none, para que el
 * navegador no baje las once.
 */

export type FichaIndustria = {
  nombre: string;
  slug: string;
  foto: { src: string };
  equipos: string[];
  enLinea: string[];
};

export default function IndustriasVisor({ fichas }: { fichas: FichaIndustria[] }) {
  const [activa, setActiva] = useState(0);

  return (
    <ul className="relative -mx-6 mt-7 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-3 visor:mx-0 visor:block visor:overflow-visible visor:px-0 visor:pb-0">
      {fichas.map((f, i) => {
        const es = i === activa;
        return (
          <li key={f.slug} className="w-[78vw] max-w-[21rem] shrink-0 snap-start visor:w-[19rem] visor:max-w-none">
            <Link
              href={`/industrias/${f.slug}`}
              prefetch={false}
              aria-label={`Ver ${f.nombre.toLowerCase()}`}
              onMouseEnter={() => setActiva(i)}
              onFocus={() => setActiva(i)}
              className="flex h-full flex-col-reverse justify-end overflow-hidden rounded-lg border border-gray-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary visor:block visor:overflow-visible visor:rounded-none visor:border-0"
            >
              <span
                className={`hidden items-center justify-between border-l-4 py-2.5 pl-4 pr-3 text-lg font-bold transition-colors visor:flex ${
                  es ? "border-secondary bg-primary text-white" : "border-gray-200 text-primary"
                }`}
              >
                {f.nombre}
                <svg className={`h-4 w-4 text-secondary ${es ? "" : "invisible"}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>

              <span className={`flex flex-1 flex-col visor:absolute visor:inset-y-0 visor:left-[19rem] visor:right-0 visor:overflow-hidden visor:rounded-r-lg visor:bg-primary ${es ? "visor:motion-safe:animate-[aac-aparece_.45s_ease-out_both]" : "visor:hidden"}`}>
                <span className="relative block aspect-[16/10] w-full visor:absolute visor:inset-0 visor:aspect-auto">
                  <Image src={f.foto.src} alt="" fill sizes="(min-width: 1280px) 928px, (min-width: 1024px) 70vw, 21rem" className="object-cover" />
                </span>
                <span className="flex flex-1 flex-col gap-4 p-5 visor:absolute visor:inset-x-0 visor:bottom-0 visor:grid visor:grid-cols-2 visor:gap-8 visor:bg-gradient-to-t visor:from-[#001526] visor:via-[#001526]/85 visor:to-transparent visor:px-8 visor:pb-7 visor:pt-28 visor:text-white">
                  <span className="text-xl font-extrabold text-primary visor:hidden">{f.nombre}</span>
                  <Dato titulo="Equipos críticos" lista={f.equipos} />
                  <Dato titulo="Qué los vigila en línea" lista={f.enLinea} />
                  <span className="mt-auto font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 visor:col-span-2 visor:mt-0 visor:text-white">
                    Ver {f.nombre.toLowerCase()}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Dato({ titulo, lista }: { titulo: string; lista: string[] }) {
  return (
    <span className="block">
      <span className="block text-sm font-bold text-tertiary visor:text-secondary">{titulo}</span>
      <span className="mt-1 block text-base font-semibold leading-snug text-primary visor:text-lg visor:text-white">{lista.join(" · ")}</span>
    </span>
  );
}
