import type { DecisionIntegral, EstadoIntegral, TecnicaIntegral } from "@/types/servicio";
import { AZUL } from "../balanceo/solidos";
import { ROJO, TrazoSello, VERDE } from "../sensores/sellos";

/**
 * Los signos de Diagnóstico Integral. Cada estado y cada decisión llevan
 * siempre forma, color y palabra: rombo es que hay algo que hacer, círculo con
 * punto es que se vigila y círculo con palomita es que está bien.
 */

const CELESTE = "#2b7da8";

type Clase = "alarma" | "precaucion" | "vigila" | "bien";
const CLASE: Record<EstadoIntegral | DecisionIntegral, Clase> = {
  alarma: "alarma",
  atender: "alarma",
  precaucion: "precaucion",
  programar: "precaucion",
  observacion: "vigila",
  vigilar: "vigila",
  bien: "bien",
  bueno: "bien",
};

/** El signo centrado en el origen; mide 46 de ancho. */
export function TrazoSigno({ de }: { de: EstadoIntegral | DecisionIntegral }) {
  const clase = CLASE[de];
  if (clase !== "vigila") return <TrazoSello clase={clase} />;
  return (
    <>
      <circle r="17.4" fill="#fff" stroke={AZUL} strokeWidth="4" />
      <circle r="7" fill={CELESTE} />
    </>
  );
}

export function Signo({ de, className = "h-7 w-7" }: { de: EstadoIntegral | DecisionIntegral; className?: string }) {
  return (
    <svg viewBox="-23 -23 46 46" className={`shrink-0 ${className}`} aria-hidden="true">
      <TrazoSigno de={de} />
    </svg>
  );
}

/** Tinta de cada estado sobre papel blanco, y la de su marca en el dibujo. */
export const TINTA: Record<EstadoIntegral, string> = { alarma: ROJO, precaucion: "#a85c00", observacion: "#1f6a92", bien: VERDE, bueno: VERDE };
export const MARCA: Record<EstadoIntegral, string> = { ...TINTA, precaucion: "#fc9f01", observacion: CELESTE };

/** Placa de cada decisión: fondo y letra. */
export const PLACA: Record<DecisionIntegral, string> = {
  atender: "bg-[#c81e1e] text-white",
  programar: "bg-secondary text-primary",
  vigilar: "bg-white text-primary",
  bien: "bg-[#15803d] text-white",
};

const TRAZO: Record<TecnicaIntegral, React.ReactNode> = {
  aceite: <path d="M16 3.5C20.6 10.4 25 15 25 20.2A9 9 0 0 1 7 20.2C7 15 11.4 10.4 16 3.5ZM11.4 20.4A4.8 4.8 0 0 0 15.4 25" />,
  ultrasonido: (
    <>
      <circle cx="6.4" cy="16" r="2.6" fill="currentColor" stroke="none" />
      <path d="M12.4 10.6A8 8 0 0 1 12.4 21.4M17.4 6.4A14.4 14.4 0 0 1 17.4 25.6M22.4 2.6A20.6 20.6 0 0 1 22.4 29.4" />
    </>
  ),
  vibraciones: <path d="M2.5 16H7L10 8.4L14.4 25.4L18.8 4.6L22.6 21L24.8 16H29.5" />,
  termografia: (
    <>
      <path d="M12 18.4V7A4 4 0 0 1 20 7V18.4A6.4 6.4 0 1 1 12 18.4Z" />
      <circle cx="16" cy="23.4" r="2.7" fill="currentColor" stroke="none" />
      <path d="M16 21V11.4M24.4 7H28.4M24.4 12.4H28.4" />
    </>
  ),
};

export function IconoTecnica({ de, className = "h-7 w-7" }: { de: TecnicaIntegral; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRAZO[de]}
    </svg>
  );
}
