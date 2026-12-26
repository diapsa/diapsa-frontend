import { COLOR } from "./datos";

/**
 * El aro rojo que señala el rodamiento dañado. Va igual en la foto del aviso
 * y en la del informe, con el rojo del pico del espectro y de la ruta 5.
 * Las medidas son porcentajes de la foto: centro y diámetro.
 */
export default function Aro({ x, y, d, className = "" }: { x: number; y: number; d: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-4 ring-2 ring-white [box-shadow:inset_0_0_0_2px_#fff,0_0_0_2px_#fff,0_4px_18px_rgba(0,14,24,.55)] ${className}`}
      style={{ left: `${x}%`, top: `${y}%`, width: `${d}%`, borderColor: COLOR.alarma }}
    />
  );
}
