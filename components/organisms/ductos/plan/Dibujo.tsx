"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import lugares from "../escena/lugares.json";
import { CARPETA } from "../medidas";
import { ordena, type Parte, type Plan } from "../memoria";
import { PARTES } from "./datos";
import css from "./plan.module.css";

const MEDIDAS = lugares.plan as unknown as Record<Parte, [number, number]>;
/** Cada zona llega hasta la mitad del hueco con la de junto: así no queda dónde tocar sin respuesta. */
const FILA = PARTES.map((p) => p.id).filter((id) => id !== "largo");
const ZONAS = {
  largo: MEDIDAS.largo,
  ...Object.fromEntries(
    FILA.map((id, i) => {
      const [a, b] = MEDIDAS[id];
      return [id, [i ? (MEDIDAS[FILA[i - 1]][1] + a) / 2 : 0, i < FILA.length - 1 ? (b + MEDIDAS[FILA[i + 1]][0]) / 2 : 100]];
    }),
  ),
} as Record<Parte, [number, number]>;
/** Dónde va el tubo enterrado, en por ciento del alto. */
const TUBO = { arriba: 76.6, alto: 11.4 };
/** La fibra va tendida junto al tubo, de la estación a las válvulas. */
const FIBRA = "M31 74.6H80";
/** El centro de cada letrero, en por ciento del ancho: sobre lo que nombra y sin taparlo. */
const LETREROS: Record<Parte, number> = { estacion: 19.6, cruce: 38.5, via: 69, valvulas: 87, largo: 36 };

/** El número dice en qué lugar del plan va; el signo más, que se puede poner. */
export function Signo({ va }: { va: number }) {
  return (
    <span className={css.signo} data-va={va || undefined}>
      {va || (
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 3.5v13M3.5 10h13" />
        </svg>
      )}
    </span>
  );
}

/**
 * El ducto completo. Lo que está en el plan se queda a color y lo demás se
 * lava. Es para el dedo y el ratón: con teclado y lector mandan los botones.
 * En celular es una tira que corre sola hasta lo último que se puso.
 */
export default function Dibujo({ plan, alTocar }: { plan: Plan; alTocar: (id: Parte) => void }) {
  const tira = useRef<HTMLDivElement>(null);
  const mascara = useId();
  const van = ordena(plan);
  const ultima = plan.partes.at(-1);
  const total = plan.partes.length;
  const antes = useRef(0);

  useEffect(() => {
    const crece = total > antes.current;
    antes.current = total;
    const caja = tira.current;
    if (!crece || !ultima || !caja || caja.scrollWidth <= caja.clientWidth) return;
    caja.scrollTo({ left: (caja.scrollWidth * LETREROS[ultima]) / 100 - caja.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [ultima, total]);

  return (
    <div ref={tira} aria-hidden="true" tabIndex={-1} className={css.tira}>
      <div className={css.largo}>
        <Image src={`${CARPETA}/plan-trazo.webp`} alt="" fill sizes="(min-width: 80rem) 77rem, (min-width: 48rem) 100vw, 45rem" className="object-cover" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={css.velo} data-si={total > 0 || undefined}>
          <mask id={mascara}>
            <rect width="100" height="100" fill="#fff" />
            {PARTES.map(({ id }) => {
              const [a, b] = ZONAS[id];
              const largo = id === "largo";
              return <rect key={id} x={a} width={b - a + 0.1} y={largo ? TUBO.arriba : 0} height={largo ? TUBO.alto : 100} data-va={van.includes(id) || undefined} />;
            })}
          </mask>
          <rect width="100" height="100" fill="#edf3f6" mask={`url(#${mascara})`} />
        </svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={css.fibra} data-va={van.includes("largo") || undefined}>
          <path d={FIBRA} />
          <path d={FIBRA} />
        </svg>
        {PARTES.map(({ id, nombre }) => {
          const [a, b] = ZONAS[id];
          const va = van.indexOf(id) + 1;
          return (
            <div key={id} onClick={() => alTocar(id)} data-va={va || undefined} data-parte={id} className={css.zona} style={{ left: `${a}%`, width: `${b - a}%` }}>
              <span className={css.letrero} style={{ left: `${((LETREROS[id] - a) / (b - a)) * 100}%` }}>
                <Signo va={va} />
                {nombre}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
