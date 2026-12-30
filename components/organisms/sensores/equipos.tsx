import type { ReactNode } from "react";
import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, Hueco, MARINO, NARANJA, barrenos, vista, vuelta, type Ojo } from "../balanceo/solidos";
import { Rueda } from "../balanceo/Piezas";
import { Bloque, Caras, Raya, Tubo, parado, type Capa } from "../termicas/trazos";
import { Chumacera, Motor, Sensor, TapaMotor, puntosMotor, tapaMotor, type Punto } from "./cuerpos";
import { TrazoSello } from "./sellos";
import css from "./sensores.module.css";

/**
 * Los seis equipos que se eligen, cada uno con sus sensores donde van: sobre el
 * alojamiento del rodamiento, en metal firme. `data-lugar="no"`, afuera, pasa
 * el sensor al lugar equivocado y esa lámina vibra sola.
 *
 * El cuerpo de cada equipo se define una vez en SurtidoEquipos y se toma con
 * <use>, en el botón y en grande. Se calcula todo en el servidor.
 */

export type ClaveEquipo = "motor" | "bomba" | "ventilador" | "torre" | "compresor" | "reductor";
export const CLAVES_EQUIPO: ClaveEquipo[] = ["motor", "bomba", "ventilador", "torre", "compresor", "reductor"];

/** Encuadre del dibujo grande. */
export const CUADRO_EQUIPO = "0 0 600 450";
const refDe = (id: ClaveEquipo) => `sv-equipo-${id}`;

interface Equipo {
  o: Ojo;
  cuerpo: (c: Capa) => ReactNode;
  /** Sensores en su lugar, del más lejano al más cercano. */
  va: Punto[];
  k?: number;
  /** El lugar equivocado y la pieza que ahí vibra por su cuenta. */
  no: Punto;
  floja: (c: Capa) => ReactNode;
  /** Lo que queda por delante de esa pieza y no se mueve. */
  delante?: (c: Capa) => ReactNode;
  /** Dónde queda el letrero "Aquí no", desde la punta del sensor. */
  letrero: [number, number];
}

const sombra = (o: Ojo, piso: number, [z0, z1]: [number, number], x: number) => {
  const [px, py] = vista(o).xy([0, piso, (z0 + z1) / 2]);
  return <ellipse cx={Math.round(px)} cy={Math.round(py + 10)} rx={Math.round((z1 - z0) * 0.5 * o.escala + x * o.escala * 0.35)} ry={Math.round(o.escala * (0.2 + x * 0.24))} fill={AZUL} opacity=".09" />;
};

/* ---------- motor ---------- */

const mo: Ojo = { giro: 30, elevacion: 17, escala: 140, cx: 318, cy: 212 };
const MOTOR = { o: mo, en: [0, 0, -1.02] as P3, r: 0.74, largo: 2.5, piso: -0.92, lado: -1 as const, flecha: 0.62 };

const motor: Equipo = {
  o: mo,
  va: puntosMotor(MOTOR),
  no: tapaMotor(MOTOR),
  letrero: [-128, -4],
  floja: (c) => <TapaMotor {...MOTOR} c={c} id="mx" />,
  cuerpo: (c) => (
    <>
      {sombra(mo, -1.16, [-1.7, 1.5], 1)}
      <Bloque c={c} l={vista(mo)} t={HIERRO} x={[-0.86, 0.86]} y={[-1.16, -0.92]} z={[-1.2, 1.42]} luz={-0.06} />
      <Motor {...MOTOR} c={c} id="m" />
      {/* cuña de la flecha */}
      <Raya c={c} d={vista(mo).linea([[-0.1, 0.1, -1.56], [-0.1, 0.1, -1.24]])} ancho={5} />
    </>
  ),
};

/* ---------- bomba ---------- */

const bo: Ojo = { giro: 30, elevacion: 17, escala: 106, cx: 296, cy: 250 };
const MOTOR_B = { o: bo, en: [0, 0, -0.62] as P3, r: 0.54, largo: 1.78, piso: -0.98, flecha: 0.3 };

const GuardaBomba = ({ c }: { c: Capa }) => {
  const l = vista(bo);
  return (
    <>
      <Tubo c={c} id="bg" l={l} t={HIERRO} r={0.33} de={-0.42} a={0.24} />
      <path d={[-0.31, -0.2, -0.09, 0.02, 0.13].map((z) => vuelta(l, 0.33, z)).join("")} fill="none" stroke={AZUL} strokeWidth="1.6" opacity=".5" />
      <Tubo c={c} id="bh" l={l} t={MARINO} r={0.13} de={0.24} a={0.26} />
    </>
  );
};

