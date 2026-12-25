"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import IconoMenu from "@/components/atoms/IconoMenu";
import type { EquipoCondicion } from "@/lib/equipos-condicion";

/**
 * ServiciosCondicion
 * Los diez servicios de monitoreo de condición, todos a la vista y con foto,
 * y arriba un selector por equipo: el jefe de mantenimiento sabe qué máquina
 * le preocupa, no siempre qué técnica la revisa. Al elegir uno, los servicios
 * que lo revisan pasan al frente y los demás se atenúan, sin desaparecer.
 *
 * Sustituye al carrusel de dos frentes (2026-12-25): enseñaba dos servicios
 * a la vez y había que descubrir los otros ocho.
 */

export type ServicioCondicion = {
  slug: string;
  titulo: string;
  texto?: string;
  href: string;
  icono?: string;
  imagen?: { src: string; alt: string };
  rotulo?: string;
};

export default function ServiciosCondicion({ servicios, equipos }: { servicios: ServicioCondicion[]; equipos: EquipoCondicion[] }) {
  const [elegido, setElegido] = useState<string | null>(null);
  const equipo = equipos.find((e) => e.id === elegido);
  const revisa = (s: ServicioCondicion) => !equipo || equipo.servicios.includes(s.slug);
  const lista = equipo
    ? [...equipo.servicios.flatMap((slug) => servicios.filter((s) => s.slug === slug)), ...servicios.filter((s) => !revisa(s))]
    : servicios;
  const cuantos = equipo?.servicios.length ?? 0;

  const ficha = (sel: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
      sel ? "border-primary bg-primary text-white" : "border-primary/25 bg-white text-primary hover:border-primary"
    }`;

  return (
    <section id="servicios" className="w-full scroll-mt-24 bg-gray-50 py-12 lg:py-16" aria-labelledby="servicios-condicion">
      <div className="mx-auto max-w-7xl px-6">
        <h2 id="servicios-condicion" className="text-3xl font-extrabold leading-tight text-primary lg:text-4xl">
          ¿QUÉ EQUIPO <span className="text-secondary">TE PREOCUPA?</span>
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-tertiary">Elígelo y te marcamos qué servicios lo revisan.</p>

        <div role="group" aria-label="Equipos" className="mt-5 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!equipo} onClick={() => setElegido(null)} className={ficha(!equipo)}>
            Todos
          </button>
          {equipos.map((e) => (
            <button key={e.id} type="button" aria-pressed={e.id === elegido} onClick={() => setElegido(e.id)} className={ficha(e.id === elegido)}>
              {e.nombre}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm font-semibold text-primary" aria-live="polite">
          {equipo
            ? `${equipo.nombre}: ${cuantos === 1 ? "lo revisa 1 servicio" : `los revisan ${cuantos} servicios`}`
            : `${servicios.length} servicios, para equipo mecánico y eléctrico`}
        </p>

        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {lista.map((s) => (
            <li key={s.slug} className={`transition-opacity duration-300 ${revisa(s) ? "" : "opacity-35 focus-within:opacity-100 hover:opacity-100"}`}>
              <Link
                href={s.href}
                prefetch={false}
                className="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-primary/10 transition-shadow hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-gray-100">
                  {s.imagen && (
                    <Image
                      src={s.imagen.src}
                      alt={s.imagen.alt}
                      fill
                      sizes="(min-width: 1280px) 235px, (min-width: 1024px) 19vw, (min-width: 768px) 31vw, 45vw"
                      className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                    />
                  )}
                  <span className="absolute bottom-0 left-0 hidden sm:block">
                    <IconoMenu icono={s.icono} className="rounded-none rounded-tr-lg !bg-white group-hover:!bg-secondary" />
                  </span>
                  {s.rotulo && <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-white">{s.rotulo}</span>}
                </span>
                <span className="flex flex-1 flex-col p-3 sm:p-4">
                  <span className="font-bold leading-snug text-primary">{s.titulo}</span>
                  {s.texto && <span className="mt-1.5 hidden text-sm leading-snug text-tertiary sm:block">{s.texto}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
