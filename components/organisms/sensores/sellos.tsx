/**
 * Los sellos de Sensores de Vibración. La forma dice lo mismo que el color:
 * rombo es alarma, en ámbar si es precaución; círculo, aviso descartado o
 * punto correcto.
 */
export const ROJO = "#c81e1e";
export const VERDE = "#15803d";
export const GRIS = "#5b7284";

export type ClaseSello = "alarma" | "precaucion" | "descartado" | "bien" | "mal";

/** Cada sello mide 46 de ancho y va centrado en el origen. */
export function TrazoSello({ clase }: { clase: ClaseSello }) {
  const redondo = clase === "descartado" || clase === "bien";
  const ambar = clase === "precaucion";
  const tinta = ambar ? "#002e46" : "#fff";
  const signo = clase === "alarma" || ambar;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {redondo ? <circle r="17" fill={clase === "bien" ? VERDE : GRIS} stroke="#fff" strokeWidth="3" /> : <path d="M0 -21L21 0L0 21L-21 0z" fill={ambar ? "#fc9f01" : ROJO} stroke={tinta} strokeWidth="3" />}
      <path d={signo ? "M0 -9V2M0 8.6V8.7" : clase === "mal" ? "M-6 -6L6 6M6 -6L-6 6" : "M-7.4 .6L-2.2 5.8L7.8 -5.2"} fill="none" stroke={tinta} strokeWidth={signo ? 4.8 : 4.2} />
    </g>
  );
}

/** El sello suelto, para ponerlo junto a un texto. */
export default function Sello({ clase, className = "h-7 w-7" }: { clase: ClaseSello; className?: string }) {
  return (
    <svg viewBox="-23 -23 46 46" className={`shrink-0 ${className}`} aria-hidden="true">
      <TrazoSello clase={clase} />
    </svg>
  );
}