/** Caja de rodamientos de la bomba: uno en cada extremo. */
const CajaBomba = ({ c }: { c: Capa }) => {
  const l = vista(bo);
  return (
    <>
      <Tubo c={c} id="b1" l={l} t={ACERO} r={0.32} de={0.38} a={0.6} />
      <Tubo c={c} id="b2" l={l} t={MARINO} r={0.26} de={0.6} a={0.96} cara={false} />
      <Tubo c={c} id="b3" l={l} t={ACERO} r={0.32} de={0.96} a={1.17} cara={false} />
    </>
  );
};

/** La bomba por partes, de atrás hacia adelante: así se puede mover o abrir una sola. */
export const BOMBA = {
  o: bo,
  base: (c: Capa) => (
    <>
      {sombra(bo, -1.2, [-2.5, 2.2], 0.9)}
      <Bloque c={c} l={vista(bo)} t={HIERRO} x={[-0.8, 0.8]} y={[-1.2, -0.98]} z={[-2.45, 2.02]} luz={-0.06} />
    </>
  ),
  motor: (c: Capa) => <Motor {...MOTOR_B} c={c} id="b" />,
  soporte: (c: Capa) => <Bloque c={c} l={vista(bo)} t={MARINO} x={[-0.24, 0.24]} y={[-0.98, -0.3]} z={[-0.3, 0.12]} />,
  guarda: (c: Capa) => <GuardaBomba c={c} />,
  bomba: (c: Capa) => {
    const l = vista(bo);
    const alto = parado(bo, [0, 0, 1.62]);
    return (
      <>
        <Bloque c={c} l={l} t={MARINO} x={[-0.3, 0.3]} y={[-0.98, -0.2]} z={[0.5, 0.98]} />
        <CajaBomba c={c} />
        <Tubo c={c} id="b4" l={l} t={HIERRO} r={0.17} de={1.17} a={1.34} />
        {/* voluta, descarga hacia arriba y succión al frente */}
        <Bloque c={c} l={l} t={ACERO} x={[-0.5, 0.5]} y={[-0.98, -0.55]} z={[1.4, 1.84]} />
        <Tubo c={c} id="b5" l={alto} t={ACERO} r={0.25} de={0.55} a={1.1} cara={false} />
        <Tubo c={c} id="b6" l={alto} t={ACERO} r={0.4} de={1.1} a={1.22} />
        <path d={alto.linea(alto.circulo(0.24, 1.22, 30), true)} fill={tono(MARINO, 0.05)} stroke={AZUL} />
        <Tubo c={c} id="b7" l={l} t={ACERO} r={0.8} de={1.34} a={1.9} />
        <path d={barrenos(l, 10, 0.7, 0.035, 1.9)} fill={AZUL} opacity=".75" />
        <Tubo c={c} id="b8" l={l} t={ACERO} r={0.32} de={1.9} a={2.2} cara={false} />
        <Tubo c={c} id="b9" l={l} t={ACERO} r={0.46} de={2.2} a={2.32} cara={0.9} />
        <Hueco l={l} t={MARINO} r={0.26} z={2.32} hondo={0.3} fondo={0.08} />
        <path d={barrenos(l, 8, 0.36, 0.03, 2.32)} fill={AZUL} />
      </>
    );
  },
};

const bomba: Equipo = {
  o: bo,
  va: [...puntosMotor(MOTOR_B).reverse(), { en: [0, 0.31, 0.5] }, { en: [0, 0.31, 1.06] }],
  k: 0.92,
  no: { en: [0, 0.33, -0.09] },
  letrero: [0, -46],
  floja: (c) => <GuardaBomba c={c} />,
  delante: (c) => (
    <>
      <clipPath id="svbd">
        <path d={vista(bo).pared(0.32, 0.32, 0.38, 0.72, 40)} />
      </clipPath>
      <g clipPath="url(#svbd)">
        <CajaBomba c={c} />
      </g>
    </>
  ),
  cuerpo: (c) => (
    <>
      {BOMBA.base(c)}
      {BOMBA.motor(c)}
      {BOMBA.soporte(c)}
      {BOMBA.guarda(c)}
      {BOMBA.bomba(c)}
    </>
  ),
};

/* ---------- ventilador: el Ventilador 2 de toda la página ---------- */

const vo: Ojo = { giro: 30, elevacion: 17, escala: 100, cx: 346, cy: 214 };
const PV = -1.5;
const MOTOR_V = { o: vo, en: [0, 0, -1.72] as P3, r: 0.48, largo: 1.4, piso: -0.95, flecha: 0.2 };
const [CX, CZ, LABIO] = [1.16, 0.7, -0.28];

