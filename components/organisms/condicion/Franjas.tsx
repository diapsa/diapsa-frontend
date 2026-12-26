"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FRANJAS } from "@/lib/condicion/planta";

/**
 * Franjas
 * Los diez servicios a la vista en una sola pantalla: dos filas de cinco
 * fotos de campo con su nombre. Al pasar por una se abre y se lee qué hace;
 * todas son enlaces, así que con teclado se abren al recibir el foco. En
 * celular son renglones con su foto, sin nada que abrir.
 */

const POR_FILA = 5;
/** Ancho de la foto en rem: más que la franja abierta, para que siempre la cubra. */
const FOTO = 30;

function Flecha({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function Franjas({ servicios }: { servicios: typeof FRANJAS }) {
  // Una abierta por fila: la primera de arriba y la última de abajo
  const [abiertas, setAbiertas] = useState([0, POR_FILA * 2 - 1]);
  const filas = [servicios.slice(0, POR_FILA), servicios.slice(POR_FILA)];
  return (
    <section id="servicios" className="w-full scroll-mt-20 bg-white py-8 lg:py-12" aria-labelledby="franjas-titulo">
      <div className="mx-auto max-w-7xl px-6 2xl:max-w-[88rem] 2xl:px-10">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <h2 id="franjas-titulo" className="text-[1.4rem] font-extrabold leading-tight text-primary sm:text-3xl lg:text-4xl">
            DIEZ SERVICIOS <span className="text-secondary">PARA TU RUTA</span>
          </h2>
          <p className="hidden text-lg leading-snug text-tertiary lg:block lg:pb-0.5">Lo mecánico y lo eléctrico, con el mismo equipo de analistas.</p>
        </div>
        {filas.map((fila, f) => (
          <ul key={f} className={`flex flex-col gap-1.5 lg:h-[15.25rem] lg:flex-row lg:gap-2 2xl:h-[18rem] ${f === 0 ? "mt-5 lg:mt-6" : "mt-1.5 lg:mt-2"}`}>
            {fila.map((s, j) => {
              const i = f * POR_FILA + j;
              const si = i === abiertas[f];
              const abrir = () => setAbiertas((a) => a.map((x, k) => (k === f ? i : x)));
              return (
                <li
                  key={s.slug}
                  onMouseEnter={abrir}
                  onFocus={abrir}
                  className={`relative h-[3.95rem] overflow-hidden rounded-lg bg-primary transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none lg:h-full lg:min-w-0 lg:basis-0 ${
                    si ? "lg:grow-[2.3]" : "lg:grow"
                  }`}
                >
                  <Link
                    href={s.href}
                    prefetch={false}
                    className="absolute inset-0 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary"
                  >
                    {/* La foto no cambia de tamaño: cerrada se centra en lo que
                        importa y al abrir se recorre a su lugar */}
                    <span
                      className="absolute inset-y-0 right-0 w-[42%] lg:left-1/2 lg:right-auto lg:w-[30rem] lg:-translate-x-1/2 lg:transition-[translate] lg:duration-500 lg:ease-out lg:motion-reduce:transition-none lg:[translate:calc(-50%+var(--corre))_0] 2xl:w-[36rem]"
                      style={{ "--corre": si ? "0rem" : `${(((50 - s.foto.foco) / 100) * FOTO).toFixed(2)}rem` } as React.CSSProperties}
                    >
                      <Image
                        src={s.foto.src}
                        alt={s.foto.alt}
                        fill
                        sizes="(min-width: 1536px) 576px, (min-width: 1024px) 480px, 45vw"
                        className="object-cover"
                        style={{ objectPosition: s.foto.pos }}
                      />
                    </span>
                    <span
                      className="absolute inset-x-0 bottom-0 hidden h-[72%] bg-gradient-to-t from-[#001526]/95 via-[#001526]/60 to-transparent lg:block"
                      aria-hidden="true"
                    />
                    {/* Celular: nombre a la izquierda, foto a la derecha */}
                    <span className="absolute inset-y-0 left-0 flex w-[58%] items-center justify-between gap-2 pl-4 pr-3 text-[15px] font-extrabold leading-tight text-white lg:hidden">
                      {s.nombre}
                      <Flecha className="h-4 w-4 text-secondary" />
                    </span>
                    {/* Computadora: cerrada, el nombre y la flecha; abierta, qué hace */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 hidden items-end justify-between gap-2 p-4 text-[17px] font-extrabold leading-tight text-white transition-opacity duration-200 lg:flex ${
                        si ? "opacity-0" : "opacity-100 delay-200"
                      }`}
                    >
                      <span className="max-w-[9.5rem]">{s.nombre}</span>
                      <Flecha className="mb-0.5 h-4 w-4 text-secondary" />
                    </span>
                    <span
                      className={`absolute bottom-0 left-0 hidden w-[25rem] p-5 transition-opacity lg:block ${
                        si ? "opacity-100 delay-200 duration-300" : "opacity-0 duration-100"
                      }`}
                    >
                      <span className="block text-[1.4rem] font-extrabold leading-tight text-white">{s.nombre}</span>
                      <span className="mt-1 block text-base leading-snug text-white/90">{s.texto}</span>
                      <span className="mt-2 inline-flex items-center gap-1.5 font-bold text-secondary">
                        Ver el servicio <Flecha />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
