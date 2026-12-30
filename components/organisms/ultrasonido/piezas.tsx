import type { CSSProperties } from "react";
import { AZUL, NARANJA } from "../balanceo/solidos";
import css from "./ultrasonido.module.css";

/** Lo que comparten los dibujos de Análisis de Ultrasonido. Sin marcas ni letras. */

export { AZUL, NARANJA };
export const r1 = (n: number) => Math.round(n * 10) / 10;
export const L = { stroke: AZUL, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export const fina = { ...L, strokeWidth: 1.6 } as const;
export const [LAMINA, CLARA, SOMBRA, OSCURO, GOMA, AMBAR] = ["#d3dfe7", "#eef4f8", "#a9bcc9", "#17384c", "#33505f", "#f0a63a"];

/** Metal con luz: a lo ancho, o de arriba abajo con `y`. */
export const Metal = ({ id, de, y = false }: { id: string; de: [string, string, string, string]; y?: boolean }) => (
  <linearGradient id={id} x1="0" y1="0" x2={y ? 0 : 1} y2={y ? 1 : 0}>
    {de.map((c, i) => (
      <stop key={i} offset={[0, 0.26, 0.62, 1][i]} stopColor={c} />
    ))}
  </linearGradient>
);
export const ACERO: [string, string, string, string] = ["#a9bfcd", "#f4f9fc", "#bdd0dc", "#7894a5"];
export const PINTADO: [string, string, string, string] = ["#5f8ca8", "#a3c3d6", "#5d88a3", "#345f7a"];
export const HULE: [string, string, string, string] = ["#2a4757", "#6f8d9c", "#33505f", "#142c3b"];

/** Tubería redonda: contorno, metal y brillo, siguiendo el mismo trazo. */
export function Tubo({ d, w, tono = ["#8ca7b7", "#c3d5e0", "#f2f8fb"] }: { d: string; w: number; tono?: [string, string, string] }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={AZUL} strokeWidth={w + 4.6} />
      <path d={d} stroke={tono[0]} strokeWidth={w} />
      <path d={d} stroke={tono[1]} strokeWidth={r1(w * 0.66)} />
      <path d={d} stroke={tono[2]} strokeWidth={r1(w * 0.24)} />
    </g>
  );
}
export const NEGRA: [string, string, string] = ["#1f3b4a", "#33505f", "#6f8d9c"];

/** El sonido que sale de un punto: más arcos y más grandes mientras más suena. `hacia` en grados. */
export function Arcos({ en: [x, y], cuantos, hacia, abre = 38, r0 = 17, paso = 8.6, ve }: { en: [number, number]; cuantos: number; hacia: number; abre?: number; r0?: number; paso?: number; ve: boolean }) {
  const p = (r: number, g: number) => `${r1(r * Math.cos((g * Math.PI) / 180))} ${r1(r * Math.sin((g * Math.PI) / 180))}`;
  const arco = (i: number) => {
    const r = r0 + i * paso;
    return `M${p(r, hacia - abre)}A${r} ${r} 0 0 1 ${p(r, hacia + abre)}`;
  };
  return (
    <g transform={`translate(${x} ${y})`} className={css.arcos} data-ve={ve || undefined} fill="none" strokeLinecap="round">
      {Array.from({ length: cuantos }, (_, i) => (
        <g key={i} className={css.arco} style={{ "--i": i } as CSSProperties}>
          <path d={arco(i)} stroke="#fff" strokeWidth={8.4} />
          <path d={arco(i)} stroke={AZUL} strokeWidth={6.6} />
          <path d={arco(i)} stroke={NARANJA} strokeWidth={3.8} />
        </g>
      ))}
    </g>
  );
}

/* ---------- la mano y el brazo ---------- */

const CUERO = { claro: "#ecd0a0", base: "#dcb880", sombra: "#b98f55", raya: "#7d5a2e" };

/**
 * Mano con guante de cuero que cierra sobre un mango acostado: el mango corre
 * a lo largo de x y el antebrazo baja. El origen es el centro del mango.
 * Va en dos partes: `Brazo` detrás del mango y `Dedos` encima.
 */