/** Frente de la carcasa: lámina delgada, con la placa del equipo. */
const Lamina = ({ c }: { c: Capa }) => {
  const l = vista(vo);
  const t = 0.05;
  const [x, y] = l.xy([-CX - 0.01, -0.84, -0.24]);
  return (
    <>
      <Caras c={c} l={l} t={HIERRO} luz={-0.04} caras={[[[-CX, PV, -CZ], [-CX, PV, CZ], [-CX, LABIO, CZ], [-CX, LABIO, -CZ]]]} />
      <Bloque c={c} l={l} t={ACERO} x={[-CX - t, -CX + t]} y={[LABIO, LABIO + 0.09]} z={[-CZ - t, CZ + t]} />
      <Raya c={c} d={[-0.5, 0.5].map((z) => l.linea([[-CX, PV + 0.2, z], [-CX, LABIO - 0.04, z]])).join("")} ancho={1.4} luz={0.9} />
      {/* placa: el mismo nombre que sale en las alarmas */}
      <g transform={`matrix(.866 .146 0 .956 ${Math.round(x)} ${Math.round(y)})`}>
        <rect x="-39" y="-25" width="78" height="46" rx="3" fill={AZUL} />
        <text y="13" textAnchor="middle" fill="#fff" fontSize="40" fontWeight="800">2</text>
      </g>
    </>
  );
};

const ventilador: Equipo = {
  o: vo,
  va: [...puntosMotor(MOTOR_V).reverse(), { en: [0, 0.3, -1.08] }, { en: [0, 0.3, 1.12] }],
  no: { en: [-CX, -0.78, 0.47], dir: [-1, 0, 0] },
  letrero: [-60, 50],
  floja: (c) => <Lamina c={c} />,
  cuerpo: (c) => {
    const l = vista(vo);
    return (
      <>
        {sombra(vo, PV - 0.18, [-3.1, 1.6], 1.2)}
        <Bloque c={c} l={l} t={HIERRO} x={[-1.3, 1.3]} y={[PV - 0.18, PV]} z={[-3.12, 1.56]} luz={-0.06} />
        <Bloque c={c} l={l} t={ACERO} x={[-0.56, 0.56]} y={[PV, -0.95]} z={[-3.02, -1.86]} luz={-0.06} />
        <Motor {...MOTOR_V} c={c} id="v" />
        <Tubo c={c} id="v1" l={l} t={ACERO} r={0.22} de={-1.6} a={-1.4} />
        <Chumacera c={c} id="v2" o={vo} en={[0, 0, -1.08]} piso={PV} />
        <Tubo c={c} id="v3" l={l} t={MARINO} r={0.12} de={-0.85} a={-0.5} />
        {/* carcasa abierta: primero el fondo, luego la rueda, al final el frente */}
        <Bloque c={c} l={l} t={HIERRO} x={[CX - 0.03, CX]} y={[PV, LABIO + 0.09]} z={[-CZ, CZ]} luz={-0.16} />
        <path d={l.linea([[-CX, PV, -CZ], [CX, PV, -CZ], [CX, LABIO, -CZ], [-CX, LABIO, -CZ]], true)} fill={tono(MARINO, 0.35)} stroke={AZUL} strokeWidth="1.1" />
        <path d={l.linea([[-CX, LABIO, -CZ], [CX, LABIO, -CZ], [CX, LABIO, CZ], [-CX, LABIO, CZ]], true)} fill={tono(MARINO, 0.08)} />
        <Rueda l={l} id="svrv" />
        <Tubo c={c} id="v4" l={l} t={MARINO} r={0.12} de={0.3} a={0.95} />
        <Caras c={c} l={l} t={HIERRO} luz={-0.02} caras={[[[-CX, PV, CZ], [CX, PV, CZ], [CX, LABIO, CZ], [-CX, LABIO, CZ]]]} />
        <Bloque c={c} l={l} t={ACERO} x={[-CX, CX]} y={[LABIO, LABIO + 0.09]} z={[CZ - 0.05, CZ + 0.05]} />
        <Lamina c={c} />
        <Tubo c={c} id="v5" l={l} t={MARINO} r={0.12} de={0.72} a={0.95} />
        <Chumacera c={c} id="v6" o={vo} en={[0, 0, 1.12]} piso={PV} />
        <Tubo c={c} id="v7" l={l} t={MARINO} r={0.12} de={1.34} a={1.48} />
      </>
    );
  },
};

