import type { ReactNode } from "react";
import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, barrenos, rayas, vista, type Ojo } from "../balanceo/solidos";
import { alFondo, parado } from "../termicas/trazos";
import { Cable, Caja, Cil, Linea, Mancha, type Piel } from "./solidos";
import { Anillo, Calor, Fondo, Une, Visor } from "./camara";
import { FASES, gris } from "./paleta";
import Interruptor, { CONEXION } from "./interruptor";

/**
 * Los seis equipos que se pueden elegir. En todos hay dos piezas iguales y la
 * cámara las ve juntas: la del anillo naranja es la rara, aunque a veces lo
 * raro sea que esté fría. Son dibujos: sus temperaturas no se leen.
 */

export const EQUIPOS = ["tablero", "subestacion", "transformador", "motor", "horno", "trampa"] as const;
export type ClaveEquipo = (typeof EQUIPOS)[number];
export const CUADRO_EQUIPO = "0 0 560 440";

type Punto = [number, number];
interface Dibujo {
  pinta: (p: Piel) => ReactNode;
  /** Lo que alcanza la cámara: x, y, ancho y alto. */
  cuadro: [number, number, number, number];
  este: Punto;
  gemelo: Punto;
  r: number;
  ry?: number;
  /** De qué lado va el letrero de la rara; el del gemelo siempre va abajo. */
  lado?: "arriba" | "abajo";
  escala: { piso: number; tope: number };
}

const cuadrado = (l: ReturnType<typeof vista>, x: number, [y0, y1]: [number, number], [z0, z1]: [number, number]) => l.linea([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], true);

/** Pared y piso claros detrás del equipo. */
function Cuarto({ p, o, x, piso, T = 30 }: { p: Piel; o: Ojo; x: number; piso: number; T?: number }) {
  const l = vista(o);
  if (p.calor) return <Fondo T={T} w={560} h={440} />;
  return (
    <>
      <rect width="560" height="440" fill="#e8f1f8" />
      <path d={l.linea([[x, piso, -9], [x, piso, 9], [-9, piso, 9], [-9, piso, -9]], true)} fill="#d0dfe9" />
    </>
  );
}

/* ---------- subestación ---------- */

const OS: Ojo = { giro: 24, elevacion: 5, escala: 96, cx: 282, cy: 330 };
const POSTES = [-1.36, 1.36];
const PUNTA = 1.72;

/** Aislador de porcelana con su conector arriba. */
function Poste({ p, z, caliente }: { p: Piel; z: number; caliente: boolean }) {
  const l = parado(OS, [0, 0, z]);
  const g = vista(OS, [0, 0, z]);
  const n = 11;
  const id = caliente ? "c" : "f";
  const T = caliente ? 72 : 43;
  return (
    <>
      <Cil p={p} id={`${id}b`} l={l} t={HIERRO} T={33} r={0.34} de={-0.74} a={-0.62} />
      <Cil p={p} id={`${id}t`} l={l} t={MARINO} T={34} r={0.2} de={-0.62} a={1.5} cara={false} />
      {Array.from({ length: n }, (_, i) => -0.56 + i * 0.185).map((y, i) => (
        <Cil key={i} p={p} id={`${id}${i}`} l={l} t={MARINO} T={34 + (caliente ? Math.max(0, i - 8) * 3 : 0)} r={0.35} r2={0.22} de={y} a={y + 0.12} grueso={0.9} />
      ))}
      <Cil p={p} id={`${id}h`} l={l} t={ACERO} T={T - (caliente ? 12 : 3)} r={0.24} de={1.48} a={1.6} />
      <Bajante p={p} z={z} T={caliente ? T - 8 : 41} />
      <Caja p={p} l={g} t={ACERO} T={T} x={[-0.17, 0.17]} y={[PUNTA - 0.12, PUNTA + 0.3]} z={[-0.32, 0.32]} luz={0.08} />
      {[-0.17, 0.17].map((d) => <Linea key={d} p={p} T={T - 1} relleno={tono(HIERRO, 0.95)} d={g.linea(Array.from({ length: 6 }, (_, k) => [-0.18, PUNTA + 0.09 + 0.09 * Math.sin((k * Math.PI) / 3), d + 0.09 * Math.cos((k * Math.PI) / 3)] as P3), true)} />)}
    </>
  );
}

