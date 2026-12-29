import type { CSSProperties } from "react";
import { tono, type P3, type Tono } from "../refaccion/impulsor";
import { AZUL, HIERRO } from "../balanceo/solidos";
import { Bloque, Caras } from "../termicas/trazos";
import { BOQUILLAS, Pieza, Sensor, capa, l } from "./transformador";
import css from "./acusticos.module.css";

/**
 * Una planta que cuelga de un solo transformador. A su lado, el lugar donde
 * iría otro. Afuera, data-planta dice qué pasó: "para" apaga el transformador
 * y las ventanas, una por una; "sigue" enciende el respaldo y la planta no se
 * entera. Se calcula en el servidor.
 */

const r1 = (v: number) => Math.round(v * 10) / 10;
const LAMINA: Tono = { sombra: [16, 62, 90], claro: [150, 190, 214] };
const LOSA: Tono = { sombra: [38, 78, 102], claro: [120, 158, 182] };

/** Tamaño del transformador junto a la nave, y dónde se para cada uno. */
const T = 0.62;
const LUGARES: Record<"uno" | "otro", P3> = { uno: [-0.5, 0, -1.95], otro: [-0.5, 0, 1.15] };

/** La nave: cuatro dientes en el techo. */
const [X0, X1, ALTO, DIENTE] = [1.5, 3.3, 1.95, 0.62];
const [Z0, ANCHO] = [-3.7, 1.72];
const CUATRO = [0, 1, 2, 3];

const plano = (pts: P3[]) => l.linea(pts, true);
/** Rectángulo en el muro del frente. */
const muro = ([y0, y1]: number[], [z0, z1]: number[]) => plano([[X0, y0, z0], [X0, y0, z1], [X0, y1, z1], [X0, y1, z0]]);

function Nave() {
  const c = capa("n");
  const fin = Z0 + ANCHO * 4;
  return (
    <>
      <Bloque c={c} l={l} t={LAMINA} x={[X0, X1]} y={[0, ALTO]} z={[Z0, fin]} luz={-0.12} />
      {CUATRO.map((k) => {
        const [a, b] = [Z0 + k * ANCHO, Z0 + (k + 1) * ANCHO];
        const [y, z] = [ALTO, ALTO + DIENTE];
        return (
          <g key={k}>
            <Caras c={c} l={l} t={LAMINA} luz={-0.06} caras={[
              [[X0, y, a], [X0, z, b], [X1, z, b], [X1, y, a]],
              [[X0, y, a], [X0, y, b], [X0, z, b]],
              [[X0, y, b], [X1, y, b], [X1, z, b], [X0, z, b]],
            ]} />
            <Luz k={k * 2 + 1} d={plano([[X0 + 0.12, y + 0.1, b], [X1 - 0.12, y + 0.1, b], [X1 - 0.12, z - 0.1, b], [X0 + 0.12, z - 0.1, b]])} />
          </g>
        );
      })}
      {/* dos hileras de ventanas y el portón */}
      {CUATRO.flatMap((k) => [0, 1].map((m) => {
        const z = Z0 + k * ANCHO + 0.2 + m * 0.74;
        const n = k * 2 + m;
        return (
          <g key={n}>
            <Luz k={n} d={muro([1.12, 1.68], [z, z + 0.58])} />
            {n < 6 && <Luz k={n + 1} d={muro([0.34, 0.78], [z, z + 0.58])} />}
            <path d={l.linea([[X0, 1.12, z + 0.29], [X0, 1.68, z + 0.29]]) + l.linea([[X0, 1.4, z], [X0, 1.4, z + 0.58]])} stroke={AZUL} strokeWidth="2" />
          </g>
        );
      }))}
      <path d={muro([0, 0.92], [Z0 + 3 * ANCHO + 0.24, Z0 + 4 * ANCHO - 0.26])} fill={tono(LAMINA, 0.16)} stroke={AZUL} strokeWidth="1.4" />
      <Luz k={8} d={muro([0, 0.5], [Z0 + 3 * ANCHO + 0.3, Z0 + 4 * ANCHO - 0.32])} />
    </>
  );
}

/** Ventana encendida. La oscura está debajo, para que al apagarse no quede un hueco. */
const Luz = ({ k, d }: { k: number; d: string }) => (
  <>
    <path d={d} fill="#06202f" stroke={AZUL} strokeWidth="1.6" />
    <path className={css.luz} style={{ "--k": k } as CSSProperties} d={d} fill="url(#au-luz)" stroke={AZUL} strokeWidth="1.6" />
  </>
);