/* ---------- torre de enfriamiento ---------- */

const to: Ojo = { giro: 30, elevacion: 17, escala: 118, cx: 290, cy: 168 };
const [TX, TZ0, TZ1, CUB, SUELO] = [1.08, -1.6, 1.66, -0.12, -1.72];
const ZT = -0.42;
const RT = 0.98;
const MOTOR_T = { o: to, en: [0, 0.18, 0.82] as P3, r: 0.27, largo: 0.86, piso: CUB + 0.02, lado: -1 as const, flecha: 0.24 };

/** Tablero de lámina de la torre, arriba de las persianas. */
const PanelTorre = ({ c }: { c: Capa }) => {
  const l = vista(to);
  const [z0, z1, y0, y1] = [0.12, 1.56, -0.86, -0.22];
  return (
    <>
      <Bloque c={c} l={l} t={ACERO} x={[-TX - 0.04, -TX]} y={[y0, y1]} z={[z0, z1]} luz={0.06} />
      <Raya c={c} d={[0.48, 0.84, 1.2].map((z) => l.linea([[-TX - 0.04, y0 + 0.04, z], [-TX - 0.04, y1 - 0.04, z]])).join("")} ancho={1.6} luz={0.8} />
    </>
  );
};

const torre: Equipo = {
  o: to,
  va: [{ en: [-0.24, 0.1, ZT - 0.02], dir: [-1, 0, 0] }, ...puntosMotor(MOTOR_T)],
  k: 0.86,
  no: { en: [-TX - 0.04, -0.52, 0.66], dir: [-1, 0, 0] },
  letrero: [-40, 54],
  floja: (c) => <PanelTorre c={c} />,
  cuerpo: (c) => {
    const l = vista(to);
    const e = parado(to, [0, CUB, ZT]);
    const alto = 0.62;
    /* mitad de atrás del cilindro: por dentro; la de enfrente va cortada para ver el reductor */
    const g = (to.giro * Math.PI) / 180;
    const arco = (de: number, a: number, r: number, y: number, n = 26): P3[] => Array.from({ length: n + 1 }, (_, k) => {
      const v = de + ((a - de) * k) / n;
      return [r * Math.sin(v), y, ZT + r * Math.cos(v)] as P3;
    });
    /* ángulos medidos desde z; el fondo de la pantalla queda en 90° + giro */
    const fondo = Math.PI / 2 + g;
    const [a0, a1] = [fondo - Math.PI / 2 - 0.12, fondo + Math.PI / 2 + 0.12];
    const pared = [...arco(a0, a1, RT, CUB), ...arco(a0, a1, RT, CUB + alto).reverse()];
    const canto = [...arco(a0, a1, RT, CUB + alto), ...arco(a0, a1, RT + 0.07, CUB + alto).reverse()];
    const persiana = (z0: number, z1: number, y0: number, y1: number, n: number) =>
      Array.from({ length: n }, (_, k) => y0 + ((y1 - y0) * (k + 0.5)) / n).map((y) => (
        <path key={`${z0}${y}`} d={l.linea([[-TX, y - 0.045, z0], [-TX, y - 0.045, z1], [-TX - 0.05, y + 0.02, z1], [-TX - 0.05, y + 0.02, z0]], true)} fill={tono(HIERRO, 0.85)} stroke={AZUL} strokeWidth=".9" />
      ));
    const Y = CUB + 0.46;
    const aspas = [0.5, 1.5, 2.5, 3.5, 4.5].map((k) => {
      const v = -Math.PI / 2 + g + (k * 2 * Math.PI) / 5;
      const p = (r: number, d: number, y: number): P3 => [r * Math.sin(v + d), y, ZT + r * Math.cos(v + d)];
      return { cerca: Math.cos(v - (-Math.PI / 2 + g)), d: l.linea([p(0.14, -0.36, Y - 0.02), p(0.88, -0.2, Y - 0.05), p(0.88, 0.16, Y + 0.05), p(0.14, 0.36, Y + 0.02)], true) };
    });
    return (
      <>
        {sombra(to, SUELO - 0.16, [-1.7, 1.7], 1.2)}
        <Bloque c={c} l={l} t={MARINO} x={[-TX - 0.12, TX]} y={[SUELO - 0.16, SUELO + 0.1]} z={[TZ0 - 0.08, TZ1 + 0.08]} />
        <Bloque c={c} l={l} t={ACERO} x={[-TX, TX]} y={[SUELO + 0.1, CUB]} z={[TZ0, TZ1]} luz={-0.02} />
        {/* persianas abajo, tableros arriba y sus postes */}
        <path d={l.linea([[-TX, SUELO + 0.16, TZ0 + 0.1], [-TX, SUELO + 0.16, TZ1 - 0.1], [-TX, -0.94, TZ1 - 0.1], [-TX, -0.94, TZ0 + 0.1]], true)} fill={tono(MARINO, 0.12)} stroke={AZUL} />
        {persiana(TZ0 + 0.1, 0.02, SUELO + 0.16, -0.94, 5)}
        {persiana(0.06, TZ1 - 0.1, SUELO + 0.16, -0.94, 5)}
        <Bloque c={c} l={l} t={ACERO} x={[-TX - 0.04, -TX]} y={[-0.86, -0.22]} z={[TZ0 + 0.1, 0.02]} luz={0.06} />
        <Raya c={c} d={[-1.14, -0.78, -0.42].map((z) => l.linea([[-TX - 0.04, -0.82, z], [-TX - 0.04, -0.26, z]])).join("")} ancho={1.6} luz={0.8} />
        <PanelTorre c={c} />
        <Raya c={c} d={[-0.36, 0.36].map((x) => l.linea([[x, SUELO + 0.1, TZ1], [x, CUB, TZ1]])).join("")} ancho={1.4} luz={0.35} />
        {/* boca, pared del fondo y sus cantos */}
        <path d={e.linea(e.circulo(RT, 0, 48), true)} fill={tono(MARINO, 0.02)} stroke={AZUL} strokeWidth="1.2" />
        <path d={l.linea(pared, true)} fill={tono(MARINO, 0.42)} stroke={AZUL} strokeWidth="1.2" strokeLinejoin="round" />
        <path d={l.linea(canto, true)} fill={tono(HIERRO, 0.95)} stroke={AZUL} strokeWidth="1.2" strokeLinejoin="round" />
        {/* aspas de atrás, reductor con su flecha y aspas de enfrente */}
        {aspas.filter((a) => a.cerca < 0).map((a) => <path key={a.d} d={a.d} fill={tono(HIERRO, 0.62)} stroke={AZUL} strokeWidth="1.1" strokeLinejoin="round" />)}
        <Bloque c={c} l={l} t={MARINO} x={[-0.7, 0.7]} y={[CUB - 0.02, CUB + 0.05]} z={[ZT - 0.13, ZT + 0.09]} />
        <Bloque c={c} l={l} t={ACERO} x={[-0.24, 0.24]} y={[CUB + 0.05, CUB + 0.36]} z={[ZT - 0.28, ZT + 0.24]} luz={0.08} />
        <Tubo c={c} id="t1" l={vista(to, [0, 0.18, 0])} t={HIERRO} r={0.05} de={ZT + 0.24} a={0.62} />
        <Tubo c={c} id="t2" l={e} t={HIERRO} r={0.08} de={0.36} a={0.44} cara={false} />
        <Tubo c={c} id="t3" l={e} t={ACERO} r={0.17} de={0.42} a={0.52} />
        {aspas.filter((a) => a.cerca >= 0).map((a) => <path key={a.d} d={a.d} fill={tono(HIERRO, 0.9)} stroke={AZUL} strokeWidth="1.1" strokeLinejoin="round" />)}
        <Motor {...MOTOR_T} c={c} id="tm" />
      </>
    );
  },
};

