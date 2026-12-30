import type { ReactNode } from "react";
import type { ClaveIntegral, EstadoIntegral, MaquinaIntegral, TecnicaIntegral } from "@/types/servicio";
import type { P3, Tono } from "../refaccion/impulsor";
import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA, rayas, vista } from "../balanceo/solidos";
import { BOMBA, SurtidoEquipos, sensoresDe } from "../sensores/equipos";
import { TrazoSello } from "../sensores/sellos";
import { Bloque, Tubo, type Capa } from "../termicas/trazos";
import { MARCA } from "./signos";
import css from "./integral.module.css";

/**
 * Las máquinas de la mesa. El cuerpo se define una vez y se toma con <use> en
 * la pestaña, en cada papel y en la hoja; aquí se calculan, en el servidor, la
 * marca de cada técnica y la máquina ya con su pieza señalada.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;
const C: Capa = { id: "in" };
/** La máquina ya junta lleva sus propios degradados. */
const J: Capa = { id: "ij" };
const LATON: Tono = { sombra: [120, 84, 22], claro: [242, 210, 136] };
const CALIENTE: Tono = { sombra: [206, 98, 0], claro: [255, 206, 112] };

/* ---------- las marcas de cada técnica ---------- */

/** Halo blanco para que la marca se lea sobre la máquina. */
const doble = (d: string, color: string, ancho: number) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="#fff" strokeWidth={ancho + 9} />
    <path d={d} stroke={color} strokeWidth={ancho} />
  </g>
);

const Zigzag = ({ en: [x, y], color, k = 1 }: { en: [number, number]; color: string; k?: number }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${k})`}>{doble("M-66 0H-46L-34 -24L-18 34L0 -46L18 38L34 -20L44 0H66", color, 10)}</g>
);

const Ondas = ({ en: [x, y], color, k = 1 }: { en: [number, number]; color: string; k?: number }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${k})`}>
    {doble("M22 -20A30 30 0 0 1 22 20M40 -34A52 52 0 0 1 40 34M-22 -20A30 30 0 0 0 -22 20M-40 -34A52 52 0 0 0 -40 34", color, 10)}
    <circle r="11" fill={color} stroke="#fff" strokeWidth="5" />
  </g>
);

const Calor = ({ en: [x, y], rx, ry }: { en: [number, number]; rx: number; ry: number }) => (
  <>
    <radialGradient id="in-calor">
      <stop offset="0" stopColor="#ffe45c" />
      <stop offset=".34" stopColor="#ffb01f" stopOpacity=".95" />
      <stop offset=".68" stopColor="#fc7a01" stopOpacity=".62" />
      <stop offset="1" stopColor="#fc7a01" stopOpacity="0" />
    </radialGradient>
    <ellipse cx={r1(x)} cy={r1(y)} rx={rx} ry={ry} fill="url(#in-calor)" />
  </>
);

