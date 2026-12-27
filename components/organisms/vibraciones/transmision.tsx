import type { CSSProperties } from "react";
import type { Lienzo, P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, Hueco, MARINO, barrenos, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Raya, Tubo, type Capa } from "../termicas/trazos";
import { Motor, puntosMotor } from "../sensores/cuerpos";
import { Gira, Plano } from "./piezas";
import css from "./vibraciones.module.css";

/**
 * Motor y reductor unidos con poleas y bandas: la máquina del caso real y la de
 * la falla de bandas. Se puede ver desde cualquier lado; `desfase` corre hacia
 * atrás la polea del reductor.
 *
 * Ejes: z sale de la cara de las poleas hacia quien mira, y hacia arriba, x del
 * motor al reductor.
 */

export const XM = -0.95;
export const XE = 1;
/** Radios de las poleas: 200 y 315 mm, a la misma escala que en espectros.ts. */
export const RM = 0.5;
export const RE = 0.79;
/** Cachetes y ancho de las poleas. */
const [Z0, Z1, Z2, Z3] = [0, 0.06, 0.32, 0.38];
export const CARA = Z3;
export const PISO = -1.02;

export const MOTOR = { en: [XM, 0, -0.34] as P3, r: 0.5, largo: 1.6, piso: PISO, flecha: 0.34 };
/** Encima del alojamiento del rodamiento, del lado de la polea. */
export const RODAMIENTO: P3 = puntosMotor(MOTOR)[0].en;

interface Props {
  o: Ojo;
  c: Capa;
}

export function Base({ o, c }: Props) {
  return <Bloque c={c} l={vista(o)} t={HIERRO} x={[-1.72, 1.85]} y={[PISO - 0.16, PISO]} z={[-2.05, 0.62]} luz={-0.05} />;
}

export function Reductor({ o, c }: Props) {
  const l = vista(o);
  const e = vista(o, [XE, 0, 0]);
  const [a, b] = [XE - 0.6, XE + 0.6];
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[a - 0.1, b + 0.1]} y={[PISO, PISO + 0.12]} z={[-1.85, -0.42]} />
      <Bloque c={c} l={l} t={ACERO} x={[a, b]} y={[PISO + 0.12, -0.03]} z={[-1.75, -0.52]} />
      <Bloque c={c} l={l} t={ACERO} x={[a - 0.09, b + 0.09]} y={[-0.03, 0.08]} z={[-1.84, -0.43]} luz={0.1} />
      <Bloque c={c} l={l} t={ACERO} x={[a + 0.03, b - 0.03]} y={[0.08, 0.6]} z={[-1.72, -0.55]} luz={0.03} />
      <Bloque c={c} l={l} t={HIERRO} x={[a + 0.28, b - 0.28]} y={[0.6, 0.66]} z={[-1.42, -0.85]} luz={0.05} />
      <Tubo c={c} id="tr1" l={e} t={ACERO} r={0.32} de={-0.55} a={-0.36} />
      <path d={barrenos(e, 6, 0.25, 0.03, -0.36)} fill={AZUL} opacity=".8" />
      <Tubo c={c} id="tr2" l={e} t={HIERRO} r={0.13} de={-0.36} a={0.05} />
    </>
  );
}

/** Polea de un eje: `parte` dibuja lo que va atrás o adelante de las bandas. */
export function Polea({ o, c, id, x, r, parte }: Props & { id: string; x: number; r: number; parte: "atras" | "frente" }) {
  const l = vista(o, [x, 0, 0]);
  if (parte === "atras") {
    return (
      <>
        <Tubo c={c} id={`${id}1`} l={l} t={ACERO} r={r} de={Z0} a={Z1} cara={false} />
        <Tubo c={c} id={`${id}2`} l={l} t={MARINO} r={r - 0.03} de={Z1} a={Z2} cara={false} />
      </>
    );
  }
  return (
    <>
      <Tubo c={c} id={`${id}3`} l={l} t={ACERO} r={r} de={Z2} a={Z3} />
      <Hueco l={l} t={ACERO} r={r - 0.11} z={Z3} hondo={0.12} fondo={0.6} />
      <Tubo c={c} id={`${id}4`} l={l} t={HIERRO} r={0.19} de={Z3 - 0.12} a={Z3 + 0.06} />
    </>
  );
}

