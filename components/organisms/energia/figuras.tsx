import type { Estado } from "./calculos";

/**
 * Los cuatro estados de la página. La forma dice lo mismo que el color: círculo
 * con palomita, rombo con equis, círculo punteado con interrogación para
 * "todavía no se sabe" y guion para "a ti no te lo pide".
 */
export const VERDE = "#15803d";
export const ROJO = "#c81e1e";

/** Mide 46 de ancho y va centrada en el origen. `sobre` es el fondo donde se pone. */
export function TrazoFigura({ estado, sobre = "claro" }: { estado: Estado; sobre?: "claro" | "marino" }) {
  const tinta = sobre === "claro" ? "#002e46" : "#fff";
  if (estado === "duda")
    return (
      <g fill="none" stroke={tinta} strokeLinecap="round" strokeLinejoin="round">
        <circle r="19" fill={sobre === "claro" ? "#fff" : "#002338"} strokeWidth="3" strokeDasharray="5.6 6.34" />
        <path d="M-6 -5.4C-6 -13.6 6.6 -13.2 6.6 -5.4C6.6 -.6 0 -.8 0 4.4M0 10.6V10.7" strokeWidth="4.2" />
      </g>
    );
  if (estado === "aparte")
    return (
      <g stroke={tinta} strokeLinecap="round">
        <circle r="18" fill="none" strokeWidth="3" />
        <path d="M-7.5 0H7.5" strokeWidth="4.2" />
      </g>
    );
  return (
    <g strokeLinecap="round" strokeLinejoin="round" stroke="#fff">
      {estado === "bien" ? <circle r="19" fill={VERDE} strokeWidth="3" /> : <path d="M0 -21L21 0L0 21L-21 0z" fill={ROJO} strokeWidth="3" />}
      <path d={estado === "bien" ? "M-8 .7L-2.4 6.4L8.6 -5.8" : "M-6 -6L6 6M6 -6L-6 6"} fill="none" strokeWidth="4.2" />
    </g>
  );
}

/** La figura suelta, junto a un texto. */
export default function Figura({ estado, sobre, className = "h-8 w-8" }: { estado: Estado; sobre?: "claro" | "marino"; className?: string }) {
  return (
    <svg viewBox="-23 -23 46 46" className={`shrink-0 ${className}`} aria-hidden="true">
      <TrazoFigura estado={estado} sobre={sobre} />
    </svg>
  );
}
