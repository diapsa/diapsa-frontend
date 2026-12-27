import type { CSSProperties, ReactNode } from "react";
import type { Lienzo, P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Tubo, apuntado, parado, type Capa } from "../termicas/trazos";
import css from "./vibraciones.module.css";

/**
 * Lo que comparten las máquinas de Análisis de Vibraciones: el sombreado del
 * piso, lo que gira, lo que se mece, las flechas de dirección y el acelerómetro.
 *
 * Ejes: z a lo largo de la flecha (a la derecha), y hacia arriba, x al fondo.
 */

export const NARANJA = "#fc9f01";
export const r1 = (v: number) => Math.round(v * 10) / 10;

export const sombra = (o: Ojo, [x, y, z]: P3, rx: number, ry: number, tinta = AZUL, opacidad = 0.1) => {
  const [px, py] = vista(o).xy([x, y, z]);
  return <ellipse cx={r1(px)} cy={r1(py)} rx={rx} ry={ry} fill={tinta} opacity={opacidad} />;
};

/**
 * Un plano perpendicular a la flecha, para dibujar de frente (x al fondo, y
 * hacia arriba) y que salga en perspectiva. Así una pieza gira de verdad.
 */
export function Plano({ l, z, children }: { l: Lienzo; z: number; children: ReactNode }) {
  const [o, x, y] = ([[0, 0, z], [1, 0, z], [0, 1, z]] as P3[]).map((p) => l.xy(p));
  const m = [x[0] - o[0], x[1] - o[1], y[0] - o[0], y[1] - o[1], o[0], o[1]].map((v) => Math.round(v * 100) / 100);
  return <g transform={`matrix(${m.join(" ")})`}>{children}</g>;
}

/** Gira con la flecha. `dura`: cuántas vueltas de la flecha tarda en dar una. */
export const Gira = ({ children, dura = 1, alReves = false }: { children: ReactNode; dura?: number; alReves?: boolean }) => (
  <g className={alReves ? css.giraAlReves : css.gira} style={{ "--dura": dura } as CSSProperties}>{children}</g>
);

interface MeceProps {
  o: Ojo;
  /** Hacia dónde y cuánto, en medidas del dibujo. */
  hacia: P3;
  desfase?: number;
  /** vaiven: una vez por vuelta. empuja: una y dos veces. */
  como?: "vaiven" | "empuja";
  children: ReactNode;
}

/** Mueve lo de adentro en una dirección real de la máquina. */
export function Mece({ o, hacia, desfase = 0, como = "vaiven", children }: MeceProps) {
  const l = vista(o);
  const [a, b] = [l.xy([0, 0, 0]), l.xy(hacia)];
  return (
    <g className={css[como]} style={{ "--dx": `${r1(b[0] - a[0])}px`, "--dy": `${r1(b[1] - a[1])}px`, "--desfase": desfase } as CSSProperties}>
      {children}
    </g>
  );
}

/** Flecha gruesa de dos puntas entre dos puntos de pantalla. */
export function Doble({ a, b, ancho = 9, tinta = NARANJA, borde = AZUL }: { a: [number, number]; b: [number, number]; ancho?: number; tinta?: string; borde?: string }) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const giro = r1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
  const [w, p, k] = [ancho / 2, ancho * 1.35, ancho * 1.5];
  const q = [[0, 0], [k, -p], [k, -w], [n - k, -w], [n - k, -p], [n, 0], [n - k, p], [n - k, w], [k, w], [k, p]].map(([x, y]) => `${r1(x)} ${r1(y)}`);
  return <path d={`M${q.join("L")}z`} transform={`translate(${r1(a[0])} ${r1(a[1])}) rotate(${giro})`} fill={tinta} stroke={borde} strokeWidth="1.8" strokeLinejoin="round" />;
}

/** La misma flecha, sobre una dirección de la máquina, centrada en `en`. */
export function Flecha3D({ o, en, dir, ancho }: { o: Ojo; en: P3; dir: P3; ancho?: number }) {
  const l = vista(o);
  const p = (k: number): P3 => [en[0] + dir[0] * k, en[1] + dir[1] * k, en[2] + dir[2] * k];
  return <Doble a={l.xy(p(-1))} b={l.xy(p(1))} ancho={ancho} />;
}

interface AcelerometroProps {
  c: Capa;
  id: string;
  o: Ojo;
  en: P3;
  dir?: P3;
  k?: number;
}

/** Acelerómetro de cable: imán, cuerpo de acero y conector. Sin marca. */
export function Acelerometro({ c, id, o, en, dir, k = 1 }: AcelerometroProps) {
  const l = dir ? apuntado(o, en, dir) : parado(o, en);
  return (
    <>
      <Tubo c={c} id={`${id}i`} l={l} t={MARINO} r={0.13 * k} de={0} a={0.09 * k} />
      <Tubo c={c} id={`${id}c`} l={l} t={HIERRO} r={0.1 * k} de={0.09 * k} a={0.36 * k} grueso={1.4} />
      <Tubo c={c} id={`${id}t`} l={l} t={MARINO} r={0.055 * k} de={0.36 * k} a={0.48 * k} />
    </>
  );
}

/** De dónde sale el cable. */
export const conector = (o: Ojo, en: P3, k = 1): [number, number] => vista(o).xy([en[0], en[1] + 0.48 * k, en[2]]);

/** Rayitas de ruido, hacia arriba, desde un punto de pantalla. */
export const Ruido = ({ en: [x, y], k = 1, className }: { en: [number, number]; k?: number; className?: string }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${k})`} className={className}>
    <path d="M-15 -9q15 -14 30 0M-26 -21q26 -25 52 0M-37 -33q37 -36 74 0" fill="none" stroke={AZUL} strokeWidth="9" strokeLinecap="round" />
    <path d="M-15 -9q15 -14 30 0M-26 -21q26 -25 52 0M-37 -33q37 -36 74 0" fill="none" stroke={NARANJA} strokeWidth="5" strokeLinecap="round" />
  </g>
);

/** Mancha de calor: se difumina, como se ve la zona tibia de una máquina. */
export function Tibio({ id, en: [x, y], rx, ry, className }: { id: string; en: [number, number]; rx: number; ry: number; className?: string }) {
  return (
    <g className={className}>
      <radialGradient id={id}>
        <stop offset="0" stopColor="#ffd23f" stopOpacity=".95" />
        <stop offset=".35" stopColor="#ff8a1f" stopOpacity=".85" />
        <stop offset=".7" stopColor="#e23b2e" stopOpacity=".5" />
        <stop offset="1" stopColor="#c81e1e" stopOpacity="0" />
      </radialGradient>
      <ellipse cx={r1(x)} cy={r1(y)} rx={rx} ry={ry} fill={`url(#${id})`} />
    </g>
  );
}
