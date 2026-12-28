import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { parado } from "../termicas/trazos";
import { Caja, Cil, Linea, Mancha, Orilla, type Piel } from "./solidos";
import { FASES, gris } from "./paleta";

/**
 * Las tres conexiones de un interruptor, de cerca. Es la pieza de toda la
 * demostración: la escala, la carga y el informe usan este mismo dibujo. Las
 * temperaturas son las de plena carga; <Calor carga> las baja.
 */

export const CUADRO_INTERRUPTOR = "0 0 560 440";
const O: Ojo = { giro: 17, elevacion: 13, escala: 132, cx: 268, cy: 244 };
const l = vista(O);

const FASE = [-0.96, 0, 0.96];
const X = 0.22;
/** Centro de cada conexión en la pantalla: A, B y C. */
export const CONEXION = FASE.map((z) => l.xy([-0.04, 0.02, z])) as [[number, number], [number, number], [number, number]];

const frente = (x: number, [y0, y1]: [number, number], [z0, z1]: [number, number]) => l.linea([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], true);
const disco = (x: number, y: number, z: number, r: number, n = 26, k = 1) => l.linea(Array.from({ length: n }, (_, i) => [x, y + r * k * Math.sin((i / n) * 2 * Math.PI), z + r * Math.cos((i / n) * 2 * Math.PI)] as P3), true);

/** Tornillo de la terminal: cabeza hexagonal con su sombra. */
function Tornillo({ p, z, T }: { p: Piel; z: number; T: number }) {
  const [x, y] = [-0.04, 0.02];
  if (p.calor)
    return (
      <>
        <path d={disco(x, y, z, 0.18)} fill="none" stroke={gris(T - 1.6)} strokeWidth="2.4" />
        <path d={disco(x - 0.09, y, z, 0.13, 6)} fill={gris(T)} stroke={gris(T - 1.2)} strokeWidth="1.4" />
      </>
    );
  return (
    <>
      <path d={disco(x, y, z, 0.18)} fill={tono(HIERRO, 0.55)} stroke={AZUL} strokeWidth="1.1" />
      <path d={disco(x - 0.02, y, z, 0.135, 6)} fill={tono(HIERRO, 0.12)} stroke={AZUL} strokeWidth="1.1" />
      <path d={disco(x - 0.09, y, z, 0.135, 6)} fill={tono(HIERRO, 0.9)} stroke={AZUL} strokeWidth="1.1" strokeLinejoin="round" />
      <path d={disco(x - 0.09, y, z, 0.07)} fill={tono(HIERRO, 0.6)} stroke={AZUL} strokeWidth=".8" />
    </>
  );
}

interface Props {
  p: Piel;
  /** A, B y C a plena carga, en °C. */
  temps?: [number, number, number];
}