/** De cada boquilla al muro, con su caída. */
function Cables({ de }: { de: keyof typeof LUGARES }) {
  const c = capa(`c${de}`);
  const [x, , z] = LUGARES[de];
  const tramos = BOQUILLAS.map(([bx, by, bz]) => [l.xy([x + bx * T, by * T, z + bz * T]), l.xy([X0 - 0.16, 1.86, z + bz * T])] as const);
  return (
    <>
      {BOQUILLAS.map(([, , bz], k) => <Bloque key={k} c={c} l={l} t={HIERRO} x={[X0 - 0.16, X0]} y={[1.8, 1.92]} z={[z + bz * T - 0.05, z + bz * T + 0.05]} />)}
      <path className={css.cable} fill="none" strokeWidth="4.5" strokeLinecap="round" d={tramos.map(([[a, b], [e, f]]) => `M${r1(a)} ${r1(b)}Q${r1((a + e) / 2)} ${r1((b + f) / 2 + 34)} ${r1(e)} ${r1(f)}`).join("")} />
    </>
  );
}

function Losa({ en: [x, , z], id }: { en: P3; id: string }) {
  return <Bloque c={capa(id)} l={l} t={LOSA} x={[x - 0.66, x + 0.6]} y={[-0.1, 0]} z={[z - 0.88, z + 0.9]} />;
}

const mueve = (p: P3) => { const [a, b] = l.xy(p); return `translate(${r1(a)} ${r1(b)})`; };
const [VX, VY, VW, VH] = [-372, -512, 926, 616];

/** `lugar`: lo que se lee sobre la losa vacía. */
export default function Planta({ titulo, lugar, rotulo }: { titulo: string; lugar: { falta: string; no: string }; rotulo: string }) {
  const { uno, otro } = LUGARES;
  const [sx, sy] = l.xy([otro[0], 0.62, otro[2]]);
  const hueco = (y: number): P3[] => [[otro[0] - 0.5, y, otro[2] - 0.76], [otro[0] - 0.5, y, otro[2] + 0.76], [otro[0] + 0.42, y, otro[2] + 0.76], [otro[0] + 0.42, y, otro[2] - 0.76]];
  return (
    <div className="relative">
      <svg viewBox={`${VX} ${VY} ${VW} ${VH}`} className="block h-auto w-full" role="img" aria-label={titulo}>
        <defs>
          <Pieza id="au-t" />
          <linearGradient id="au-luz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe3a8" />
            <stop offset="1" stopColor="#fc9f01" />
          </linearGradient>
        </defs>
        <path d={plano([[-1.5, -0.1, -4.1], [-1.5, -0.1, 3.7], [3.7, -0.1, 3.7], [3.7, -0.1, -4.1]])} fill="#00192a" opacity=".75" />
        <Nave />
        <Losa en={uno} id="l1" />
        <Losa en={otro} id="l2" />
        <g className={css.uno}>
          <g transform={`${mueve(uno)} scale(${T})`}>
            <use href="#au-t" />
            <Sensor />
          </g>
          <Cables de="uno" />
        </g>
        {/* el lugar vacío: solo su contorno */}
        <g className={css.hueco} fill="none" stroke="#fff" strokeWidth="3.4" strokeDasharray="9 8" strokeLinejoin="round">
          <path d={plano(hueco(0)) + plano(hueco(1.24))} />
          <path d={hueco(0).map(([x, , z]) => l.linea([[x, 0, z], [x, 1.24, z]])).join("")} />
        </g>
        <g className={css.otro}>
          <g transform={`${mueve(otro)} scale(${T})`}><use href="#au-t" /></g>
          <Cables de="otro" />
        </g>
      </svg>
      <p aria-hidden="true" className={`${css.letrero} absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-white px-2 py-1 text-sm font-extrabold leading-none text-primary lg:text-base lg:leading-none`} style={{ left: `${((sx - VX) / VW) * 100}%`, top: `${((sy - VY) / VH) * 100}%` }}>
        <span className={css.falta}>{lugar.falta}</span>
        <span className={css.no}>{lugar.no}</span>
      </p>
      <p className="absolute bottom-0 right-0 text-sm leading-none text-white/80 max-lg:right-2">{rotulo}</p>
    </div>
  );
}
