import type { CSSProperties } from "react";
import { AZUL } from "../balanceo/solidos";
import css from "./aceite.module.css";
import { NARANJA, r1 } from "./piezas";

/** El barril de vidrio: de dónde a dónde. */
const [X0, X1, Y0, Y1] = [128, 232, 92, 318];
const EMBOLO = 126;

/** Un gas disuelto: dos o tres aros pegados, para que no parezca burbuja de aire. */
function Gas({ x, y, tres, giro }: { x: number; y: number; tres: boolean; giro: number }) {
  const aros = tres ? [[-6, 3], [6, 3], [0, -7]] : [[-4.8, 0], [4.8, 0]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`} fill="#fff" stroke={AZUL} strokeWidth="2.2">
      {aros.map(([a, b]) => (
        <circle key={a} cx={a} cy={b} r="5.4" />
      ))}
    </g>
  );
}

/** Dónde queda cada gas, sin tapar las rayas de la jeringa. */
const GASES = [[160, 150], [188, 164], [156, 182], [190, 198], [162, 214], [188, 232], [156, 250], [190, 268], [164, 288], [192, 304]];

/** Con la que se saca la muestra de un transformador: vidrio, émbolo y llave de paso. */
export default function Jeringa({ id, m }: { id: string; m: (clase: string) => string | undefined }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-aceite`} x1="0" x2="1">
          <stop offset="0" stopColor="#d9b840" />
          <stop offset=".25" stopColor="#f8e79b" />
          <stop offset=".65" stopColor="#f5e08a" />
          <stop offset="1" stopColor="#cfa92f" />
        </linearGradient>
        <linearGradient id={`${id}-vidrio`} x1="0" x2="1">
          <stop offset="0" stopColor="#c4d8e4" />
          <stop offset=".3" stopColor="#fff" />
          <stop offset="1" stopColor="#bcd2df" />
        </linearGradient>
      </defs>
      <rect x="22" y="196" width="316" height="184" rx="6" fill="#fff" />
      <path d={[228, 268, 308].map((y) => `M44 ${y}H316`).join("")} stroke="#b9cbd8" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="180" cy="394" rx="74" ry="9" fill={AZUL} opacity=".14" />

      {/* el émbolo */}
      <rect x="156" y="30" width="48" height="66" fill={`url(#${id}-vidrio)`} stroke={AZUL} strokeWidth="3" />
      <rect x="136" y="16" width="88" height="17" rx="7" fill={`url(#${id}-vidrio)`} stroke={AZUL} strokeWidth="3" />

      {/* el barril con su aceite */}
      <path d={`M${X0} ${Y0}V${Y1}Q${X0} 334 ${X0 + 18} 336H${X1 - 18}Q${X1} 334 ${X1} ${Y1}V${Y0}Z`} fill="#f6fbfe" />
      <path d={`M${X0 + 5} ${EMBOLO}V${Y1}Q${X0 + 5} 330 ${X0 + 20} 331H${X1 - 20}Q${X1 - 5} 330 ${X1 - 5} ${Y1}V${EMBOLO}Z`} fill={`url(#${id}-aceite)`} />
      <path d={[228, 268, 308].map((y) => `M${X0 + 5} ${y}H${X1 - 5}`).join("")} stroke="#8a6d12" strokeWidth="9" opacity=".3" />
      <rect x={X0 + 4} y="96" width={X1 - X0 - 8} height={EMBOLO - 94} fill={`url(#${id}-vidrio)`} stroke={AZUL} strokeWidth="2.6" />
      {GASES.map(([x, y], i) => (
        <g key={i} className={m(css.flota)} style={{ "--dy": `${30 + (i % 3) * 16}px`, "--t": `${r1(1.6 + (i % 4) * 0.35)}s`, "--d": `${r1((i % 5) * 0.2)}s` } as CSSProperties}>
          <Gas x={x} y={y} tres={i % 3 === 0} giro={(i * 47) % 180} />
        </g>
      ))}
      <path d={Array.from({ length: 9 }, (_, i) => `M${X1 - 5} ${146 + i * 20}h${i % 2 ? -12 : -20}`).join("")} stroke={AZUL} strokeWidth="2.4" />
      <path d={`M${X0} ${Y0}V${Y1}Q${X0} 334 ${X0 + 18} 336H${X1 - 18}Q${X1} 334 ${X1} ${Y1}V${Y0}Z`} fill="none" stroke={AZUL} strokeWidth="3.4" strokeLinejoin="round" />
      <path d={`M${X0 + 14} 142V304`} stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7" />
      <rect x="104" y="80" width="152" height="15" rx="7" fill={`url(#${id}-vidrio)`} stroke={AZUL} strokeWidth="3" />

      {/* la llave de paso */}
      <path d="M164 336H196L190 352H170Z" fill="#d7e6ef" stroke={AZUL} strokeWidth="3" strokeLinejoin="round" />
      <rect x="171" y="352" width="18" height="38" fill="#d7e6ef" stroke={AZUL} strokeWidth="3" />
      <rect x="150" y="358" width="60" height="16" rx="8" fill={NARANJA} stroke={AZUL} strokeWidth="3" />
      <circle cx="180" cy="366" r="4" fill={AZUL} />
    </>
  );
}