export function Brazo({ id, largo = 330 }: { id: string; largo?: number }) {
  return (
    <>
      <linearGradient id={`${id}-manga`} x1="0" x2="1">
        <stop offset="0" stopColor="#cfe3ef" />
        <stop offset=".45" stopColor="#a9c9de" />
        <stop offset="1" stopColor="#7ba4bf" />
      </linearGradient>
      <path d={`M-25 66C-28 96 -34 130 -40 ${largo}H42C38 130 31 96 27 66Z`} fill={`url(#${id}-manga)`} {...L} />
      <path d="M-22 96C-10 104 8 104 24 95M-28 134C-12 145 4 143 14 137M31 128C22 134 12 137 2 136M-30 178C-20 184 -8 187 4 186" fill="none" stroke="#5d87a3" strokeWidth="1.8" strokeLinecap="round" />
      {/* el puño del guante */}
      <path d="M-24 40C-26 52 -29 62 -31 74Q0 84 32 73C29 62 26 52 25 40Z" fill={CUERO.base} {...L} />
      <path d="M-28.6 63Q0 72 29.6 62" fill="none" stroke={CUERO.raya} strokeWidth="2.6" />
      {/* la palma, detrás del mango */}
      <path d="M-32 -4C-35 10 -34 26 -25 42Q0 51 26 42C34 30 36 14 31 -2Z" fill={CUERO.sombra} {...L} />
      <path d="M-28 12C-28 24 -25 32 -20 40" fill="none" stroke={CUERO.claro} strokeWidth="3.4" strokeLinecap="round" />
    </>
  );
}