/* ---------- compresor ---------- */

const co: Ojo = { giro: 30, elevacion: 17, escala: 114, cx: 306, cy: 232 };
const CAB = { x: 0.98, y0: -1.18, y1: 1.14, z0: -1.95, z1: 1.55 };
const MOTOR_C = { o: co, en: [-0.32, -0.36, -0.36] as P3, r: 0.45, largo: 1.36, piso: -0.98, flecha: 0.3 };

/** Costado de la cabina, con sus persianas. */
const Costado = ({ c }: { c: Capa }) => {
  const l = vista(co);
  const { x, y0, y1, z1 } = CAB;
  return (
    <>
      <Caras c={c} l={l} t={ACERO} caras={[[[-x, y0, z1], [x, y0, z1], [x, y1, z1], [-x, y1, z1]]]} luz={0.02} />
      <Raya c={c} d={Array.from({ length: 6 }, (_, k) => l.linea([[-0.6, 0.62 - k * 0.12, z1], [0.6, 0.62 - k * 0.12, z1]])).join("")} ancho={5} luz={0.32} />
    </>
  );
};

const compresor: Equipo = {
  o: co,
  va: [...puntosMotor(MOTOR_C).reverse(), { en: [-0.32, 0.01, 0.12] }],
  k: 0.92,
  no: { en: [0, -0.4, CAB.z1], dir: [0, 0, 1] },
  letrero: [-30, 60],
  floja: (c) => <Costado c={c} />,
  cuerpo: (c) => {
    const l = vista(co);
    const { x, y0, y1, z0, z1 } = CAB;
    const [p0, p1, q0, q1] = [y0 + 0.2, y1 - 0.2, z0 + 0.14, 1.02];
    const marco = l.linea([[-x, y0, z0], [-x, y0, z1], [-x, y1, z1], [-x, y1, z0]], true) + l.linea([[-x, p0, q0], [-x, p1, q0], [-x, p1, q1], [-x, p0, q1]], true);
    const e = vista(co, [-0.32, -0.36, -0.18]);
    const f = vista(co, [0.16, -0.36, -0.18]);
    const tubo = parado(co, [0.1, 0, 0.44]);
    return (
      <>
        {sombra(co, y0 - 0.14, [-1.95, 1.6], 1.1)}
        <Bloque c={c} l={l} t={MARINO} x={[-x + 0.08, x - 0.08]} y={[y0 - 0.14, y0]} z={[z0 + 0.08, z1 - 0.08]} />
        {/* por dentro: fondo, piso y lo que se mide */}
        <path d={l.linea([[-x, p0, q0], [-x, p1, q0], [-x, p1, q1], [-x, p0, q1]], true)} fill={tono(MARINO, 0.02)} />
        <clipPath id="svcab">
          <path d={l.linea([[-x, p0, q0], [-x, p1, q0], [-x, p1, q1], [-x, p0, q1]], true)} />
        </clipPath>
        <g clipPath="url(#svcab)">
          <path d={l.linea([[x, p0, z0], [x, p0, z1], [x, y1, z1], [x, y1, z0]], true)} fill={tono(MARINO, 0.3)} />
          <path d={l.linea([[-x, p0, z0], [-x, p0, z1], [x, p0, z1], [x, p0, z0]], true)} fill={tono(MARINO, 0.55)} stroke={AZUL} strokeWidth="1.2" />
          <Motor {...MOTOR_C} c={c} id="c" />
          <Tubo c={c} id="c1" l={e} t={HIERRO} r={0.2} de={-0.02} a={0.14} />
          {/* unidad de tornillo: dos cuerpos y la tapa de sus rodamientos */}
          <Bloque c={c} l={l} t={MARINO} x={[-0.6, 0.45]} y={[p0, -0.6]} z={[0.2, 0.62]} />
          <Tubo c={c} id="c4" l={f} t={ACERO} r={0.32} de={0.42} a={0.94} />
          <Tubo c={c} id="c5" l={tubo} t={ACERO} r={0.13} de={-0.1} a={1} cara={false} />
          <Tubo c={c} id="c2" l={e} t={HIERRO} r={0.39} de={0.18} a={0.42} />
          <Tubo c={c} id="c3" l={e} t={ACERO} r={0.36} de={0.42} a={0.94} />
          <path d={[0.56, 0.68, 0.8].map((z) => vuelta(e, 0.36, z)).join("")} fill="none" stroke={AZUL} strokeWidth="2" opacity=".4" />
        </g>
        <path d={marco} fill={tono(ACERO, 0.66)} fillRule="evenodd" stroke={AZUL} strokeWidth="1.2" strokeLinejoin="round" />
        <Costado c={c} />
        <Bloque c={c} l={l} t={ACERO} x={[-x - 0.05, x + 0.05]} y={[y1, y1 + 0.1]} z={[z0 - 0.05, z1 + 0.05]} luz={0.06} />
        <Bloque c={c} l={l} t={MARINO} x={[-0.45, 0.45]} y={[y1 + 0.1, y1 + 0.2]} z={[-0.6, 0.5]} />
        {/* tablero del equipo */}
        <path d={l.linea([[-x, 0.28, 1.13], [-x, 0.28, 1.44], [-x, 0.66, 1.44], [-x, 0.66, 1.13]], true)} fill={AZUL} />
        <path d={l.linea([[-x, 0.44, 1.17], [-x, 0.44, 1.4], [-x, 0.61, 1.4], [-x, 0.61, 1.17]], true)} fill="#9cc4da" />
      </>
    );
  },
};