export default function Interruptor({ p, temps = FASES }: Props) {
  const cuerpo = 38;
  const media = (temps[0] + temps[2]) / 2;
  return (
    <>
      {p.calor && <rect width="560" height="440" fill={gris(31)} />}
      {/* placa del tablero y su riel */}
      <Caja p={p} l={l} t={ACERO} T={32} x={[0.66, 0.74]} y={[-2.4, 2.4]} z={[-2.6, 2.6]} luz={0.1} />
      <Linea p={p} T={31.6} d={[-0.98, 1.6].map((y) => l.linea([[0.66, y, -2.6], [0.66, y, 2.6]])).join("")} ancho={1.4} />

      {/* cables que salen por arriba */}
      {FASE.map((z, i) => <Cil key={z} p={p} id={`s${i}`} l={parado(O, [0.36, 0, z])} t={MARINO} T={i === 1 ? 43 + (temps[1] - media) * 0.06 : 42} T2={40} r={0.19} de={1.5} a={2.4} cara={false} />)}

      {/* cuerpo del interruptor: la base, la tapa que sobresale y la palanca */}
      <Caja p={p} l={l} t={MARINO} T={cuerpo} x={[0.06, 0.66]} y={[0.36, 1.56]} z={[-1.5, 1.5]} luz={-0.08} />
      <Caja p={p} l={l} t={MARINO} T={cuerpo + 0.8} x={[-0.16, 0.06]} y={[0.56, 1.38]} z={[-1.4, 1.4]} luz={0.05} />
      {temps[1] - media > 4 && (
        <>
          <clipPath id={`${p.id}cuerpo`}><path d={frente(0.06, [0.36, 1.56], [-1.5, 1.5]) + frente(-0.16, [0.56, 1.38], [-1.4, 1.4])} /></clipPath>
          <g clipPath={`url(#${p.id}cuerpo)`}><Mancha p={p} id="cuerpo" en={l.xy([0, 0.36, 0])} rx={104} ry={92} T={cuerpo + (temps[1] - media) * 0.44} /></g>
        </>
      )}
      <Linea p={p} T={cuerpo - 0.8} ancho={1.4} blanca opacidad={0.35} d={[-0.48, 0.48].map((z) => l.linea([[-0.16, 0.56, z], [-0.16, 1.38, z]])).join("")} />
      <Linea p={p} T={cuerpo - 1} relleno={tono(MARINO, 0.02)} d={frente(-0.16, [0.68, 1.26], [-0.24, 0.24])} />
      <Caja p={p} l={l} t={HIERRO} T={cuerpo} x={[-0.42, -0.16]} y={[0.94, 1.12]} z={[-0.15, 0.15]} />
      {[-0.96, 0.96].map((z) => (
        <g key={z}>
          <Linea p={p} T={cuerpo + 0.4} relleno={tono(MARINO, 0.78)} ancho={0.9} d={frente(-0.16, [0.86, 1.2], [z - 0.28, z + 0.28])} />
          <Linea p={p} T={cuerpo} relleno={tono(MARINO, 0.62)} ancho={0.9} d={disco(-0.16, 0.68, z, 0.05, 14)} />
        </g>
      ))}

      {/* cables hacia abajo: el calor nace en la conexión y corre por el metal */}
      {FASE.map((z, i) => (p.calor ? <CableQueSeEnfria key={z} id={`${p.id}q${i}`} z={z} T={temps[i]} /> : <Cil key={z} p={p} id={`c${i}`} l={parado(O, [X, 0, z])} t={MARINO} T={0} r={0.2} de={-2.6} a={-0.24} cara={false} />))}

      {/* cobre a la vista y conexiones */}
      {FASE.map((z, i) => (
        <g key={z}>
          <Cil p={p} id={`h${i}`} l={parado(O, [X, 0, z])} t={{ sombra: [130, 62, 22], claro: [246, 190, 130] }} T={temps[i]} r={0.15} de={-0.34} a={-0.2} cara={false} />
          <Caja p={p} l={l} t={ACERO} T={temps[i]} x={[-0.04, 0.5]} y={[-0.24, 0.3]} z={[z - 0.3, z + 0.3]} luz={0.04} />
          <Tornillo p={p} z={z} T={temps[i]} />
        </g>
      ))}
      {/* separadores entre fases */}
      {[-0.48, 0.48].map((z) => <Caja key={z} p={p} l={l} t={HIERRO} T={34} x={[-0.12, 0.6]} y={[-0.42, 0.42]} z={[z - 0.03, z + 0.03]} />)}
    </>
  );
}

/** La orilla de cada pieza en una línea clara y tenue. */
export function Contorno() {
  const cables = FASE.map((z) => parado(O, [X, 0, z]).pared(0.2, 0.2, -2.6, -0.24, 24));
  const conexiones = FASE.flatMap((z) => [frente(-0.04, [-0.24, 0.3], [z - 0.3, z + 0.3]), disco(-0.06, 0.02, z, 0.18)]);
  const cuerpo = [frente(0.06, [0.36, 1.56], [-1.5, 1.5]), frente(-0.16, [0.56, 1.38], [-1.4, 1.4]), frente(-0.42, [0.94, 1.12], [-0.15, 0.15])];
  return <path d={[...cuerpo, ...cables, ...conexiones].join("")} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" opacity=".5" />;
}

/** El cable en calor: sale a la temperatura de su conexión y la pierde con la distancia. */
function CableQueSeEnfria({ id, z, T }: { id: string; z: number; T: number }) {
  const c = parado(O, [X, 0, z]);
  const [a, b] = [c.xy([0, 0, -0.24]), c.xy([0, 0, -1.8])];
  const d = c.pared(0.2, 0.2, -2.6, -0.24, 24);
  const lejos = 41 + (T - 45) * 0.16;
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0].toFixed(1)} y1={a[1].toFixed(1)} x2={b[0].toFixed(1)} y2={b[1].toFixed(1)}>
        {[0, 0.12, 0.28, 0.5, 0.75, 1].map((k) => <stop key={k} offset={k} stopColor={gris(lejos + (T - lejos) * Math.exp(-3 * k))} />)}
      </linearGradient>
      <path d={d} fill={`url(#${id})`} />
      <Orilla id={`${id}o`} l={c} r={0.2} z={-0.24} d={d} />
    </>
  );
}
