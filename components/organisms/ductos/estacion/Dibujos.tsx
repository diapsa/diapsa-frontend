import type { ReactNode } from "react";

export type Dibujo = "ventilador" | "calor" | "unidad" | "bomba" | "proteccion" | "tanque" | "presion" | "valvula" | "conexion" | "interruptor" | "motor";

/** Lo que ya no trabaja: un disco con el cuadro de paro. */
const PARO = (
  <g strokeWidth="2.5">
    <circle cx="51" cy="51" r="10.5" fill="var(--primary)" stroke="#fff" />
    <path d="M47 47h8v8h-8z" fill="#fff" stroke="none" />
  </g>
);
const ROTO = <path d="M50 3l-9 12h8l-6 11" fill="none" stroke="#c81e2b" strokeWidth="4" />;
const FRIO = "#c3d6e2";
const NARANJA = "var(--secondary)";

/** Un dibujo por ficha: la cadena se entiende aunque no se lea. */
const TRAZOS: Record<Dibujo, ReactNode> = {
  ventilador: (
    <>
      <circle cx="30" cy="34" r="24" fill="#fff" />
      {[0, 120, 240].map((g) => (
        <path key={g} d="M30 34C23 27 22 17 30 13c8 1 9 13 0 21z" fill={FRIO} transform={`rotate(${g} 30 34)`} />
      ))}
      <circle cx="30" cy="34" r="6" fill={NARANJA} />
      <path d="M48 2l-9 13h9l-7 13" fill="none" stroke="#fff" strokeWidth="9" />
      {ROTO}
    </>
  ),
  calor: (
    <>
      <path d="M17 13a7 7 0 0 1 14 0v25a12 12 0 1 1-14 0z" fill="#fff" />
      <path d="M24 17v30" fill="none" stroke={NARANJA} strokeWidth="6" />
      <circle cx="24" cy="48" r="6.5" fill={NARANJA} stroke="none" />
      <path d="M48 46V16M38.5 25.5L48 16l9.5 9.5" fill="none" strokeWidth="4.5" />
    </>
  ),
  unidad: (
    <>
      <path d="M4 53h50" />
      <path d="M8 27h32v26H8z" fill={FRIO} />
      <path d="M40 33h14v13H40z" fill="#fff" />
      <path d="M13 27V14h8v13M27 27V14h8v13" fill="#fff" />
      <path d="M10 11h14M24 11h14M16 36v9M24 36v9M32 36v9" />
      {PARO}
    </>
  ),
  bomba: (
    <>
      <path d="M4 53h44" />
      <path d="M22 16V6h14v13" fill="#fff" />
      <path d="M19 6h20" />
      <circle cx="26" cy="34" r="18" fill={FRIO} />
      <circle cx="26" cy="34" r="6" fill="#fff" />
      <path d="M52 27c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" fill={NARANJA} stroke="#fff" strokeWidth="7" />
      <path d="M52 27c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" fill={NARANJA} />
    </>
  ),
  proteccion: (
    <>
      <path d="M32 5l23 8v17c0 15-10 24-23 29C19 54 9 45 9 30V13z" fill="#fff" />
      <path d="M32 16c7 10 11 15 11 21a11 11 0 0 1-22 0c0-6 4-11 11-21z" fill={NARANJA} />
      <path d="M32 28v8M32 42v.1" strokeWidth="4" />
    </>
  ),
  tanque: (
    <>
      <path d="M14 50v7M38 50v7" />
      <rect x="4" y="29" width="48" height="21" rx="10.5" fill={FRIO} />
      <path d="M12 29V14h16v15" fill="#fff" />
      <path d="M28 20h11v9M9 14h22M17 19v5M23 19v5" fill="none" />
      {PARO}
    </>
  ),
  presion: (
    <>
      <circle cx="27" cy="29" r="23" fill="#fff" />
      <path d="M12.5 37.5a17 17 0 1 1 29 0" fill="none" stroke={FRIO} strokeWidth="6" />
      <path d="M27 29L14.5 36" strokeWidth="4.5" />
      <circle cx="27" cy="29" r="3.5" fill="var(--primary)" />
      <path d="M52 33v23M43.5 47.5L52 56l8.5-8.5" fill="none" stroke="#fff" strokeWidth="10" />
      <path d="M52 33v23M43.5 47.5L52 56l8.5-8.5" fill="none" strokeWidth="4.5" />
    </>
  ),
  valvula: (
    <>
      <path d="M30 40V22" />
      <path d="M15 22a15 13 0 0 1 30 0z" fill={NARANJA} />
      <path d="M8 29v22l22-11zM52 29v22L30 40z" fill={FRIO} />
      <path d="M4 27v26M56 27v26" strokeWidth="4" />
      {PARO}
    </>
  ),
  conexion: (
    <>
      <path d="M32 60V44" strokeWidth="8" />
      <path d="M20 30h24v15H20z" fill={FRIO} />
      <circle cx="32" cy="37.5" r="4.5" fill="#fff" />
      <path d="M16 22c-5-6 4-9 0-17M32 22c-5-6 4-9 0-17M48 22c-5-6 4-9 0-17" fill="none" stroke="#c81e2b" strokeWidth="4.5" />
    </>
  ),
  interruptor: (
    <>
      <path d="M4 44h12M48 44h12" strokeWidth="4.5" />
      <path d="M17 44L43 18" stroke={NARANJA} strokeWidth="8" />
      <path d="M17 44L43 18" strokeWidth="4" />
      <circle cx="17" cy="44" r="5" fill="#fff" />
      <circle cx="47" cy="44" r="5" fill="#fff" />
    </>
  ),
  motor: (
    <>
      <path d="M8 50h34" />
      <path d="M8 22h32v24H8z" fill={FRIO} />
      <path d="M40 30h11v8H40zM16 14h14v8H16z" fill="#fff" />
      <path d="M15 28v12M22 28v12M29 28v12" />
      {PARO}
    </>
  ),
};

