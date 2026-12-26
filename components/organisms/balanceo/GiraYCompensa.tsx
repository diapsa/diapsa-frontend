import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA } from "./solidos";
import css from "./balanceo.module.css";

/**
 * GiraYCompensa
 * El balanceo dinámico con la rueda del ventilador vista de frente: gira y su
 * centro se corre hacia el lado pesado, se para y se le pone un peso del lado
 * contrario, gira otra vez y ya no jala. El movimiento es de CSS
 * (balanceo.module.css); si no hay animación se ve el resultado.
 */

const R = 134;
const ASPAS = 30;
const ROJO = "#c2410c";
const polar = (r: number, g: number) => `${(r * Math.cos((g * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((g * Math.PI) / 180)).toFixed(1)}`;

const aspas = Array.from({ length: ASPAS }, (_, k) => (k * 360) / ASPAS)
  .map((g) => `M${polar(103, g)}L${polar(86, g + 11)}`)
  .join("");
const tornillos = Array.from({ length: 6 }, (_, k) => polar(26, k * 60 + 30).split(" "));
/* tramo del aro que pesa de más, arriba */
const pesado = `M${polar(R, -114)}A${R} ${R} 0 0 1 ${polar(R, -66)}L${polar(105, -66)}A105 105 0 0 0 ${polar(105, -114)}z`;

const PASOS = ["Gira y se mide hacia dónde jala", "Se pone peso del lado contrario", "Gira otra vez y ya no jala"];

export default function GiraYCompensa({ alt }: { alt: string }) {
  const linea = { stroke: AZUL, strokeWidth: 1.4, strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 480 400" className="h-full w-full" role="img" aria-label={alt}>
      {/* base y apoyo, detrás de la rueda */}
      <path d="M22 346h300v16H22z" fill={tono(HIERRO, 0.5)} {...linea} />
      <path d="M132 180h80l22 166H110z" fill={tono(ACERO, 0.5)} {...linea} />

      <g transform="translate(172 188)">
        <g className={css.rueda}>
          <g className={css.jala}>
            <circle r={R} fill={tono(ACERO, 0.9)} {...linea} />
            <path d={pesado} fill={ROJO} {...linea} className={css.flechaJala} />
            <circle r="105" fill={tono(MARINO, 0.12)} {...linea} />
            <path d={aspas} stroke={tono(ACERO, 0.84)} strokeWidth="4" strokeLinecap="round" />
            <circle r="40" fill={tono(HIERRO, 0.8)} {...linea} />
            {tornillos.map(([x, y]) => (
              <circle key={x + y} cx={x} cy={y} r="4" fill={AZUL} />
            ))}
            <circle r="15" fill={tono(MARINO, 0.5)} {...linea} />
            <path d="M-4 -19h8v9h-8z" fill={AZUL} />
            <g className={css.flechaJala}>
              <path d="M0 -44V-138" stroke="#fff" strokeWidth="12" />
              <path d="M0 -44V-138" stroke={ROJO} strokeWidth="6" />
              <path d="M0 -160l14 26h-28z" fill={ROJO} stroke="#fff" strokeWidth="2" />
            </g>
            <g className={css.peso}>
              <rect x="-15" y="105" width="30" height="26" rx="4" fill={NARANJA} {...linea} />
            </g>
          </g>
        </g>
      </g>

      <g fill={AZUL} fontWeight="600" fontSize="21.5">
        <text x="352" y="104">Vibración</text>
        <g fontWeight="800" fontSize="70" letterSpacing="-3">
          <text x="348" y="168" fill={ROJO} className={css.antes}>6.2</text>
          <text x="348" y="168" fill="#1a7f4b" className={css.despues}>0.9</text>
        </g>
        <text x="352" y="198">mm/s</text>
        {PASOS.map((texto, i) => (
          <text key={texto} x="22" y="388" className={css[`paso${i + 1}`]}>
            {texto}
          </text>
        ))}
      </g>
    </svg>
  );
}