/* ---------- reductor ---------- */

const ro: Ojo = { giro: 30, elevacion: 17, escala: 136, cx: 300, cy: 240 };

/** Tapa de inspección: lámina atornillada, encima de la caja. */
const TapaInspeccion = ({ c }: { c: Capa }) => {
  const l = vista(ro);
  const tornillos = [-0.36, 0, 0.36].flatMap((z) => [-0.25, 0.25].map((x) => l.linea(parado(ro, [0, 0, 0]).circulo(0.028, 0, 10).map(([a, b]) => [x + a, 0.77, z - b] as P3), true))).join("");
  return (
    <>
      <Bloque c={c} l={l} t={HIERRO} x={[-0.36, 0.36]} y={[0.7, 0.77]} z={[-0.48, 0.48]} luz={0.05} />
      <path d={tornillos} fill={AZUL} />
    </>
  );
};

const reductor: Equipo = {
  o: ro,
  va: [{ en: [-0.8, -0.2, -0.66], dir: [-1, 0, 0] }, { en: [0.1, 0.42, 1.13] }],
  no: { en: [0, 0.77, 0] },
  letrero: [122, 6],
  floja: (c) => <TapaInspeccion c={c} />,
  cuerpo: (c) => {
    const l = vista(ro);
    const sale = vista(ro, [0.1, 0, 0]);
    const entra = vista(ro, [-0.36, 0, 0]);
    return (
      <>
        {sombra(ro, -1.14, [-1.5, 1.6], 1)}
        <Tubo c={c} id="r1" l={entra} t={ACERO} r={0.26} de={-1.92} a={-1.7} />
        <Tubo c={c} id="r2" l={entra} t={HIERRO} r={0.12} de={-1.7} a={-1.1} />
        <Tubo c={c} id="r3" l={entra} t={ACERO} r={0.3} de={-1.16} a={-1} />
        <Bloque c={c} l={l} t={HIERRO} x={[-0.96, 0.96]} y={[-1.14, -0.98]} z={[-1.12, 1.12]} luz={-0.04} />
        <Bloque c={c} l={l} t={ACERO} x={[-0.74, 0.74]} y={[-0.98, -0.06]} z={[-1, 1]} />
        {[-0.3, 0.06, 0.42].map((z) => (
          <Bloque key={z} c={c} l={l} t={ACERO} x={[-0.88, -0.74]} y={[-0.98, -0.06]} z={[z - 0.04, z + 0.04]} luz={0.06} />
        ))}
        {/* asientos de los rodamientos, junto a cada eje */}
        <Bloque c={c} l={l} t={ACERO} x={[-0.8, -0.74]} y={[-0.42, -0.06]} z={[-0.92, -0.42]} luz={0.12} />
        <Bloque c={c} l={l} t={ACERO} x={[-0.86, 0.86]} y={[-0.06, 0.06]} z={[-1.1, 1.1]} luz={0.1} />
        <path d={[-0.9, -0.54, -0.18, 0.18, 0.54, 0.9].map((z) => l.linea([[-0.86, -0.13, z], [-0.86, 0.13, z]])).join("")} stroke={AZUL} strokeWidth="5" strokeLinecap="round" />
        <Bloque c={c} l={l} t={ACERO} x={[-0.72, 0.72]} y={[0.06, 0.7]} z={[-0.98, 0.98]} luz={0.03} />
        <TapaInspeccion c={c} />
        <Tubo c={c} id="r4" l={vista(ro, [-0.5, 0, 0])} t={ACERO} r={0.2} de={1} a={1.12} />
        <Tubo c={c} id="r5" l={sale} t={ACERO} r={0.42} de={1} a={1.24} />
        <path d={barrenos(sale, 8, 0.34, 0.03, 1.24, 0.5)} fill={AZUL} opacity=".8" />
        <Tubo c={c} id="r6" l={sale} t={HIERRO} r={0.19} de={1.24} a={1.9} />
        <Raya c={c} d={l.linea([[0.01, 0.17, 1.42], [0.01, 0.17, 1.82]])} ancho={5} />
      </>
    );
  },
};

