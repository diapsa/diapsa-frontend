"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ServiceVibraciones } from "@/types/servicio";
import { useDecision } from "./decision";
import EnMovimiento from "./EnMovimiento";

/** Lo que tarda cada paso y cuál es el último: la máquina ya alineada. */
const PASO = 2100;
const FIN = 4;

/**
 * Pruebas
 * Las tres pruebas del caso se encienden una por una sobre el dibujo, una sola
 * vez al llegar; después se tocan. Lo que falta por saber solo enseña su nombre,
 * y el veredicto llega al final, en el lugar que ya tenía guardado. Sin
 * JavaScript, o con movimiento reducido, todo está a la vista desde el inicio.
 */
export default function Pruebas({ caso, children }: { caso: ServiceVibraciones["caso"]; children: ReactNode }) {
  const { elige } = useDecision();
  const caja = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState<number>();
  const [solo, setSolo] = useState(false);
  /** Hasta dónde se sabe: volver a una prueba no esconde lo que ya se leyó. */
  const [sabe, setSabe] = useState(FIN);

  const va = (n: number, desdeCero = false) => {
    setPaso(n);
    setSabe((s) => (desdeCero ? n : Math.max(s, n)));
  };
  const corre = () => {
    va(1, true);
    setSolo(true);
  };
  const elegir = (n: number) => {
    va(n);
    setSolo(false);
  };

  useEffect(() => {
    if (!solo || !paso || paso >= FIN) return;
    const reloj = setTimeout(() => {
      setPaso(paso + 1);
      setSabe((s) => Math.max(s, paso + 1));
    }, PASO);
    return () => clearTimeout(reloj);
  }, [solo, paso]);

  useEffect(() => {
    if (!caja.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mira = new IntersectionObserver(
      ([v]) => {
        setPaso(1);
        setSabe(1);
        if (!v.isIntersecting) return;
        mira.disconnect();
        setSolo(true);
      },
      /* arranca cuando el dibujo cruza el centro de la pantalla, sea del tamaño que sea */
      { rootMargin: "-35% 0px -35% 0px" },
    );
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, []);

  const visto = paso ?? FIN;
  const guarda = "transition-opacity duration-500";
  return (
    <div ref={caja} className="mt-3 grid items-center gap-x-8 gap-y-5 md:grid-cols-2 lg:gap-x-12">
      <div data-paso={paso} className="md:order-2">
        <EnMovimiento className="-mx-2 md:mx-0" sobre="marino">{children}</EnMovimiento>
        <div data-despeja className="mt-1 flex items-center justify-between gap-4">
          <p className="text-sm leading-snug text-white/80">{caso.rotulo}</p>
          <button
            type="button"
            onClick={corre}
            className="vb-js inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xs border-2 border-white px-4 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:hidden"
          >
            {caso.otraVez}
          </button>
        </div>
      </div>
      <div>
        <p className="text-xl font-bold leading-snug lg:text-[1.375rem] lg:leading-snug">
          <span className="mr-2.5 inline-block bg-secondary px-2 text-base font-extrabold text-primary">{caso.etiqueta}</span>
          {caso.segun[elige ?? "nada"]}
        </p>
        <ol data-despeja className="mt-3 space-y-2">
          {caso.pruebas.map((p, i) => {
            const n = i + 1;
            const ya = visto >= n;
            return (
              <li key={p.nombre}>
                <button
                  type="button"
                  aria-current={visto === n ? "step" : undefined}
                  onClick={() => elegir(n)}
                  className={`flex min-h-15 w-full cursor-pointer items-center gap-4 border-l-4 px-4 py-2 text-left text-lg leading-snug transition-colors duration-300 hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${ya ? "border-secondary" : "border-white/30"} ${visto === n ? "bg-white/15" : "bg-white/[.05]"}`}
                >
                  <span className={`w-5 text-[2rem] font-extrabold leading-none transition-colors duration-300 ${ya ? "text-secondary" : "text-white/60"}`} aria-hidden="true">
                    {n}
                  </span>
                  <span>
                    <strong className="font-extrabold">{p.nombre}:</strong> <span className={`${guarda} ${sabe >= n ? "" : "invisible opacity-0"}`}>{p.dice}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div data-despeja className={`${guarda} ${sabe >= FIN ? "" : "invisible opacity-0"}`}>
          <p className="mt-4 text-[2.125rem] font-extrabold leading-[1.02] tracking-[-.03em] md:max-lg:text-[1.75rem] lg:text-[3rem]">
            {caso.veredicto[0]} <span className="block text-secondary">{caso.veredicto[1]}</span>
          </p>
          <p className="mt-3 text-base leading-snug">{caso.apoyo}</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-6">
            {caso.enlaces.map((e) => (
              <li key={e.href}>
                <Link href={e.href} prefetch={false} className="inline-block py-1.5 text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
