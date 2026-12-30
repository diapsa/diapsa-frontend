import type { ReactNode } from "react";
import { AZUL } from "./piezas";

/** Los mismos objetos del juego, en chico: para las pestañas y para la lista. */
export type ClaveIcono = "rodamiento" | "tablero" | "motor" | "conexion" | "manguera" | "filtro";

const l = { stroke: AZUL, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const TUBO = "#c3d5e0";
const PINTA = "#7ba6c0";
const BOLAS = Array.from({ length: 8 }, (_, i) => [24 + 13.4 * Math.cos((i * Math.PI) / 4 + 0.39), 24 + 13.4 * Math.sin((i * Math.PI) / 4 + 0.39)].map((n) => Math.round(n * 10) / 10));

const DIBUJO: Record<ClaveIcono, ReactNode> = {
  conexion: (
    <>
      <path d="M17 3H27V13H17Z" fill={TUBO} {...l} />
      <path d="M13 13H31V28H13Z" fill="#e2ac4c" {...l} />
      <path d="M17.5 16V25M22 16V25M26.5 16V25" {...l} strokeWidth="1.6" />
      <path d="M16 28H28V34H16Z" fill={TUBO} {...l} />
      <path d="M22 34C22 41 20 43 14 45" fill="none" stroke={AZUL} strokeWidth="8" />
      <path d="M22 35C22 41 20 43 14 45" fill="none" stroke="#4d6a7a" strokeWidth="4" />
      <path d="M36 15.5A7 7 0 0 1 36 25.5M40.4 11.5A13 13 0 0 1 40.4 29.5" fill="none" {...l} strokeWidth="2.8" />
    </>
  ),
  rodamiento: (
    <>
      <circle cx="24" cy="24" r="21" fill={TUBO} {...l} />
      <circle cx="24" cy="24" r="17.4" fill="#17384c" />
      {BOLAS.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="4" fill="#fff" stroke={AZUL} strokeWidth="1.4" />
      ))}
      <circle cx="24" cy="24" r="9.4" fill={TUBO} {...l} />
      <circle cx="24" cy="24" r="5" fill="#fff" {...l} />
    </>
  ),
  tablero: (
    <>
      <path d="M4 5H44V43H4Z" fill="#e6eef3" {...l} />
      <path d="M17.3 5V43M30.7 5V43" {...l} />
      <path d="M4 39H44V43H4Z" fill={AZUL} />
      <path d="M8 11H13.6M8 14.6H13.6M21.2 11H26.8M21.2 14.6H26.8M34.4 11H40M34.4 14.6H40" {...l} strokeWidth="2.2" />
      <path d="M24.8 20L20.6 27.4H23.6L22.8 34L27.6 26H24.4Z" fill="#fc9f01" stroke={AZUL} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M13.6 23V29M34.4 23V29" {...l} strokeWidth="2.4" />
    </>
  ),
  motor: (
    <>
      <path d="M12 37H34V42H12Z" fill="#33505f" {...l} />
      <path d="M9 14H37V37H9Z" fill={PINTA} {...l} />
      <path d="M14 19H32M14 23.4H32M14 27.8H32M14 32.2H32" {...l} strokeWidth="1.7" />
      <path d="M4 17Q4 14.5 6.5 14.5H9V36.5H6.5Q4 36.5 4 34Z" fill="#a3c3d6" {...l} />
      <path d="M37 22.5H45V28.5H37Z" fill="#fff" {...l} />
      <path d="M17 7H29V14H17Z" fill="#a3c3d6" {...l} />
    </>
  ),
  manguera: (
    <>
      <path d="M17 3H31V11H17Z" fill={TUBO} {...l} />
      <path d="M24 11V28Q24 39 10 40" fill="none" stroke={AZUL} strokeWidth="13" />
      <path d="M24 12V28Q24 39 11 40" fill="none" stroke="#4d6a7a" strokeWidth="8.6" />
      <path d="M22.6 12V28Q22.6 36 12 37.6" fill="none" stroke="#8fabba" strokeWidth="2" />
      <path d="M15.4 17H32.6V24H15.4Z" fill="#fff" {...l} />
      <path d="M32.6 15.4H39.4V25.6H32.6Z" fill={TUBO} {...l} />
    </>
  ),
  filtro: (
    <>
      <path d="M3 9H45V16H3Z" fill={TUBO} {...l} />
      <path d="M11 5H37V20H11Z" fill={PINTA} {...l} />
      <path d="M13 22.6H35V35Q35 42 24 42Q13 42 13 35Z" fill="#e3f1f8" {...l} />
      <path d="M14.2 34H33.8Q33.8 40.8 24 40.8Q14.2 40.8 14.2 34Z" fill="#9fcbe2" />
      <path d="M20 23V33M24 23V33M28 23V33" stroke="#a9bcc9" strokeWidth="2" />
      <path d="M10 19.6H38V23.6H10Z" fill="#33505f" stroke={AZUL} strokeWidth="1.4" />
    </>
  ),
};

export default function Icono({ id, className = "h-11 w-11" }: { id: ClaveIcono; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
      {DIBUJO[id]}
    </svg>
  );
}

/** El número de cada cosa por atender, en su etiqueta colgante. Sin fondo, todavía no hay nada. */
export function Colgante({ n, puesto = true, className = "" }: { n: number; puesto?: boolean; className?: string }) {
  return (
    <span className={`relative inline-flex h-10 w-8 shrink-0 items-end justify-center pb-1 text-lg font-extrabold leading-none text-primary ${className}`}>
      <svg viewBox="0 0 32 40" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M9.5 2H22.5L30 11V38H2V11Z" fill={puesto ? "#fc9f01" : "#fff"} stroke={AZUL} strokeWidth="2.2" strokeLinejoin="round" strokeDasharray={puesto ? undefined : "3 3.4"} />
        <circle cx="16" cy="9" r="3" fill="#fff" stroke={AZUL} strokeWidth="1.8" />
      </svg>
      <span className={`relative ${puesto ? "" : "opacity-70"}`}>{n}</span>
    </span>
  );
}