/** Los cuatro dedos por encima del mango y el pulgar, que se estira hacia donde apunta. */
export function Dedos({ pulgar = true }: { pulgar?: boolean }) {
  return (
    <>
      {[-24.5, -9.6, 5.2, 19.6].map((x, i) => {
        const [a, b] = [-21 + [1.5, -1, -0.5, 2][i], 13 - [3, 0, 0, 2][i]];
        return (
          <g key={x}>
            <path d={`M${x - 7.2} ${a + 7}Q${x - 7} ${a} ${x} ${a}Q${x + 7} ${a} ${x + 7.2} ${a + 7}L${x + 6.6} ${b - 6}Q${x + 6} ${b} ${x} ${b}Q${x - 6} ${b} ${x - 6.6} ${b - 6}Z`} fill={CUERO.base} {...L} strokeWidth="2.1" />
            <path d={`M${x - 3.4} ${a + 6}V${b - 11}`} stroke={CUERO.claro} strokeWidth="2.6" strokeLinecap="round" />
            <path d={`M${x - 4} ${b - 11.5}Q${x} ${b - 9.5} ${x + 4} ${b - 11.5}`} fill="none" stroke={CUERO.raya} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        );
      })}
      {pulgar && (
        <>
          <path d="M14 36C22 38 32 32 37 20C40 11 43 2 45 -6C46.4 -13 38 -17 34 -10C31 -4 29 3 25 9C21 15 14 19 8 21Z" fill={CUERO.base} {...L} />
          <path d="M38.4 -7C36.4 0 33.6 9 28 16" fill="none" stroke={CUERO.claro} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M31 12C33 14 35.6 15 38 15" fill="none" stroke={CUERO.raya} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
    </>
  );
}

/* ---------- el detector ---------- */

const LUCES = 7;
export type Punta = "campana" | "larga" | "sonda";
/** Dónde empieza el cuerpo, según la punta que lleve puesta. */
const CUELLO: Record<Punta, number> = { campana: 46, larga: 66, sonda: 50 };

/**
 * Detector de ultrasonido de mano, genérico. La boca queda en el origen y
 * apunta hacia arriba; el cuerpo, la mano y el brazo bajan. La columna de luces
 * sigue al nivel, de 0 a 1.
 */
export function Detector({ id, punta = "campana", nivel, alto = false }: { id: string; punta?: Punta; nivel: number; alto?: boolean }) {
  const y = CUELLO[punta];
  const prende = Math.round(nivel * LUCES);
  return (
    <>
      <defs>
        <Metal id={`${id}-goma`} de={HULE} />
        <Metal id={`${id}-acero`} de={ACERO} />
      </defs>
      <g transform={`translate(-49 ${y + 58})`}>
        <Brazo id={id} />
      </g>
      {/* mango y gatillo */}
      <path d={`M-14 ${y + 42}L-78 ${y + 46}Q-86 ${y + 47} -86 ${y + 56}V${y + 62}Q-86 ${y + 70} -78 ${y + 71}L-14 ${y + 74}Z`} fill={`url(#${id}-goma)`} {...L} />
      <path d={`M-16 ${y + 31}Q-30 ${y + 31} -33 ${y + 40}`} fill="none" stroke={AZUL} strokeWidth="7" strokeLinecap="round" />
      <path d={`M-16 ${y + 31}Q-30 ${y + 31} -33 ${y + 40}`} fill="none" stroke={SOMBRA} strokeWidth="3" strokeLinecap="round" />
      {/* la punta */}
      {punta === "sonda" ? (
        <>
          <path d={`M-3 3Q0 -3 3 3L4 ${y - 12}H-4Z`} fill={`url(#${id}-acero)`} {...L} strokeWidth="2" />
          <path d={`M-9 ${y - 14}H9L12 ${y + 4}H-12Z`} fill={`url(#${id}-goma)`} {...L} />
        </>
      ) : (
        <>
          <path d={`M-25 1C-21 ${y * 0.36} -11 ${y * 0.62} -9.5 ${y - 5}H9.5C11 ${y * 0.62} 21 ${y * 0.36} 25 1Z`} fill={`url(#${id}-goma)`} {...L} />
          <ellipse cx="0" cy="1" rx="25" ry="7.4" fill="#0b2230" {...L} />
          <path d="M-18 -.6A18.6 4.4 0 0 1 6 -3.6" fill="none" stroke="#7fa0b1" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      <rect x="-14" y={y - 7} width="28" height="13" rx="2.4" fill={`url(#${id}-acero)`} {...L} />
      {/* el cuerpo, con su columna de luces */}
      <path d={`M-21 ${y + 13}Q-21 ${y + 5} -13 ${y + 5}H13Q21 ${y + 5} 21 ${y + 13}V${y + 82}Q21 ${y + 91} 12 ${y + 91}H-12Q-21 ${y + 91} -21 ${y + 82}Z`} fill={`url(#${id}-goma)`} {...L} />
      <rect x="-11" y={y + 13} width="22" height="50" rx="3" fill="#071b28" stroke={AZUL} strokeWidth="1.6" />
      {Array.from({ length: LUCES }, (_, i) => (
        <rect key={i} x="-7" y={r1(y + 55.4 - i * 6.6)} width="14" height="4.4" rx="1" fill={i < prende ? (alto ? "#fc9f01" : "#8fd0ee") : "#254657"} />
      ))}
      <path d={`M-9 ${y + 91}V${y + 99}Q-9 ${y + 102} -6 ${y + 102}H6Q9 ${y + 102} 9 ${y + 99}V${y + 91}`} fill={GOMA} {...L} />
      {/* el cable a los audífonos */}
      <path d={`M0 ${y + 102}C2 ${y + 130} 26 ${y + 132} 28 ${y + 170}C30 ${y + 210} 16 ${y + 240} 22 ${y + 420}`} fill="none" stroke={AZUL} strokeWidth="5.6" />
      <path d={`M0 ${y + 102}C2 ${y + 130} 26 ${y + 132} 28 ${y + 170}C30 ${y + 210} 16 ${y + 240} 22 ${y + 420}`} fill="none" stroke="#4d6a7a" strokeWidth="2.2" />
      <g transform={`translate(-49 ${y + 58})`}>
        <Dedos />
      </g>
    </>
  );
}
