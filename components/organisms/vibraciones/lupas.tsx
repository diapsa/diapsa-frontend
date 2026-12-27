import type { CSSProperties } from "react";
import { AZUL } from "../balanceo/solidos";
import { ALABES, BOLAS, DIENTES, JAULA, PISTA_EXTERNA } from "./espectros";
import { NARANJA, r1 } from "./piezas";
import css from "./vibraciones.module.css";

/**
 * Lo que no se ve por fuera, en corte y de frente. Cada lupa se dibuja en un
 * círculo de radio 100 centrado en el origen y lleva el mismo reloj que la
 * máquina: lo que golpea adentro es lo que se cuenta en la carátula.
 */

const RAD = Math.PI / 180;
const linea = { stroke: AZUL, strokeWidth: 2, strokeLinejoin: "round" } as const;
const polar = (r: number, g: number): [number, number] => [r1(r * Math.cos(g * RAD)), r1(r * Math.sin(g * RAD))];

/** Degradados de metal: van una vez por lupa, con su prefijo. */
function Metales({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}acero`} x1="0" y1="0" x2=".6" y2="1">
        <stop offset="0" stopColor="#eef6fb" />
        <stop offset=".5" stopColor="#b9d2e2" />
        <stop offset="1" stopColor="#5f8ba6" />
      </linearGradient>
      <linearGradient id={`${id}marino`} x1="0" y1="0" x2=".6" y2="1">
        <stop offset="0" stopColor="#8fb6cd" />
        <stop offset=".55" stopColor="#3f6f8c" />
        <stop offset="1" stopColor="#123c55" />
      </linearGradient>
      <radialGradient id={`${id}bola`} cx=".34" cy=".28" r=".8">
        <stop offset="0" stopColor="#fff" />
        <stop offset=".45" stopColor="#c6dae6" />
        <stop offset="1" stopColor="#4f7c98" />
      </radialGradient>
      <clipPath id={`${id}boca`}>
        <circle r="100" />
      </clipPath>
    </defs>
  );
}

/** Chispa del golpe. */
const Chispa = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 -20L5 -7 18 -10 9 0 18 10 5 7 0 20 -5 7 -18 10 -9 0 -18 -10 -5 -7z" fill="#fff" stroke="#c2410c" strokeWidth="3.4" strokeLinejoin="round" />
);

/** Rayos de un golpe: salen alrededor y dejan ver dónde pegó. `hacia` en grados. */
const Rayos = ({ x, y, hacia, r = 13, largo = 15 }: { x: number; y: number; hacia: number[]; r?: number; largo?: number }) => {
  const d = hacia.map((g) => `M${polar(r, g).join(" ")}L${polar(r + largo, g).join(" ")}`).join("");
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
      <path d={d} stroke="#fff" strokeWidth="10" />
      <path d={d} stroke="#c2410c" strokeWidth="5.5" />
    </g>
  );
};

/** Flecha girando, con su cuñero para que se note. */
const Eje = ({ id, r }: { id: string; r: number }) => (
  <g className={css.gira} style={{ "--dura": 1 } as CSSProperties}>
    <circle r={r} fill={`url(#${id}acero)`} {...linea} />
    <path d={`M-6 ${-r}V${-r + 11}H6V${-r}`} fill={AZUL} />
    <circle r="3.4" fill={AZUL} />
  </g>
);

/* ---------- rodamiento ---------- */

/**
 * Nueve bolas y un daño en la pista de afuera. El juego de bolas avanza 0.4
 * vueltas por cada vuelta de la flecha: pasan 3.6 bolas por el daño.
 */
export function LupaRodamiento({ id }: { id: string }) {
  const [ext, pista, paso, bola, int] = [94, 78, 62, 12.4, 48];
  const n = 360 / BOLAS;
  /* el daño, abajo, en la zona de carga */
  const [m0, m1, m2] = [polar(pista - 1, 84), polar(pista + 9, 90), polar(pista - 1, 96)];
  return (
    <>
      <Metales id={id} />
      <circle r="100" fill="#dbe9f2" />
      <g>
        <path d={`M${ext} 0A${ext} ${ext} 0 1 1 ${-ext} 0A${ext} ${ext} 0 1 1 ${ext} 0zM${pista} 0A${pista} ${pista} 0 1 0 ${-pista} 0A${pista} ${pista} 0 1 0 ${pista} 0z`} fill={`url(#${id}acero)`} fillRule="evenodd" {...linea} />
        <circle r={pista} fill="#0d3247" />
        <path className={css.falla} d={`M${m0}L${m1}L${m2}z`} fill={NARANJA} stroke="#c2410c" strokeWidth="2.6" strokeLinejoin="round" />
        {/* arranca con una bola justo en el daño */}
        <g className={css.gira} style={{ "--dura": r1(1 / JAULA) } as CSSProperties}>
          <circle r={paso} fill="none" stroke="#6d93aa" strokeWidth="5" />
          {Array.from({ length: BOLAS }, (_, k) => {
            const [x, y] = polar(paso, 90 + k * n);
            return <circle key={k} cx={x} cy={y} r={bola + 1.6} fill={`url(#${id}bola)`} {...linea} strokeWidth="1.8" />;
          })}
        </g>
        <circle r={int} fill={`url(#${id}acero)`} {...linea} />
        <Eje id={id} r={33} />
        <g className={`${css.destella} ${css.falla}`} style={{ "--cada": Math.round((1 / PISTA_EXTERNA) * 1e4) / 1e4 } as CSSProperties}>
          <Rayos x={0} y={pista - 4} hacia={[-28, 0, 180, 208]} r={18} largo={15} />
        </g>
      </g>
    </>
  );
}

/* ---------- holgura ---------- */

/** La flecha con juego dentro de su alojamiento: brinca y golpea sin orden. */
export function LupaHolgura({ id }: { id: string }) {
  return (
    <>
      <Metales id={id} />
      <circle r="100" fill="#dbe9f2" />
      <path clipPath={`url(#${id}boca)`} d="M-100 100V46H-78L-70 -10A72 72 0 0 1 70 -10L78 46H100V100z" fill={`url(#${id}acero)`} {...linea} />
      <circle r="55" fill="#0d3247" {...linea} />
      {/* el hueco que no debería existir */}
      <circle className={css.falla} r="52" fill="none" stroke={NARANJA} strokeWidth="4" strokeDasharray="7 6" />
      <g className={css.brinca}>
        {/* en la sana la flecha llena su alojamiento */}
        <g transform="translate(0 13)" className={css.ajusta}>
          <Eje id={id} r={41} />
        </g>
      </g>
      <g className={`${css.destella} ${css.falla}`} style={{ "--cada": 0.47 } as CSSProperties}>
        <Chispa x={-34} y={48} />
      </g>
      <g className={`${css.destella} ${css.falla}`} style={{ "--cada": 0.8, "--desfase": -0.33 } as CSSProperties}>
        <Chispa x={38} y={44} k={0.85} />
      </g>
    </>
  );
}

/* ---------- engranes ---------- */

const MODULO = 9.6;

/** Contorno de una rueda de `n` dientes. El diente 0 apunta a la derecha. */
function rueda(n: number): string {
  const p = (n * MODULO) / 2;
  const [alto, pie] = [p + MODULO * 0.95, p - MODULO * 1.15];
  const g = 360 / n;
  return `M${Array.from({ length: n }, (_, k) => {
    const c = k * g;
    return [polar(pie, c - g * 0.35), polar(p, c - g * 0.25), polar(alto, c - g * 0.12), polar(alto, c + g * 0.12), polar(p, c + g * 0.25), polar(pie, c + g * 0.35)].join("L");
  }).join("L")}z`;
}

/** El piñón de 13 dientes, con uno gastado, contra su corona. */
export function LupaEngranes({ id }: { id: string }) {
  const corona = 31;
  const [rp, rc] = [(DIENTES * MODULO) / 2, (corona * MODULO) / 2];
  const cx = -24;
  const g = 360 / DIENTES;
  const gastado = [polar(rp - MODULO * 1.05, -g * 0.34), polar(rp, -g * 0.25), polar(rp + MODULO * 0.95, -g * 0.12), polar(rp + MODULO * 0.95, g * 0.12), polar(rp, g * 0.25), polar(rp - MODULO * 1.05, g * 0.34)].join("L");
  return (
    <>
      <Metales id={id} />
      <circle r="100" fill="#dbe9f2" />
      <g clipPath={`url(#${id}boca)`}>
        {/* la corona arranca con un hueco frente al diente gastado */}
        <g transform={`translate(${r1(cx + rp + rc)} 0)`}>
          <g className={css.giraAlReves} style={{ "--dura": Math.round((corona / DIENTES) * 1e4) / 1e4 } as CSSProperties}>
            <path d={rueda(corona)} transform={`rotate(${180 + 180 / corona})`} fill={`url(#${id}acero)`} {...linea} />
            <circle r={rc - 26} fill="none" stroke={AZUL} strokeWidth="1.6" opacity=".5" />
          </g>
        </g>
        <g transform={`translate(${cx} 0)`}>
          <g className={css.gira} style={{ "--dura": 1 } as CSSProperties}>
            <path d={rueda(DIENTES)} fill={`url(#${id}marino)`} {...linea} />
            {/* no arranca en el contacto: así se ve cuál es */}
            <path className={css.falla} d={`M${gastado}z`} transform={`rotate(${r1(-2 * g)})`} fill={NARANJA} {...linea} />
            <circle r="26" fill={`url(#${id}acero)`} {...linea} />
            <path d="M-5 -26V-17H5V-26" fill={AZUL} />
          </g>
        </g>
        <g className={`${css.destella} ${css.falla}`} style={{ "--cada": Math.round(1e4 / DIENTES) / 1e4 } as CSSProperties}>
          <Rayos x={r1(cx + rp)} y={0} hacia={[-90, 90]} r={15} largo={9} />
        </g>
      </g>
    </>
  );
}

/* ---------- cavitación ---------- */

/** Burbujas que revientan contra los álabes del impulsor. Sin ritmo. */
export function LupaCavitacion({ id }: { id: string }) {
  const alabe = (k: number) => {
    const p = (t: number, d: number) => polar(28 + 62 * t, k * (360 / ALABES) + 74 * t + d);
    const ts = [0, 0.2, 0.4, 0.6, 0.8, 1];
    return `M${[...ts.map((t) => p(t, 7 - 3 * t)), ...[...ts].reverse().map((t) => p(t, -7 + 3 * t))].join("L")}z`;
  };
  const burbujas = Array.from({ length: 13 }, (_, k) => {
    const [x, y] = polar(42 + ((k * 23) % 44), (k * 137.5) % 360);
    return { x, y, r: 4.5 + ((k * 7) % 5), dura: `${(0.7 + ((k * 13) % 7) * 0.12).toFixed(2)}s`, desde: `${(-((k * 29) % 17) * 0.11).toFixed(2)}s` };
  });
  return (
    <>
      <Metales id={id} />
      <circle r="100" fill="#0f4a69" />
      <g clipPath={`url(#${id}boca)`}>
        <g className={css.gira} style={{ "--dura": 1 } as CSSProperties}>
          <circle r="94" fill={`url(#${id}marino)`} {...linea} />
          {Array.from({ length: ALABES }, (_, k) => <path key={k} d={alabe(k)} fill={`url(#${id}acero)`} {...linea} />)}
          <circle r="27" fill={`url(#${id}acero)`} {...linea} />
          <path d="M-5 -14V-6H5V-14" fill={AZUL} />
        </g>
        {burbujas.map((b, k) => {
          const reloj = { "--dura": b.dura, "--desde": b.desde } as CSSProperties;
          return (
            <g key={k} className={css.falla} transform={`translate(${b.x} ${b.y})`} style={reloj}>
              <circle className={css.burbuja} r={b.r} fill="#e9f7ff" stroke="#fff" strokeWidth="1.6" fillOpacity=".85" />
              {k % 3 === 0 && (
                <g className={css.revienta}>
                  <Chispa x={0} y={0} k={0.62} />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </>
  );
}

export const LUPAS = { holgura: LupaHolgura, rodamiento: LupaRodamiento, engranes: LupaEngranes, cavitacion: LupaCavitacion };
