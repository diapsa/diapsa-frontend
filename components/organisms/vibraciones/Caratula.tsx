import type { CSSProperties } from "react";
import { EMPUJONES, type ClaveFalla } from "./espectros";
import { NARANJA, r1 } from "./piezas";
import css from "./vibraciones.module.css";

/**
 * La carátula: un círculo es una vuelta de la flecha. La aguja gira con la
 * máquina y deja una marca en cada empujón. Si la falla sigue el giro, las
 * marcas caen siempre en el mismo lugar; si no, se corren en cada vuelta. El
 * número del centro es el lugar del pico en el espectro.
 */
export default function Caratula({ falla, className = "h-auto w-full", sana = falla === "sana" }: { falla: ClaveFalla | "sana"; className?: string; /** En azul: ese ritmo es normal. */ sana?: boolean }) {
  const { dice, golpes, ciclo } = EMPUJONES[falla];
  const muchos = golpes.length / ciclo > 8;
  const clase = ciclo === 14 ? css.marcaBanda : ciclo === 5 ? css.marcaLarga : css.marca;
  const largo = dice.length;
  const tinta = sana ? "#5b9cc4" : NARANJA;
  return (
    <svg viewBox="0 0 200 200" className={`${css.reloj} ${className}`} aria-hidden="true">
      <g transform="translate(100 100)">
        <circle r="96" fill="#fff" stroke="#002e46" strokeWidth="3" />
        <circle r="77" fill="none" stroke="#d3e0e9" strokeWidth="21" />
        <circle r="47" fill="#e8f1f8" />
        {golpes.map((t) => {
          const vuelta = Math.floor(t);
          return (
            <g key={t} transform={`rotate(${r1((t % 1) * 360)})`} className={vuelta > 1 ? css.otraVuelta : vuelta ? css.segundaVuelta : undefined}>
              {/* la primera vuelta va llena; así también se entiende sin movimiento */}
              <path className={clase} style={{ "--ciclo": ciclo, "--cuando": Math.round(t * 1e4) / 1e4 } as CSSProperties} d={muchos ? "M0 -70V-84" : "M0 -72V-83"} stroke={tinta} strokeWidth={muchos ? 7 : 13} strokeLinecap="round" />
            </g>
          );
        })}
        <g className={css.gira} style={{ "--dura": 1 } as CSSProperties}>
          <path d="M-9 -46H9L0 -65z" fill="#002e46" stroke="#fff" strokeLinejoin="round" />
        </g>
        {dice === "sin ritmo" ? (
          <g fontSize="26" fontWeight="800" fill="#002e46" textAnchor="middle">
            <text y="-1">sin</text>
            <text y="24">ritmo</text>
          </g>
        ) : (
          <text y={largo > 3 ? 8 : 19} fontSize={largo > 5 ? 22 : largo > 3 ? 32 : 54} fontWeight="800" fill="#002e46" textAnchor="middle" letterSpacing="-1">{dice}</text>
        )}
      </g>
    </svg>
  );
}