const Gota = ({ en: [x, y], k = 1 }: { en: [number, number]; k?: number }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${k})`} strokeLinejoin="round">
    <path d="M0 -36C20 -8 32 6 32 24A32 32 0 0 1 -32 24C-32 6 -20 -8 0 -36Z" fill="#fff" stroke="#fff" strokeWidth="16" />
    <path d="M0 -36C20 -8 32 6 32 24A32 32 0 0 1 -32 24C-32 6 -20 -8 0 -36Z" fill={NARANJA} stroke={AZUL} strokeWidth="4" />
    <path d="M-17 23A18 18 0 0 0 -3 40" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
  </g>
);

/* ---------- la bomba ---------- */

const lb = vista(BOMBA.o);
/** Donde se juntan los dos ejes. */
const COPLE: P3 = [0, 0, -0.09];
const CAJA: P3 = [0, 0.04, 0.5];
const [cx, cy] = lb.xy(COPLE);
/** Cuánto se inclina el motor en el dibujo: exagerado, para que se note. */
const CHUECO = `rotate(5.5 ${r1(cx)} ${r1(cy)})`;

const eje = (de: number, a: number, color: string) => {
  const d = lb.linea([[0, 0, de], [0, 0, a]]);
  return (
    <>
      <path d={d} stroke="#fff" strokeWidth="8" />
      <path d={d} stroke={color} strokeWidth="4" strokeDasharray="13 7" />
    </>
  );
};

/** Las dos mitades del cople: la del motor sale inclinada con él. */
const Cople = ({ id, t }: { id: string; t: Tono }) => (
  <>
    <g transform={CHUECO}>
      <Tubo c={J} id={`${id}1`} l={lb} t={t} r={0.16} de={-0.44} a={-0.36} grueso={1.6} />
      <Tubo c={J} id={`${id}2`} l={lb} t={t} r={0.27} de={-0.36} a={-0.14} grueso={1.6} />
    </g>
    <Tubo c={J} id={`${id}3`} l={lb} t={MARINO} r={0.2} de={-0.13} a={-0.05} />
    <Tubo c={J} id={`${id}4`} l={lb} t={t} r={0.27} de={-0.04} a={0.18} grueso={1.6} />
    <Tubo c={J} id={`${id}5`} l={lb} t={t} r={0.16} de={0.18} a={0.4} grueso={1.6} />
  </>
);

/** El motor inclinado, la guarda transparente y el cople a la vista, que se enciende al caerle las marcas. */
function BombaJunta() {
  const [px, py] = lb.xy([0, 0.34, 0.48]);
  return (
    <>
      {BOMBA.base(J)}
      <g transform={CHUECO}>
        {BOMBA.motor(J)}
      </g>
      {BOMBA.soporte(J)}
      <Cople id="f" t={ACERO} />
      <g className={css.pinta}>
        <Cople id="k" t={CALIENTE} />
      </g>
      {/* la guarda, como si fuera de vidrio */}
      <path d={lb.pared(0.36, 0.36, -0.46, 0.26, 40)} fill="#fff" fillOpacity=".2" stroke={AZUL} strokeWidth="1.8" strokeDasharray="6 5" />
      <path d={lb.linea(lb.circulo(0.36, 0.26, 40), true)} fill="none" stroke={AZUL} strokeWidth="1.8" strokeDasharray="6 5" />
      {BOMBA.bomba(J)}
      <g className={css.ejes} fill="none">
        {eje(-2.75, 2.75, AZUL)}
        <g transform={CHUECO}>{eje(-2.75, 1.5, NARANJA)}</g>
      </g>
      {/* el rodamiento está bien */}
      <g className={css.palomita} transform={`translate(${r1(px + 6)} ${r1(py - 34)})`}>
        <path d="M0 14V36" stroke={AZUL} strokeWidth="3.4" />
        <g transform="scale(1.2)">
          <TrazoSello clase="bien" />
        </g>
      </g>
    </>
  );
}

/* ---------- el reductor ---------- */

const or = sensoresDe("reductor").o;
const lr = vista(or);
/** Toma de muestra, a media altura del aceite y lejos del fondo. */
const TOMA: P3 = [-0.5, -0.52, 1];

/** Rueda de engranes por dentro: cuerpo, dientes y su orilla punteada, porque todavía no se sabe si es ella. */
function Rueda({ id, en: [x, y], r, de, a, dientes }: { id: string; en: [number, number]; r: number; de: number; a: number; dientes: number }) {
  const l = vista(or, [x, y, 0]);
  return (
    <>
      <Tubo c={J} id={id} l={l} t={HIERRO} r={r} de={de} a={a} cara={0.62} />
      <path d={rayas(l, dientes, r, de, a, 0.34)} stroke={AZUL} strokeWidth="2.6" opacity=".6" />
      <Duda l={l} r={r} de={de} a={a} />
    </>
  );
}

const Duda = ({ l, r, de, a }: { l: ReturnType<typeof vista>; r: number; de: number; a: number }) => (
  <g fill="none" stroke={NARANJA} strokeWidth="2.8" strokeDasharray="6 4.4">
    <path d={l.pared(r, r, de, a, 40)} />
    <path d={l.linea(l.circulo(r, a, 40), true)} />
  </g>
);

const Flecha = ({ id, en: [x, y], r }: { id: string; en: [number, number]; r: number }) => {
  const l = vista(or, [x, y, 0]);
  return (
    <>
      <Tubo c={J} id={`${id}f`} l={l} t={HIERRO} r={r} de={-0.95} a={0.95} />
      {[-0.8, 0.64].map((z, i) => (
        <g key={z}>
          <Tubo c={J} id={`${id}b${i}`} l={l} t={ACERO} r={r * 1.95} de={z - 0.07} a={z + 0.07} />
          <Duda l={l} r={r * 1.95} de={z - 0.07} a={z + 0.07} />
        </g>
      ))}
    </>
  );
};

/** El costado abierto: se ven sus engranes y sus rodamientos. */
function ReductorJunto() {
  const X = -0.76;
  const [z0, z1, y0, y1, q] = [-0.86, 0.86, -0.86, 0.58, 0.12];
  const boca: P3[] = [[X, y0, z0 + q], [X, y0 + q, z0], [X, y1 - q, z0], [X, y1, z0 + q], [X, y1, z1 - q], [X, y1 - q, z1], [X, y0 + q, z1], [X, y0, z1 - q]];
  const d = lr.linea(boca, true);
  const [qx, qy] = lr.xy([-0.8, 0.98, 0.86]);
  /* entrada, intermedia y salida, cada una con sus ruedas engranadas */
  const [ent, med, sal]: [number, number][] = [[-0.36, 0], [-0.2, -0.5], [0.1, 0]];
  return (
    <>
      <use href="#in-reductor" />
      <g className={css.abre}>
        <clipPath id="in-boca">
          <path d={d} />
        </clipPath>
        <g clipPath="url(#in-boca)">
          <path d={d} fill={tono(MARINO, 0.06)} />
          <path d={lr.linea([[0.7, -0.92, -1], [0.7, -0.92, 1], [0.7, 0.7, 1], [0.7, 0.7, -1]], true)} fill={tono(MARINO, 0.24)} />
          <path d={lr.linea([[-0.74, -0.9, -1], [-0.74, -0.9, 1], [0.7, -0.9, 1], [0.7, -0.9, -1]], true)} fill={tono(MARINO, 0.42)} />
          <Flecha id="s" en={sal} r={0.1} />
          <Rueda id="s1" en={sal} r={0.42} de={-0.02} a={0.28} dientes={34} />
          <Flecha id="m" en={med} r={0.085} />
          <Rueda id="m1" en={med} r={0.36} de={-0.6} a={-0.34} dientes={30} />
          <Rueda id="m2" en={med} r={0.165} de={-0.04} a={0.3} dientes={14} />
          <Flecha id="e" en={ent} r={0.085} />
          <Rueda id="e1" en={ent} r={0.165} de={-0.64} a={-0.3} dientes={14} />
        </g>
        <path d={d} fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={AZUL} strokeWidth="2.6" strokeLinejoin="round" />
      </g>
      <g className={css.palomita} transform={`translate(${r1(qx)} ${r1(qy)})`}>
        <circle r="34" fill="#fff" stroke={NARANJA} strokeWidth="6" />
        <path d="M-10.6 -8.6A11 11 0 1 1 2.6 2.2Q0 3.4 0 7.4M0 17.4V17.6" fill="none" stroke={AZUL} strokeWidth="6.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

/* ---------- el motor, sobre su foto ---------- */

/** Los dos rodamientos en la foto: el del lado de la flecha y el del ventilador. */
const RODAMIENTOS: [number, number][] = [[442, 392], [846, 470]];

const MotorJunto = () => (
  <g className={css.pinta} fill="none">
    {RODAMIENTOS.map(([x, y]) => (
      <g key={x}>
        <ellipse cx={x} cy={y} rx="46" ry="74" stroke="#fff" strokeWidth="17" />
        <ellipse cx={x} cy={y} rx="46" ry="74" stroke={NARANJA} strokeWidth="10" />
      </g>
    ))}
  </g>
);

/* ---------- lo que se usa en la página ---------- */

export interface Dibujo {
  /** Solo las técnicas que marcan algo: si el reporte salió bien, la máquina sale limpia. */
  marca: Partial<Record<TecnicaIntegral, ReactNode>>;
  /** El cuerpo ya abierto y con su pieza señalada. */
  junto: ReactNode;
}

export function dibujosDe(maquinas: MaquinaIntegral[]): Record<ClaveIntegral, Dibujo> {
  const color = (id: ClaveIntegral, t: TecnicaIntegral) => MARCA[maquinas.find((m) => m.id === id)?.reportes.find((r) => r.tecnica === t)?.estado as EstadoIntegral];
  const [tx, ty] = lr.xy(TOMA);
  return {
    bomba: {
      marca: {
        vibraciones: <Zigzag en={lb.xy(CAJA)} color={color("bomba", "vibraciones")} />,
        termografia: <Calor en={[cx, cy]} rx={92} ry={84} />,
      },
      junto: <BombaJunta />,
    },
    reductor: { marca: { aceite: <Gota en={[tx, ty + 6]} /> }, junto: <ReductorJunto /> },
    motor: {
      marca: {
        ultrasonido: RODAMIENTOS.map((p) => <Ondas key={p[0]} en={p} k={1.25} color={color("motor", "ultrasonido")} />),
        vibraciones: <Zigzag en={[640, 350]} k={1.9} color={color("motor", "vibraciones")} />,
      },
      junto: <MotorJunto />,
    },
  };
}

/** Va una sola vez en la página, antes de los dibujos. */
export function Surtido() {
  const l = vista(or);
  const toma = vista(or, [TOMA[0], TOMA[1], 0]);
  return (
    <>
      <SurtidoEquipos claves={["reductor"]} />
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <g id="in-bomba">
            {BOMBA.base(C)}
            {BOMBA.motor(C)}
            {BOMBA.soporte(C)}
            {BOMBA.guarda(C)}
            {BOMBA.bomba(C)}
          </g>
          <g id="in-reductor">
            <use href="#sv-equipo-reductor" />
            {/* toma de muestra: niple, llave y boca hacia abajo */}
            <Tubo c={C} id="t1" l={toma} t={ACERO} r={0.055} de={1} a={1.1} />
            <Bloque c={C} l={l} t={LATON} x={[TOMA[0] - 0.07, TOMA[0] + 0.07]} y={[TOMA[1] - 0.12, TOMA[1] + 0.07]} z={[1.08, 1.2]} />
            <Bloque c={C} l={l} t={MARINO} x={[TOMA[0] - 0.12, TOMA[0] + 0.12]} y={[TOMA[1] + 0.07, TOMA[1] + 0.11]} z={[1.11, 1.17]} />
          </g>
        </defs>
      </svg>
    </>
  );
}