const EQUIPOS: Record<ClaveEquipo, Equipo> = { motor, bomba, ventilador, torre, compresor, reductor };

/* ---------- lo que se usa en la página ---------- */

/** Va una sola vez en la página, antes de los dibujos: aquí viven los seis cuerpos, o solo los que se pidan. */
export function SurtidoEquipos({ claves = CLAVES_EQUIPO }: { claves?: ClaveEquipo[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {claves.map((id) => (
          <g key={id} id={refDe(id)}>
            {EQUIPOS[id].cuerpo({ id: `sv${id[0]}` })}
          </g>
        ))}
      </defs>
    </svg>
  );
}

/** El equipo sin sensores, para su botón. */
export function IconoEquipo({ id, className = "h-auto w-full" }: { id: ClaveEquipo; className?: string }) {
  return (
    <svg viewBox={CUADRO_EQUIPO} className={className} aria-hidden="true">
      <use href={`#${refDe(id)}`} />
    </svg>
  );
}

/** Dónde queda en pantalla la punta de un sensor. */
const punta = (o: Ojo, p: Punto, k: number): [number, number] => {
  const [a, b, d] = p.dir ?? [0, 1, 0];
  return vista(o).xy([p.en[0] + a * 0.5 * k, p.en[1] + b * 0.5 * k, p.en[2] + d * 0.5 * k]);
};

interface EquipoProps {
  id: ClaveEquipo;
  /** Qué se ve, para lector de pantalla. */
  titulo?: string;
}

/** El equipo en grande. Con `data-lugar="no"` en un elemento de afuera, enseña dónde no va. */
export default function EquipoConSensores({ id, titulo }: EquipoProps) {
  const { o, va, no, floja, delante, letrero, k = 1 } = EQUIPOS[id];
  const c = { id: `sv${id[0]}g` };
  const [x, y] = punta(o, no, k);
  return (
    <svg viewBox={CUADRO_EQUIPO} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <use href={`#${refDe(id)}`} />
      <g className={css.soloVa}>
        {va.map((p, i) => (
          <g key={i} className={css.asienta} style={{ animationDelay: `${i * 0.12}s` }}>
            <Sensor c={c} id={`s${i}`} o={o} {...p} k={k} onda />
          </g>
        ))}
      </g>
      <g className={css.soloNo}>
        <g className={css.floja}>
          {floja({ id: `sv${id[0]}f` })}
          <Sensor c={c} id="no" o={o} {...no} k={k} apagado />
        </g>
        {delante?.({ id: `sv${id[0]}d` })}
        <g transform={`translate(${Math.min(518, Math.round(x + letrero[0]))} ${Math.round(y + letrero[1])})`}>
          <rect x="-76" y="-24" width="152" height="48" rx="4" fill="#fff" stroke={AZUL} strokeWidth="2" />
          <g transform="translate(-50 0) scale(.82)">
            <TrazoSello clase="mal" />
          </g>
          <text x="-26" y="9" fontSize="25" fontWeight="800" fill={AZUL}>Aquí no</text>
        </g>
      </g>
    </svg>
  );
}

/** Los lugares correctos y la vista de un equipo, para poner sensores en otro dibujo. */
export const sensoresDe = (id: ClaveEquipo) => ({ o: EQUIPOS[id].o, puntos: EQUIPOS[id].va });

/* ---------- el Ventilador 2, para la apertura ---------- */

/** Encuadre del Ventilador 2 con aire arriba para su señal. */
export const CUADRO_VENTILADOR = "0 -30 600 470";

/**
 * El Ventilador 2 con sus sensores. Con `data-falla="si"` afuera, se ve el
 * material pegado en el rodete y su sello. Necesita SurtidoEquipos en la página.
 */
export function VentiladorDos({ titulo }: { titulo?: string }) {
  const { o, va } = EQUIPOS.ventilador;
  const l = vista(o);
  const [x, y] = l.xy([0.1, 1.04, 0.02]);
  const c = { id: "svap" };
  return (
    <svg viewBox={CUADRO_VENTILADOR} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <use href={`#${refDe("ventilador")}`} />
      {va.map((p, i) => (
        <Sensor key={i} c={c} id={`s${i}`} o={o} {...p} />
      ))}
      <g className={css.oculto}>
        <path d={`M${x - 46} ${y + 8}c-5 -15 9 -23 20 -20 5 -13 24 -15 32 -5 13 -7 28 0 30 9 11 0 18 10 12 19 -8 9 -19 6 -25 4 -8 8 -20 5 -25 0 -9 7 -22 5 -26 -1 -8 4 -16 1 -18 -6z`} fill="#7a5a3a" stroke={AZUL} strokeWidth="1.6" />
        <path d={`M${x - 30} ${y - 2}q8 -8 18 -4M${x + 8} ${y - 6}q12 -7 22 2`} fill="none" stroke="#fff" strokeWidth="2.4" opacity=".4" strokeLinecap="round" />
        <g transform={`translate(${x} ${y - 56})`}>
          <path d="M0 18V40" stroke={NARANJA} strokeWidth="4" />
          <g transform="scale(1.25)">
            <TrazoSello clase="alarma" />
          </g>
        </g>
      </g>
    </svg>
  );
}