/** Los barrenos de la polea, que giran con ella. `dura` en vueltas del motor. */
export function GiroPolea({ o, x, r, dura }: { o: Ojo; x: number; r: number; dura: number }) {
  const l = vista(o, [x, 0, 0]);
  const enR = (r - 0.11 + 0.19) / 2;
  const h = (r - 0.11 - 0.19) * 0.32;
  return (
    <>
      <Plano l={l} z={Z3 - 0.12}>
        <Gira alReves dura={dura}>
          {Array.from({ length: 5 }, (_, k) => (
            <circle key={k} cx={Math.round(enR * Math.cos((k * 2 * Math.PI) / 5) * 100) / 100} cy={Math.round(enR * Math.sin((k * 2 * Math.PI) / 5) * 100) / 100} r={Math.round(h * 100) / 100} fill={AZUL} opacity=".85" />
          ))}
        </Gira>
      </Plano>
      {/* el mamelón y su cuñero, por delante */}
      <Tubo c={{ id: `gp${Math.round((x + 9) * 100)}${o.elevacion}` }} id="m" l={l} t={HIERRO} r={0.19} de={Z3 - 0.12} a={Z3 + 0.06} />
      <Plano l={l} z={Z3 + 0.06}>
        <Gira alReves dura={dura}>
          <circle r=".11" fill="#8fb0c4" stroke={AZUL} strokeWidth=".012" />
          <path d="M-.025 .16V.07H.025V.16z" fill={AZUL} />
        </Gira>
      </Plano>
    </>
  );
}

const tangente = (lado: 1 | -1) => {
  const k = (RE - RM) / (XE - XM);
  const n = Math.sqrt(1 - k * k);
  return (x: number, r: number, z: number): P3 => [x - k * r, lado * n * r, z];
};

/** Tres bandas en V. `dz` es lo que se corre la polea del reductor. */
export function Bandas({ o, dz = 0, className }: { o: Ojo; dz?: number; className?: string }) {
  const l = vista(o);
  const ramal = (lado: 1 | -1) => {
    const p = tangente(lado);
    const cinta = (a: number, b: number) => l.linea([p(XM, RM, a), p(XE, RE, a + dz), p(XE, RE, b + dz), p(XM, RM, b)], true);
    return [0, 1, 2].map((i) => cinta(Z1 + 0.008 + i * 0.086, Z1 + 0.072 + i * 0.086)).join("");
  };
  return (
    <g className={className} fill="#1b2b36" stroke="#7f9aab" strokeWidth=".9" strokeLinejoin="round">
      <path d={ramal(-1)} />
      <path d={ramal(1)} />
    </g>
  );
}

/** Recorrido completo de la banda, visto en el corte `z`. Empieza donde deja la polea del motor, por arriba. */
export function vueltaBanda(l: Lienzo, z: number): string {
  const k = (RE - RM) / (XE - XM);
  const a = Math.acos(-k);
  const arco = (x: number, r: number, de: number, hasta: number): P3[] => Array.from({ length: 22 }, (_, i) => {
    const g = de + ((hasta - de) * i) / 21;
    return [x + r * Math.cos(g), r * Math.sin(g), z];
  });
  return l.linea([...arco(XE, RE, a, -a), ...arco(XM, RM, 2 * Math.PI - a, a)], true);
}

/** Tramo dañado que corre con la banda y pega al entrar en cada polea. */
export function TramoDanado({ o, dura }: { o: Ojo; dura: number }) {
  const d = vueltaBanda(vista(o), (Z1 + Z2) / 2);
  const comun = { d, pathLength: 1, fill: "none", strokeDasharray: ".07 .93", strokeLinejoin: "round", className: css.recorre, style: { "--dura": dura } as CSSProperties } as const;
  return (
    <>
      <path {...comun} stroke={AZUL} strokeWidth="18" />
      <path {...comun} stroke="#fc9f01" strokeWidth="13.5" />
    </>
  );
}

/** Motor sobre su pedestal. */
export const MotorConPoleas = ({ o, c }: Props) => <Motor {...MOTOR} o={o} c={c} id="tm" />;

/** Placa y patas: detalle del reductor para que no se vea liso. */
export function DetalleReductor({ o, c }: Props) {
  const l = vista(o);
  const x = XE - 0.6;
  return <Raya c={c} d={[-1.45, -1.13, -0.81].map((z) => l.linea([[x, PISO + 0.2, z], [x, -0.1, z]])).join("")} ancho={5} luz={0.4} />;
}
