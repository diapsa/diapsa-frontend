import { useId, type CSSProperties } from "react";
import { AZUL, NARANJA, r1 } from "./calculos";
import { ROJO, VERDE } from "./figuras";
import css from "./energia.module.css";

/**
 * Las dos agujas y la regla. Son carátulas como las del tablero: una dice lo que
 * ve el recibo y la otra lo que ve el Código de Red. Se mueven por separado, y
 * esa es la gracia.
 */

/** Escala de cada carátula y desde dónde está bien. */
const ESCALAS = {
  recibo: { de: 0.9, a: 1, vara: 0.97, pinta: (v: number) => v.toFixed(2), lee: (v: number) => v.toFixed(3) },
  codigo: { de: 60, a: 100, vara: 95, pinta: (v: number) => `${v} %`, lee: (v: number) => `${v === 100 ? 100 : v.toFixed(1)} %` },
} as const;
const ABRE = 58;

interface CaratulaProps {
  cual: keyof typeof ESCALAS;
  valor: number;
  titulo?: string;
}

/** Medidor de aguja, con su marco de volumen. La zona que falla va rayada, no solo de color. */
export default function Caratula({ cual, valor, titulo }: CaratulaProps) {
  const { de, a, vara, pinta, lee } = ESCALAS[cual];
  const angulo = (v: number) => -ABRE + (Math.max(0, Math.min(1, (v - de) / (a - de))) * 2 * ABRE);
  const [cx, cy, R] = [130, 166, 110];
  const en = (g: number, r: number) => [r1(cx + r * Math.sin((g * Math.PI) / 180)), r1(cy - r * Math.cos((g * Math.PI) / 180))];
  const banda = (g0: number, g1: number, r0: number, r1_: number) => `M${en(g0, r0).join(" ")}A${r0} ${r0} 0 0 1 ${en(g1, r0).join(" ")}L${en(g1, r1_).join(" ")}A${r1_} ${r1_} 0 0 0 ${en(g0, r1_).join(" ")}z`;
  const corte = angulo(vara);
  const bien = valor >= vara - 1e-9;
  const id = `en${useId().replace(/\W/g, "")}`;
  const marcas = cual === "recibo" ? [0.9, 0.92, 0.94, 0.96, 0.98, 1] : [60, 70, 80, 90, 100];
  return (
    <svg viewBox="0 0 260 232" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <pattern id={`${id}r`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0H8V8H0z" fill="#f6caca" />
        <path d="M0 0V8" stroke={ROJO} strokeWidth="4" />
      </pattern>
      <linearGradient id={`${id}m`} x1="0" y1="0" x2=".5" y2="1">
        <stop offset="0" stopColor={"#dae9f3"} />
        <stop offset=".5" stopColor={"#87a6b9"} />
        <stop offset="1" stopColor={"#1d4158"} />
      </linearGradient>
      <rect x="8" y="10" width="248" height="220" rx="16" fill={AZUL} opacity=".16" />
      <rect x="4" y="4" width="248" height="220" rx="16" fill={`url(#${id}m)`} stroke={AZUL} strokeWidth="1.6" />
      <rect x="15" y="15" width="226" height="198" rx="8" fill="#fff" stroke={AZUL} strokeWidth="1.6" />
      <path d={banda(-ABRE, corte, R, R - 18)} fill={`url(#${id}r)`} />
      <path d={banda(corte, ABRE, R, R - 18)} fill={VERDE} />
      <path d={marcas.map((v) => `M${en(angulo(v), R + 1).join(" ")}L${en(angulo(v), R - 18).join(" ")}`).join("")} stroke="#fff" strokeWidth="1.6" />
      <path d={`M${en(corte, R + 9).join(" ")}L${en(corte, R - 25).join(" ")}`} stroke={AZUL} strokeWidth="4.4" strokeLinecap="round" />
      <g fontSize="24.4" fontWeight="700" fill={AZUL}>
        <text x={Math.min(206, en(corte, R + 9)[0] + 1)} y={en(corte, R + 9)[1] - (cual === "codigo" ? 11 : 5)} textAnchor="middle">{pinta(vara)}</text>
      </g>
      <g transform={`translate(${cx} ${cy})`}>
        <g className={css.aguja} style={{ "--g": `${r1(angulo(valor))}deg` } as CSSProperties}>
          <path d={`M-5 0L-1.6 ${-R + 11}H1.6L5 0z`} fill={NARANJA} stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
        <circle r="12" fill={"#1d4158"} stroke={AZUL} strokeWidth="1.6" />
        <circle r="4.5" cx="-2" cy="-2" fill={"#ebf1f6"} />
      </g>
      <text x="128" y="207" textAnchor="middle" fontSize="33" fontWeight="800" fill={bien ? AZUL : ROJO} letterSpacing="-1">{lee(valor)}</text>
    </svg>
  );
}

interface ReglaProps {
  valor: number;
  max: number;
  /** Dónde está su vara. */
  vara: number;
  /** "hasta": bien si no se pasa. "desde": bien si la alcanza. */
  sentido?: "hasta" | "desde";
  sobre?: "claro" | "marino";
  /** Sin juicio: ni bien ni mal, en azul. */
  neutra?: boolean;
}

/** Un valor contra su vara, para los renglones del informe. */
export function Regla({ valor, max, vara, sentido = "hasta", sobre = "claro", neutra }: ReglaProps) {
  const bien = sentido === "hasta" ? valor <= vara : valor >= vara;
  const X = (v: number) => r1(6 + (Math.min(v, max) / max) * 288);
  const id = `en${useId().replace(/\W/g, "")}`;
  const tinta = sobre === "claro" ? AZUL : "#fff";
  return (
    <svg viewBox="0 0 300 34" className="block h-auto w-full" aria-hidden="true">
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0H8V8H0z" fill="#e88" />
        <path d="M0 0V8" stroke={ROJO} strokeWidth="5" />
      </pattern>
      <rect x="6" y="11" width="288" height="14" fill={sobre === "claro" ? "#d7e2ea" : "#ffffff30"} />
      <rect x="6" y="11" width="288" height="14" fill={neutra ? "#7fa9c4" : bien ? VERDE : `url(#${id})`} className={css.llena} style={{ "--p": r1((Math.min(valor, max) / max) * 1000) / 1000, transformOrigin: "6px 0" } as CSSProperties} />
      <path d={`M${X(vara)} 5V31`} stroke={sobre === "claro" ? "#fff" : AZUL} strokeWidth="9" />
      <path d={`M${X(vara)} 4V32`} stroke={tinta} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