/** Cada fase trae su propio cable, que baja de la línea a su conector. Entre fases nada las une. */
function Bajante({ p, z, T }: { p: Piel; z: number; T: number }) {
  const l = vista(OS);
  const [a, m, b] = [l.xy([0, PUNTA + 0.2, z]), l.xy([0, PUNTA + 0.95, z + 0.16]), l.xy([0, PUNTA + 2.3, z + 1.05])];
  const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${m[0].toFixed(1)} ${m[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  if (!p.calor) return <Cable p={p} d={d} ancho={8} T={0} t={HIERRO} />;
  const g = `${p.id}b${z > 0 ? "f" : "c"}`;
  return (
    <>
      <linearGradient id={g} gradientUnits="userSpaceOnUse" x1={a[0].toFixed(1)} y1={a[1].toFixed(1)} x2={b[0].toFixed(1)} y2={b[1].toFixed(1)}>
        {[0, 0.12, 0.28, 0.5, 1].map((k) => <stop key={k} offset={k} stopColor={gris(40 + (T - 40) * Math.exp(-4 * k))} />)}
      </linearGradient>
      <path d={d} fill="none" stroke={`url(#${g})`} strokeWidth="8" strokeLinecap="round" />
    </>
  );
}

function Subestacion(p: Piel) {
  const l = vista(OS);
  const celosia = Array.from({ length: 9 }, (_, i) => -4.5 + i).map((z) => l.linea([[0, -1.24, z], [0, -0.84, z + 0.5], [0, -1.24, z + 1]])).join("");
  return (
    <>
      {p.calor ? <Fondo T={27} w={560} h={440} /> : <rect width="560" height="440" fill="#dcebf6" />}
      {!p.calor && <path d="M60 92q18 -28 52 -18q26 -26 58 -2q34 -4 34 20zM396 62q14 -20 40 -12q22 -16 44 2q26 0 26 16z" fill="#fff" opacity=".85" />}
      <Linea p={p} T={33} ancho={3} opacidad={0.8} d={celosia} />
      <Caja p={p} l={l} t={HIERRO} T={33} x={[-0.1, 0.1]} y={[-1.32, -1.22]} z={[-5, 5]} />
      <Caja p={p} l={l} t={HIERRO} T={33} x={[-0.3, 0.3]} y={[-0.86, -0.74]} z={[-5, 5]} />
      {POSTES.map((z, i) => <Poste key={z} p={p} z={z} caliente={i === 0} />)}
    </>
  );
}
const conector = (i: number) => vista(OS).xy([-0.1, PUNTA + 0.09, POSTES[i]]);

/* ---------- transformador ---------- */

const OT: Ojo = { giro: 24, elevacion: 14, escala: 112, cx: 276, cy: 250 };
const RADIADORES = [-1.23, -0.41, 0.41, 1.23];
/** El segundo: por ahí no pasa el aceite. */
const FRIO = 1;

function Transformador(p: Piel) {
  const l = vista(OT);
  const [y0, y1] = [-1.02, 0.86];
  return (
    <>
      <Cuarto p={p} o={OT} x={1.4} piso={-1.3} />
      <Caja p={p} l={l} t={HIERRO} T={31} x={[-0.8, 1.1]} y={[-1.3, -1.14]} z={[-1.9, 1.9]} />
      <Caja p={p} l={l} t={ACERO} T={56} x={[0, 1]} y={[-1.14, 1.06]} z={[-1.72, 1.72]} luz={0.02} />
      {p.calor && <path d={cuadrado(l, 0, [0.3, 1.06], [-1.72, 1.72])} fill={gris(60)} opacity=".6" />}
      <Caja p={p} l={l} t={MARINO} T={58} x={[-0.06, 1.06]} y={[1.06, 1.16]} z={[-1.78, 1.78]} />
      {/* boquillas */}
      {[-0.95, 0, 0.95].map((z, k) => {
        const b = parado(OT, [0.5, 1.16, z]);
        return (
          <g key={z}>
            {[0, 1, 2, 3].map((i) => <Cil key={i} p={p} id={`q${k}${i}`} l={b} t={HIERRO} T={44 - i} r={0.19 - i * 0.012} r2={0.11} de={0.02 + i * 0.13} a={0.13 + i * 0.13} grueso={0.8} />)}
            <Cil p={p} id={`q${k}c`} l={b} t={ACERO} T={45} r={0.06} de={0.52} a={0.78} />
          </g>
        );
      })}
      {/* radiadores: entran por arriba, el aceite baja frío */}
      {RADIADORES.map((z, i) => {
        const frio = i === FRIO;
        const [arriba, abajo] = frio ? [32.5, 31.5] : [64, 50];
        return (
          <g key={z}>
            {[y1 - 0.16, y0 + 0.12].map((y, k) => <Cil key={k} p={p} id={`r${i}${k}`} l={alFondo(OT, [-0.5, y, z])} t={MARINO} T={frio ? 36 : k ? 50 : 62} r={0.07} de={0} a={0.5} cara={false} />)}
            {Array.from({ length: 5 }, (_, k) => z - 0.29 + k * 0.13).map((d, k) =>
              p.calor ? (
                <g key={k}>
                  <linearGradient id={`${p.id}ra${i}${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset=".05" stopColor={gris(arriba)} />
                    <stop offset="1" stopColor={gris(abajo)} />
                  </linearGradient>
                  <path d={cuadrado(l, -0.52, [y0, y1], [d, d + 0.07]) + l.linea([[-0.52, y0, d + 0.07], [-0.08, y0, d + 0.07], [-0.08, y1, d + 0.07], [-0.52, y1, d + 0.07]], true)} fill={`url(#${p.id}ra${i}${k})`} stroke={gris(abajo - 1)} strokeWidth=".7" />
                </g>
              ) : (
                <Caja key={k} p={p} l={l} t={ACERO} T={0} grueso={0.8} x={[-0.52, -0.08]} y={[y0, y1]} z={[d, d + 0.07]} />
              ),
            )}
          </g>
        );
      })}
    </>
  );
}
const radiador = (i: number) => vista(OT).xy([-0.5, -0.06, RADIADORES[i] + 0.02]);

/* ---------- motor ---------- */

const OM: Ojo = { giro: 32, elevacion: 15, escala: 116, cx: 262, cy: 246 };
const MOTORES = [-1.24, 1.24];

interface UnMotorProps {
  p: Piel;
  z: number;
  caliente: boolean;
  /** Todo el motor parejo a esta temperatura, sin rodamiento caliente. */
  parejo?: number;
}

function UnMotor({ p, z, caliente, parejo }: UnMotorProps) {
  const e = vista(OM, [0, 0, z]);
  const id = z > 0 ? "c" : "f";
  const T = parejo ? parejo - 4 : caliente ? 74 : 46;
  const cuerpo = parejo ?? (caliente ? 53 : 46);
  const piso = -0.82;
  return (
    <>
      <Caja p={p} l={e} t={HIERRO} T={31} x={[-0.8, 0.8]} y={[piso - 0.16, piso]} z={[-0.98, 1.2]} />
      <Caja p={p} l={e} t={MARINO} T={38} x={[-0.44, 0.44]} y={[piso, -0.36]} z={[-0.62, 0.3]} />
      <Cil p={p} id={`${id}1`} l={e} t={MARINO} T={parejo ? parejo - 9 : 38} r={0.46} r2={0.52} de={-0.96} a={-0.7} />
      <Cil p={p} id={`${id}2`} l={e} t={MARINO} T={parejo ?? 45} T2={cuerpo} r={0.56} de={-0.7} a={0.42} cara={false} />
      <path d={rayas(e, 28, 0.56, -0.64, 0.36)} stroke={p.calor ? gris(cuerpo - 5) : "#fff"} strokeWidth="1.8" opacity=".3" />
      <Caja p={p} l={e} t={ACERO} T={parejo ? parejo - 12 : 41} x={[-0.78, -0.5]} y={[-0.06, 0.24]} z={[-0.4, 0.06]} />
      <Cil p={p} id={`${id}3`} l={e} t={ACERO} T={parejo ? parejo - 2 : caliente ? 60 : 46} r={0.56} r2={0.44} de={0.42} a={0.62} />
      {!p.calor && <path d={barrenos(e, 6, 0.36, 0.03, 0.62, 0.5)} fill={AZUL} opacity=".7" />}
      {/* tapa del rodamiento, del lado de la flecha */}
      <Mancha p={p} id={`${id}m`} en={e.xy([0, 0, 0.62])} rx={caliente ? 49 : 1} T={T} hueco={0.3} />
      <Cil p={p} id={`${id}4`} l={e} t={HIERRO} T={T} r={0.25} de={0.62} a={0.76} />
      <Cil p={p} id={`${id}5`} l={e} t={HIERRO} T={T - 6} r={0.1} de={0.76} a={1.12} />
    </>
  );
}

/** Los mismos dos motores, los dos calientes y parejos: la pareja que no preocupa. */
export const MotoresParejos = ({ p, temps }: { p: Piel; temps: [number, number] }) => (
  <>
    <Cuarto p={p} o={OM} x={2.2} piso={-0.98} />
    {MOTORES.map((z, i) => <UnMotor key={z} p={p} z={z} caliente={false} parejo={temps[i]} />)}
  </>
);
/** Al centro del cuerpo de cada uno. */
export const CUERPO_MOTOR = MOTORES.map((z) => vista(OM, [0, 0, z]).xy([-0.4, 0.34, 0.12])) as [Punto, Punto];

const Motores = (p: Piel) => (
  <>
    <Cuarto p={p} o={OM} x={2.2} piso={-0.98} />
    {MOTORES.map((z, i) => <UnMotor key={z} p={p} z={z} caliente={i === 1} />)}
  </>
);
const rodamiento = (i: number) => vista(OM).xy([0, 0, MOTORES[i] + 0.76]);

/* ---------- horno ---------- */

const OH: Ojo = { giro: 22, elevacion: 13, escala: 100, cx: 262, cy: 236 };
const FOCO: P3 = [0, -0.02, -1.02];
const SANA: P3 = [0, -0.02, 0.98];

function Horno(p: Piel) {
  const l = vista(OH);
  const [z0, z1] = [-2.1, 2.1];
  const [y0, y1] = [-1.06, 1.16];
  const F = 1.7;
  const m = F / 2;
  const arco = (r: number, x: number): P3[] => [[m - r, -0.7, x], ...Array.from({ length: 15 }, (_, k) => [m - r * Math.cos((k * Math.PI) / 14), 0.02 + r * Math.sin((k * Math.PI) / 14), x] as P3), [m + r, -0.7, x]];
  return (
    <>
      <Cuarto p={p} o={OH} x={2.6} piso={-1.5} />
      {[-1.8, -0.6, 0.6, 1.8].map((z) => <Caja key={z} p={p} l={l} t={MARINO} T={33} x={[0.08, F - 0.08]} y={[-1.5, y0]} z={[z - 0.09, z + 0.09]} />)}
      <Cil p={p} id="ch" l={parado(OH, [1.1, 0, -1.2])} t={ACERO} T={46} r={0.22} de={y1} a={2.4} cara={false} />
      <Caja p={p} l={l} t={ACERO} T={43} x={[0, F]} y={[y0, y1]} z={[z0, z1]} luz={0.05} />
      <Caja p={p} l={l} t={MARINO} T={42} x={[-0.08, F + 0.08]} y={[y1, y1 + 0.12]} z={[z0 - 0.06, z1 + 0.04]} />
      {/* donde el forro ya no aguanta */}
      <Mancha p={p} id="g" en={l.xy(FOCO)} rx={92} ry={78} T={56} hueco={0.1} />
      <Mancha p={p} id="d" en={l.xy([0, 0.26, -0.76])} rx={34} ry={28} giro={-24} T={64} hueco={0.2} />
      <Mancha p={p} id="c" en={l.xy(FOCO)} rx={50} ry={40} giro={16} T={76} hueco={0.24} />
      {[-2.04, 0, 2.04].map((z) => <Caja key={z} p={p} l={l} t={MARINO} T={39} x={[-0.1, 0]} y={[y0, y1]} z={[z - 0.06, z + 0.06]} />)}
      {[y0, y1 - 0.1].map((y) => <Caja key={y} p={p} l={l} t={MARINO} T={39} x={[-0.12, 0]} y={[y, y + 0.1]} z={[z0, z1]} />)}
      {/* la boca, en el costado */}
      <Linea p={p} T={54} relleno={tono(HIERRO, 0.72)} d={l.linea(arco(0.6, z1), true)} />
      <Linea p={p} T={79} relleno="#ffb43c" d={l.linea(arco(0.4, z1), true)} />
    </>
  );
}

/* ---------- trampas de vapor ---------- */

const OV: Ojo = { giro: 18, elevacion: 11, escala: 108, cx: 280, cy: 246 };
const TRAMPAS = [-1.2, 1.2];

/** Trampa de cubeta: el vapor entra por arriba y el agua sale por abajo. */
function UnaTrampa({ p, z, llega }: { p: Piel; z: number; llega: boolean }) {
  const l = parado(OV, [0, 0, z]);
  const g = vista(OV, [0, 0, z]);
  const id = llega ? "c" : "f";
  const T = llega ? { entra: 76, cuerpo: 72, sale: 56 } : { entra: 33, cuerpo: 32, sale: 32 };
  return (
    <>
      <Cil p={p} id={`${id}1`} l={l} t={ACERO} T={T.entra} T2={llega ? 78 : 46} r={0.13} de={0.5} a={1.36} cara={false} />
      {/* válvula de paso, con su volante */}
      <Cil p={p} id={`${id}2`} l={l} t={MARINO} T={llega ? 74 : 37} r={0.21} de={0.9} a={1.16} />
      <Cil p={p} id={`${id}3`} l={alFondo(OV, [-0.42, 1.03, z])} t={HIERRO} T={llega ? 60 : 33} r={0.05} de={0} a={0.3} cara={false} />
      <Linea p={p} T={llega ? 56 : 32} ancho={6} opacidad={0.95} d={g.linea(Array.from({ length: 24 }, (_, k) => [-0.44, 1.03 + 0.2 * Math.sin((k * Math.PI) / 12), 0.2 * Math.cos((k * Math.PI) / 12)] as P3), true)} />
      {/* cuerpo */}
      <Cil p={p} id={`${id}4`} l={l} t={ACERO} T={T.entra} r={0.24} de={0.4} a={0.5} />
      <Cil p={p} id={`${id}5`} l={l} t={MARINO} T={T.cuerpo} r={0.42} de={0.26} a={0.4} />
      <Cil p={p} id={`${id}6`} l={l} t={ACERO} T={T.cuerpo - (llega ? 6 : 0)} T2={T.cuerpo} r={0.34} r2={0.38} de={-0.44} a={0.26} cara={false} />
      <Cil p={p} id={`${id}7`} l={l} t={MARINO} T={T.sale + 3} r={0.42} de={-0.56} a={-0.44} />
      <Cil p={p} id={`${id}8`} l={l} t={ACERO} T={34} T2={T.sale} r={0.12} de={-1.4} a={-0.56} cara={false} />
    </>
  );
}

function Trampas(p: Piel) {
  const ancho = alLargo(OV, 1.52);
  return (
    <>
      <Cuarto p={p} o={OV} x={1.6} piso={-1.9} />
      <Cil p={p} id="r" l={alLargo(OV, -1.5)} t={ACERO} T={40} r={0.18} de={-4} a={4} cara={false} />
      {TRAMPAS.map((z, i) => <UnaTrampa key={z} p={p} z={z} llega={i === 1} />)}
      <Cil p={p} id="v" l={ancho} t={HIERRO} T={77} r={0.26} de={-4} a={4} cara={false} />
      {[-2.3, 0, 2.3].map((z) => <Cil key={z} p={p} id={`v${z}`} l={ancho} t={ACERO} T={77} r={0.3} de={z - 0.05} a={z + 0.05} />)}
    </>
  );
}
/** Tubo acostado a lo ancho, a una altura. */
function alLargo(o: Ojo, y: number) {
  return vista(o, [0, y, 0]);
}
const entrada = (i: number) => vista(OV).xy([-0.2, 0.42, TRAMPAS[i]]);

/* ---------- todos con la misma marca ---------- */

const DIBUJOS: Record<ClaveEquipo, Dibujo> = {
  tablero: { pinta: (p) => <Interruptor p={p} temps={FASES} />, cuadro: [180, 146, 344, 226], este: CONEXION[1], gemelo: CONEXION[2], r: 52, escala: { piso: 24, tope: 78 } },
  subestacion: { pinta: Subestacion, cuadro: [66, 82, 428, 190], este: conector(0), gemelo: conector(1), r: 50, escala: { piso: 24, tope: 76 } },
  transformador: { pinta: Transformador, cuadro: [92, 140, 372, 252], este: radiador(1), gemelo: radiador(2), r: 41, ry: 104, lado: "arriba", escala: { piso: 28, tope: 74 } },
  motor: { pinta: Motores, cuadro: [84, 122, 458, 214], este: rodamiento(1), gemelo: rodamiento(0), r: 44, escala: { piso: 26, tope: 77 } },
  horno: { pinta: Horno, cuadro: [68, 120, 402, 214], este: vista(OH).xy(FOCO), gemelo: vista(OH).xy(SANA), r: 64, escala: { piso: 26, tope: 78 } },
  trampa: { pinta: Trampas, cuadro: [72, 100, 416, 236], este: entrada(0), gemelo: entrada(1), r: 54, escala: { piso: 26, tope: 80 } },
};

interface EquipoProps {
  cual: ClaveEquipo;
  /** Prefijo para que nada se repita en la página. */
  id: string;
  este: string;
  gemelo: string;
  titulo?: string;
}

/** El equipo grande: en acero, y dentro del cuadro, como lo ve la cámara. */
export default function Equipo({ cual, id, este, gemelo, titulo }: EquipoProps) {
  const d = DIBUJOS[cual];
  const [x, y, w, h] = d.cuadro;
  return (
    <svg viewBox={CUADRO_EQUIPO} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {d.pinta({ id: `${id}a` })}
      <clipPath id={`${id}v`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${id}v)`}><Calor id={`${id}f`} escala={d.escala}>{d.pinta({ id: `${id}c`, calor: true })}</Calor></g>
      <Visor x={x} y={y} w={w} h={h} />
      <Une de={d.este} a={d.gemelo} r={d.r} />
      <Anillo en={d.gemelo} r={d.r} ry={d.ry} cual="gemelo" nombre={gemelo} lado="abajo" letras={[21, 25]} />
      <Anillo en={d.este} r={d.r} ry={d.ry} cual="este" nombre={este} lado={d.lado ?? "abajo"} letras={[21, 25]} />
    </svg>
  );
}

/** Lo que se ve del equipo en su botón: solo el dibujo en acero, recortado a sus dos gemelos. */
export function EquipoChico({ cual, id }: { cual: ClaveEquipo; id: string }) {
  return (
    <svg viewBox="24 52 512 316" className="block h-auto w-full" aria-hidden="true">
      {DIBUJOS[cual].pinta({ id })}
    </svg>
  );
}
