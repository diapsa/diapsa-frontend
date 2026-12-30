import type { ReactNode } from "react";
import { AZUL } from "../balanceo/solidos";

/** Lo que comparten los dibujos de Arco Eléctrico. */

export { AZUL, NARANJA } from "../balanceo/solidos";
export { GRIS, ROJO } from "../sensores/sellos";
export const r1 = (n: number) => Math.round(n * 10) / 10;

/** Cobre, acero y sombra del interior de un tablero. */
export const COBRE = "#c9793a";
export const HUECO = "#17384c";

const PEGADO = /(NOM-029-STPS-2011|IEEE 1584|NFPA 70E|[\d.]+ (?:cal\/cm²|cm|metros))/;

/** Las cifras con su unidad y los nombres de norma no se parten en dos renglones. */
export const Junto = ({ children }: { children: string }) =>
  children.split(PEGADO).map((t, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{t}</span> : t));

/** La franja naranja de la etiqueta, con su triángulo. */
export function Franja({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center bg-secondary font-extrabold uppercase leading-tight tracking-tight ${className}`}>
      <svg viewBox="0 0 44 40" className="h-[1.15em] w-auto shrink-0" aria-hidden="true">
        <path d="M22 3L42 37H2Z" fill={AZUL} stroke={AZUL} strokeWidth="4" strokeLinejoin="round" />
        <path d="M22 14V25M22 31.4V31.5" stroke="var(--secondary)" strokeWidth="4.6" strokeLinecap="round" />
      </svg>
      {children}
    </p>
  );
}

/** Candado de bloqueo. El origen queda donde cuelga del arco. */
export function Candado({ en: [x, y], k = 1, className }: { en: [number, number]; k?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <g className={className}>
        <path d="M-9 20V9A9 9 0 0 1 9 9V20" fill="none" stroke={AZUL} strokeWidth="8" />
        <path d="M-9 20V9A9 9 0 0 1 9 9V20" fill="none" stroke="#c3d2dc" strokeWidth="4" />
        <rect x="-16" y="17" width="32" height="27" rx="4" fill="#c81e1e" stroke={AZUL} strokeWidth="2.4" />
        <path d="M-11 22V38" stroke="#ff8f86" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 26A3.4 3.4 0 0 1 1.8 32.4L3 38H-3L-1.8 32.4A3.4 3.4 0 0 1 0 26Z" fill="#3a0505" />
      </g>
    </g>
  );
}