export function DibujoFicha({ de }: { de: Dibujo }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {TRAZOS[de]}
    </svg>
  );
}

export type Tecnica = "vibracion" | "ultrasonido" | "termografia" | "aceite";
const SIGNOS: Record<Tecnica, ReactNode> = {
  vibracion: <path d="M2 12h3.5l2.5-7 4 14 3.5-10 2 3H22" />,
  ultrasonido: <path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4.5 4.5 0 0 1 0 6M19.5 6a9 9 0 0 1 0 12" />,
  termografia: <path d="M9 5a3 3 0 0 1 6 0v8.5a5 5 0 1 1-6 0zM12 9v8" />,
  aceite: <path d="M12 3c4.5 6 7 9 7 12.5a7 7 0 0 1-14 0C5 12 7.5 9 12 3z" />,
};

export function SignoTecnica({ de }: { de: Tecnica }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {SIGNOS[de]}
    </svg>
  );
}

const ESLABON = (y: number) => <rect key={y} x="8" y={y} width="12" height="22" rx="6" />;
const CANTO = (y: number) => <path key={y} d={`M14 ${y}v10`} />;

/** Una cadena de acero: eslabones de frente y de canto. */
export function Cadena({ alto }: { alto: number }) {
  const cuantos = Math.ceil(alto / 26) + 1;
  return (
    <svg viewBox={`0 0 28 ${alto}`} width="28" height={alto} aria-hidden="true" fill="none" strokeLinecap="round">
      {["var(--primary)", "#a9c3d3"].map((color, n) => (
        <g key={color} stroke={color} strokeWidth={n ? 2.5 : 6.5}>
          {Array.from({ length: cuantos }, (_, i) => ESLABON(i * 26 - 16))}
          {Array.from({ length: cuantos }, (_, i) => CANTO(i * 26 + 3))}
        </g>
      ))}
    </svg>
  );
}
