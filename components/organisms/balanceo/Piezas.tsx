import { tono, type Lienzo, type P3, type Tono } from "../refaccion/impulsor";
import { ACERO, AZUL, Caja, Cil, HIERRO, Hueco, MARINO, NARANJA, PRUEBA, barrenos, rayas, vista, vuelta, type Ojo } from "./solidos";
import type { ClavePiezaBalanceo } from "@/types/servicio";

/**
 * Las piezas que se balancean en taller, todas sobre los mismos dos apoyos y a
 * la misma altura. La flecha marino es de la pieza; la naranja es prestada (de
 * prueba). Cada pieza se define una vez y se usa dos: en el botón y en grande.
 */

const OJO: Ojo = { giro: 25, elevacion: 15, escala: 150, cx: 447, cy: 258 };
export const CUADRO = "14 6 860 584";
/** Encuadre de los botones: la pieza sin la máquina. */
export const CUADRO_BOTON = "118 78 658 372";

const APOYO = 1.72;
const PUNTA = 2.08;
const MUNON = 0.12;

const l = vista(OJO);

interface Plano {
  z: number;
  r: number;
  /** Dónde se dibuja el peso, en grados. */
  g: number;
  /** El corte va en la cara de la derecha, no sobre el canto. */
  cara?: boolean;
}

interface Medida {
  /** Diámetro mayor y en qué corte se toma. */
  r: number;
  z: number;
  /** De cara a cara de la pieza, sin la flecha. */
  cuerpo: [number, number];
  /** Dónde se pone o se quita peso: nunca sobre la cara de trabajo ni en los canales. */
  planos: Plano[];
  /** Lo que sobresale por delante de una cara y la tapa: radio, de, a. */
  encima?: [number, number, number][];
  /** Sin flecha propia, lo que se manda es el ancho de la pieza. */
  ancho?: boolean;
}

export const MEDIDAS: Record<ClavePiezaBalanceo, Medida> = {
  rotor: { r: 0.62, z: -1, cuerpo: [-1.12, 1.12], planos: [{ z: -1.06, r: 0.55, g: 172 }, { z: 1.06, r: 0.55, g: 208 }] },
  rodillo: { r: 0.36, z: -1.36, cuerpo: [-1.36, 1.36], planos: [{ z: -1.335, r: 0.36, g: 160 }, { z: 1.36, r: 0.315, g: 196, cara: true }], encima: [[0.17, 1.36, 1.46], [MUNON, 1.46, PUNTA]] },
  tambor: { r: 0.78, z: -1.08, cuerpo: [-1.08, 1.08], planos: [{ z: -1.055, r: 0.78, g: 160 }, { z: 1.08, r: 0.74, g: 205, cara: true }], encima: [[0.25, 1.08, 1.14], [MUNON, 1.14, PUNTA]] },
  ventilador: { r: 1.04, z: -0.52, cuerpo: [-0.52, 0.5], planos: [{ z: -0.49, r: 1.04, g: 168 }, { z: 0.47, r: 1.04, g: 212 }] },
  flecha: { r: 0.64, z: -0.98, cuerpo: [-0.98, 0.98], planos: [{ z: -0.46, r: 0.58, g: 118, cara: true }, { z: 0.98, r: 0.395, g: 205, cara: true }], encima: [[0.29, -0.46, -0.36], [0.19, -0.36, 0.62], [0.44, 0.62, 0.98], [0.19, 0.98, 1.3], [MUNON, 1.3, PUNTA]] },
  polea: { r: 0.92, z: -0.32, cuerpo: [-0.32, 0.4], planos: [{ z: 0.32, r: 0.85, g: 215, cara: true }], encima: [[0.27, 0.32, 0.4], [0.125, 0.4, PUNTA]], ancho: true },
  volante: { r: 1.06, z: -0.2, cuerpo: [-0.2, 0.34], planos: [{ z: 0.2, r: 0.95, g: 215, cara: true }], encima: [[0.27, 0.2, 0.34], [0.125, 0.34, PUNTA]], ancho: true },
  impulsor: { r: 0.98, z: -0.36, cuerpo: [-0.36, 0.46], planos: [{ z: -0.31, r: 0.98, g: 180 }], ancho: true },
  cople: { r: 0.6, z: -0.26, cuerpo: [-0.66, 0.66], planos: [{ z: 0.15, r: 0.6, g: 190 }], ancho: true },
};

/** Un tramo de flecha. */
function Tramo({ id, de, a, r = MUNON, t = MARINO }: { id: string; de: number; a: number; r?: number; t?: Tono }) {
  return <Cil id={id} l={l} t={t} r={r} de={de} a={a} cara={0.7} />;
}

/** Flecha de prueba: atraviesa la pieza y descansa en los apoyos. */
const Prueba = ({ id, de, a }: { id: string; de: number; a: number }) => <Tramo id={id} de={de} a={a} t={PRUEBA} r={0.125} />;

/** Canales en V de una polea, de `de` a `a`. */
function Canales({ id, r, de, a, n, hondo }: { id: string; r: number; de: number; a: number; n: number; hondo: number }) {
  const ceja = 0.045;
  const paso = (a - de - ceja) / n;
  return (
    <>
      <Cil id={`${id}i`} l={l} t={ACERO} r={r} de={de} a={de + ceja} cara={false} />
      {Array.from({ length: n }, (_, k) => {
        const z = de + ceja + k * paso;
        const m = (paso - ceja) / 2;
        return (
          <g key={k}>
            <Cil id={`${id}a${k}`} l={l} t={MARINO} r={r} r2={r - hondo} de={z} a={z + m} cara={false} grueso={0.7} />
            <Cil id={`${id}b${k}`} l={l} t={ACERO} r={r - hondo} r2={r} de={z + m} a={z + 2 * m} cara={false} grueso={0.7} />
            <Cil id={`${id}c${k}`} l={l} t={ACERO} r={r} de={z + 2 * m} a={z + paso} cara={k === n - 1 ? 0.84 : false} grueso={0.9} />
          </g>
        );
      })}
    </>
  );
}

function Rotor() {
  return (
    <>
      <Tramo id="pzr1" de={-PUNTA} a={-1.36} />
      <Tramo id="pzr2" de={-1.36} a={-1} r={0.19} />
      <Cil id="pzr3" l={l} t={HIERRO} r={0.55} de={-1.12} a={-1} cara={false} />
      <Cil id="pzr4" l={l} t={ACERO} r={0.62} de={-1} a={1} cara={0.6} />
      <path d={rayas(l, 34, 0.62, -1, 1, 0.24)} stroke={AZUL} strokeWidth="3.2" opacity=".5" />
      <path d={rayas(l, 34, 0.62, -1, 1, 0.24)} stroke="#fff" strokeWidth=".8" opacity=".45" transform="translate(0 2)" />
      <Cil id="pzr5" l={l} t={HIERRO} r={0.55} de={1} a={1.12} cara={0.86} />
      <path d={barrenos(l, 14, 0.44, 0.032, 1.12)} fill={AZUL} opacity=".55" />
      <Hueco l={l} t={ACERO} r={0.34} z={1.12} hondo={0.1} fondo={0.45} />
      <Tramo id="pzr6" de={1.04} a={1.4} r={0.19} />
      <Tramo id="pzr7" de={1.4} a={PUNTA} />
    </>
  );
}

function Rodillo() {
  return (
    <>
      <Tramo id="pzd1" de={-PUNTA} a={-1.36} />
      <Cil id="pzd2" l={l} t={ACERO} r={0.36} de={-1.36} a={1.36} cara={0.8} />
      <Hueco l={l} t={ACERO} r={0.27} z={1.36} hondo={0.06} fondo={0.5} />
      <Tramo id="pzd3" de={1.3} a={1.46} r={0.17} />
      <Tramo id="pzd4" de={1.46} a={PUNTA} />
    </>
  );
}

function Tambor() {
  return (
    <>
      <Tramo id="pzt1" de={-PUNTA} a={-1.08} />
      <Cil id="pzt2" l={l} t={ACERO} r={0.78} de={-1.08} a={1.08} cara={0.9} />
      <path d={[-0.36, 0.36].map((z) => vuelta(l, 0.78, z)).join("")} fill="none" stroke={AZUL} strokeWidth="1" opacity=".35" />
      <Hueco l={l} t={ACERO} r={0.7} z={1.08} hondo={0.12} fondo={0.66} />
      <path d={barrenos(l, 6, 0.46, 0.105, 0.96, 0.5)} fill={AZUL} opacity=".8" />
      <Cil id="pzt3" l={l} t={HIERRO} r={0.25} de={0.96} a={1.14} cara={0.88} />
      <path d={barrenos(l, 6, 0.19, 0.022, 1.14)} fill={AZUL} />
      <Tramo id="pzt4" de={1.14} a={PUNTA} />
    </>
  );
}

/** Rueda del ventilador, sin flecha; también es la del equipo montado en su base. */
export function Rueda({ l, id }: { l: Lienzo; id: string }) {
  const N = 30;
  const R = 1.04;
  const [r1, r2] = [0.985, 0.8];
  /* aspas: tablillas entre los dos aros y sus cantos vistos por la boca */
  const aspas = Array.from({ length: N }, (_, k) => (k / N) * 2 * Math.PI).map((a) => {
    const p = (r: number, g: number, z: number): P3 => [r * Math.cos(g), r * Math.sin(g), z];
    return { cara: [p(r1, a, -0.46), p(r1, a + 0.105, -0.46), p(r1, a + 0.105, 0.44), p(r1, a, 0.44)], a };
  });
  const boca = 0.8;
  return (
    <>
      <Cil id={`${id}2`} l={l} t={ACERO} r={R} de={-0.52} a={-0.46} cara={false} />
      <Cil id={`${id}3`} l={l} t={MARINO} r={0.95} de={-0.46} a={0.46} cara={false} />
      <path d={aspas.filter((s) => l.alFrente(s.cara)).map((s) => l.linea(s.cara, true)).join("")} fill={tono(ACERO, 0.86)} stroke={AZUL} strokeWidth=".8" />
      <Cil id={`${id}4`} l={l} t={ACERO} r={R} de={-0.03} a={0.03} cara={false} />
      <Cil id={`${id}5`} l={l} t={ACERO} r={R} de={0.44} a={0.5} cara={0.9} />
      <Hueco l={l} t={MARINO} r={boca} z={0.5} hondo={0.46} fondo={0.42} />
      <path d={aspas.map(({ a }) => l.linea([[r2 * Math.cos(a), r2 * Math.sin(a), 0.5], [(r2 - 0.07) * Math.cos(a + 0.1), (r2 - 0.07) * Math.sin(a + 0.1), 0.46]])).join("")} stroke={tono(ACERO, 0.8)} strokeWidth="2.4" />
      <Cil id={`${id}6`} l={l} t={HIERRO} r={0.3} r2={0.22} de={0.06} a={0.3} cara={0.8} />
    </>
  );
}

function Ventilador() {
  return (
    <>
      <Tramo id="pzv1" de={-PUNTA} a={-0.4} />
      <Rueda l={l} id="pzw" />
      <Tramo id="pzv7" de={0.3} a={PUNTA} />
    </>
  );
}

function FlechaConPoleas() {
  return (
    <>
      <Tramo id="pzf1" de={-PUNTA} a={-1.3} />
      <Tramo id="pzf2" de={-1.3} a={-0.98} r={0.19} />
      <Canales id="pzf3" r={0.64} de={-0.98} a={-0.46} n={3} hondo={0.09} />
      <Hueco l={l} t={ACERO} r={0.52} z={-0.46} hondo={0.1} fondo={0.56} />
      <Cil id="pzf4" l={l} t={HIERRO} r={0.29} de={-0.56} a={-0.36} cara={0.8} />
      <Tramo id="pzf5" de={-0.36} a={0.62} r={0.19} />
      <Canales id="pzf6" r={0.44} de={0.62} a={0.98} n={2} hondo={0.08} />
      <Hueco l={l} t={ACERO} r={0.35} z={0.98} hondo={0.05} fondo={0.56} />
      <Tramo id="pzf7" de={0.93} a={1.3} r={0.19} />
      <Tramo id="pzf8" de={1.3} a={PUNTA} />
    </>
  );
}

function Polea() {
  return (
    <>
      <Prueba id="pzp1" de={-PUNTA} a={-0.2} />
      <Canales id="pzp2" r={0.92} de={-0.32} a={0.32} n={4} hondo={0.1} />
      <Hueco l={l} t={ACERO} r={0.78} z={0.32} hondo={0.2} fondo={0.62} />
      <path d={barrenos(l, 5, 0.5, 0.15, 0.12, 0.25)} fill={AZUL} opacity=".85" />
      <Cil id="pzp3" l={l} t={HIERRO} r={0.27} de={0.12} a={0.4} cara={0.86} />
      <path d={barrenos(l, 3, 0.2, 0.026, 0.4, 0.3)} fill={AZUL} />
      <Prueba id="pzp4" de={0.4} a={PUNTA} />
    </>
  );
}

function Volante() {
  /* entre brazos queda el hueco: cinco ventanas en el alma */
  const n = 5;
  const z = 0.1;
  const ventana = (k: number) => {
    const [a0, a1] = [((k + 0.17) / n) * 2 * Math.PI, ((k + 0.83) / n) * 2 * Math.PI];
    const arco = (r: number, d: number, h: number): P3[] => Array.from({ length: 11 }, (_, i) => a0 + d + ((a1 - a0 - 2 * d) * i) / 10).map((a) => [r * Math.cos(a), r * Math.sin(a), h]);
    return l.linea([...arco(0.76, 0, z), ...arco(0.36, 0.1, z).reverse()], true);
  };
  return (
    <>
      <Prueba id="pzo1" de={-PUNTA} a={-0.1} />
      <Cil id="pzo2" l={l} t={ACERO} r={1.06} de={-0.2} a={0.2} cara={0.84} />
      <Hueco l={l} t={ACERO} r={0.84} z={0.2} hondo={0.1} fondo={0.68} />
      <path d={Array.from({ length: n }, (_, k) => ventana(k)).join("")} fill={tono(MARINO, 0.08)} stroke={AZUL} strokeWidth="1" />
      <Cil id="pzo3" l={l} t={HIERRO} r={0.27} de={0.1} a={0.34} cara={0.88} />
      <Prueba id="pzo4" de={0.34} a={PUNTA} />
    </>
  );
}

/** Impulsor cerrado: dos tapas con los álabes adentro y la boca de entrada. */
function Impulsor() {
  const N = 7;
  const R = 0.98;
  const p = (r: number, a: number, z: number): P3 => [r * Math.cos(a), r * Math.sin(a), z];
  const cantos = Array.from({ length: N }, (_, k) => (k / N) * 2 * Math.PI + 0.3).map((a) => [p(R - 0.02, a, -0.25), p(R - 0.02, a + 0.1, -0.25), p(R - 0.02, a + 0.02, -0.02), p(R - 0.02, a - 0.08, -0.02)]);
  /* arranque de los álabes, vistos por la boca */
  const dentro = Array.from({ length: N }, (_, k) => (k / N) * 2 * Math.PI)
    .map((a) => l.linea([p(0.27, a, 0.2), p(0.36, a - 0.35, 0.22), p(0.47, a - 0.62, 0.3), p(0.47, a - 0.78, 0.3), p(0.35, a - 0.55, 0.22), p(0.27, a - 0.22, 0.2)], true))
    .join("");
  return (
    <>
      <Prueba id="pzi1" de={-PUNTA} a={-0.36} />
      <Cil id="pzi2" l={l} t={ACERO} r={R} de={-0.36} a={-0.26} cara={false} />
      <Cil id="pzi3" l={l} t={MARINO} r={0.9} de={-0.26} a={-0.02} cara={false} />
      <path d={cantos.filter((c) => l.alFrente(c)).map((c) => l.linea(c, true)).join("")} fill={tono(ACERO, 0.8)} stroke={AZUL} strokeWidth=".8" />
      <Cil id="pzi4" l={l} t={ACERO} r={R} de={-0.02} a={0.06} cara={0.8} />
      <Cil id="pzi5" l={l} t={ACERO} r={0.94} r2={0.6} de={0.06} a={0.26} cara={false} grueso={0.8} />
      <Cil id="pzi6" l={l} t={ACERO} r={0.6} de={0.26} a={0.42} cara={0.94} />
      <Hueco l={l} t={MARINO} r={0.52} z={0.42} hondo={0.3} fondo={0.3} />
      <path d={dentro} fill={tono(ACERO, 0.78)} stroke={AZUL} strokeWidth=".8" />
      <Cil id="pzi7" l={l} t={HIERRO} r={0.27} r2={0.2} de={0.14} a={0.46} cara={0.86} />
      <Prueba id="pzi8" de={0.46} a={PUNTA} />
    </>
  );
}

function Cople() {
  return (
    <>
      <Prueba id="pzc1" de={-PUNTA} a={-0.66} />
      <Cil id="pzc2" l={l} t={ACERO} r={0.36} de={-0.66} a={-0.26} cara={false} />
      <Cil id="pzc3" l={l} t={ACERO} r={0.6} de={-0.26} a={-0.04} cara={0.4} />
      <Cil id="pzc4" l={l} t={MARINO} r={0.5} de={-0.04} a={0.04} cara={false} />
      <Cil id="pzc5" l={l} t={ACERO} r={0.6} de={0.04} a={0.26} cara={0.84} />
      <path d={barrenos(l, 8, 0.48, 0.05, 0.26, 0.5)} fill={AZUL} />
      <Cil id="pzc6" l={l} t={ACERO} r={0.36} de={0.26} a={0.66} cara={0.9} />
      <Prueba id="pzc7" de={0.66} a={PUNTA} />
    </>
  );
}

const PIEZAS: Record<ClavePiezaBalanceo, () => React.ReactNode> = {
  rotor: Rotor,
  rodillo: Rodillo,
  tambor: Tambor,
  ventilador: Ventilador,
  flecha: FlechaConPoleas,
  polea: Polea,
  volante: Volante,
  impulsor: Impulsor,
  cople: Cople,
};

/** Todas las piezas y la máquina, una sola vez. No se ve: de aquí las toman los botones y los dibujos grandes. */
export function SurtidoPiezas() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(PIEZAS) as ClavePiezaBalanceo[]).map((k) => {
          const Pieza = PIEZAS[k];
          return (
            <g key={k} id={`pz-${k}`}>
              <Pieza />
            </g>
          );
        })}
        <g id="mq-atras">
          <MaquinaAtras />
        </g>
        <g id="mq-frente">
          <MaquinaFrente />
        </g>
      </defs>
    </svg>
  );
}

/* ---------- la máquina de dos apoyos ---------- */

const R_RODAJA = 0.15;
const DX = 0.185;
const DY = -Math.sqrt((MUNON + R_RODAJA) ** 2 - DX ** 2);

function Rodaja({ id, x, z }: { id: string; x: number; z: number }) {
  const m = vista(OJO, [x, DY, z]);
  return (
    <>
      <Cil id={id} l={m} t={HIERRO} r={R_RODAJA} de={-0.09} a={0.09} cara={0.85} />
      <path d={l.linea(l.circulo(0.045, 0, 14).map(([a, b]) => [a + x, b + DY, z + 0.09] as P3), true)} fill={AZUL} />
    </>
  );
}

const Pedestal = ({ z }: { z: number }) => (
  <>
    <Caja l={l} x={[-0.62, 0.62]} y={[-1.52, -1.4]} z={[z - 0.26, z + 0.26]} t={MARINO} luces={[0.62, 0.4, 0.2]} />
    <Caja l={l} x={[-0.46, 0.46]} y={[-1.4, -0.3]} z={[z - 0.15, z + 0.15]} t={MARINO} angosta={0.1} luces={[0.8, 0.5, 0.26]} />
  </>
);

/** Sensor de cada apoyo, con su cable: mide cuánto y hacia dónde se mueve la pieza al girar. */
const Sensor = ({ z }: { z: number }) => (
  <>
    <path d={l.linea([[-0.52, -0.72, z], [-0.6, -1.1, z - 0.02], [-0.6, -1.4, z - 0.06], [-0.72, -1.52, z - 0.16]])} fill="none" stroke={AZUL} strokeWidth="3" strokeLinejoin="round" />
    <Caja l={l} x={[-0.62, -0.4]} y={[-0.76, -0.5]} z={[z - 0.09, z + 0.09]} t={HIERRO} />
  </>
);

/** Lo que va detrás de la pieza: cama, apoyo izquierdo y rodajas del fondo. */
function MaquinaAtras() {
  return (
    <>
      <ellipse cx={l.xy([0, -1.8, 0])[0]} cy={l.xy([0, -1.8, 0])[1] + 16} rx="428" ry="34" fill={AZUL} opacity=".08" />
      <Caja l={l} x={[-0.72, 0.72]} y={[-1.78, -1.52]} z={[-2.5, 2.5]} t={HIERRO} luces={[0.9, 0.55, 0.3]} />
      <path d={[-0.3, 0.3].map((x) => l.linea([[x, -1.52, -2.5], [x, -1.52, 2.5]])).join("")} stroke={AZUL} strokeWidth="3" opacity=".3" />
      <Pedestal z={-APOYO} />
      <Rodaja id="mq1" x={DX} z={-APOYO} />
      <Rodaja id="mq2" x={DX} z={APOYO} />
    </>
  );
}

/** Lo que va delante: apoyo derecho, rodajas de este lado, sensores y el sentido de giro. */
function MaquinaFrente() {
  const z = PUNTA + 0.1;
  const giro = Array.from({ length: 25 }, (_, k) => ((200 - k * 10) * Math.PI) / 180).map((a) => [0.34 * Math.cos(a), 0.34 * Math.sin(a), z] as P3);
  const [[x0, y0], [x1, y1]] = giro.slice(-2).map((p) => l.xy(p));
  return (
    <>
      <Pedestal z={APOYO} />
      <Sensor z={-APOYO} />
      <Sensor z={APOYO} />
      <path d={l.linea(giro)} fill="none" stroke={AZUL} strokeWidth="3" strokeLinecap="round" />
      <path d="M12 0l-15 -8v16z" fill={AZUL} transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI})`} />
      <Rodaja id="mq3" x={-DX} z={-APOYO} />
      <Rodaja id="mq4" x={-DX} z={APOYO} />
    </>
  );
}

/** Quita del trazo lo que tapan los cuerpos que sobresalen de una cara. */
function enCara({ r, z }: Plano, encima: Medida["encima"] = []): string {
  const [ox, oy] = l.xy([0, 0, 0]);
  const [ux, uy] = l.xy([1, 0, 0]).map((v, i) => v - [ox, oy][i]);
  const [vx, vy] = l.xy([0, 1, 0]).map((v, i) => v - [ox, oy][i]);
  const det = ux * vy - vx * uy;
  const tapado = (p: P3) => {
    const [px, py] = l.xy(p);
    return encima.some(([rc, de, a]) =>
      Array.from({ length: 25 }, (_, k) => de + ((a - de) * k) / 24).some((zc) => {
        const [cx, cy] = l.xy([0, 0, zc]);
        const [dx, dy] = [px - cx, py - cy];
        return Math.hypot((dx * vy - dy * vx) / det, (ux * dy - uy * dx) / det) < rc + 0.03;
      }),
    );
  };
  const aro = l.circulo(r, z, 96);
  const ve = aro.map((p) => !tapado(p));
  const ini = Math.max(0, ve.findIndex((v, k) => v && !ve[(k + 95) % 96]));
  const tramos: P3[][] = [[]];
  for (let k = 0; k <= 96; k++) {
    const i = (ini + k) % 96;
    if (ve[i]) tramos[tramos.length - 1].push(aro[i]);
    else if (tramos[tramos.length - 1].length) tramos.push([]);
  }
  return tramos.filter((t) => t.length > 1).map((t) => l.linea(t)).join("");
}

/** Dónde se corrige el peso, y las medidas que hay que mandar. */
export function Marcas({ pieza }: { pieza: ClavePiezaBalanceo }) {
  const { r, z, cuerpo, planos, encima, ancho } = MEDIDAS[pieza];
  const alto = 1.32;
  const [de, a] = ancho ? cuerpo : [-PUNTA, PUNTA];
  const [ax, ay] = l.xy([0, alto, de]);
  const [bx, by] = l.xy([0, alto, a]);
  const g = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const altura = l.circulo(r, z).map((p) => l.xy(p)[1]);
  const [arriba, abajo] = [Math.min(...altura), Math.max(...altura)];
  const dx = Math.min(...l.circulo(r, cuerpo[0]).map((p) => l.xy(p)[0])) - 18;
  /* hasta dónde bajan las guías: a la flecha, o al canto de la pieza */
  const pie = (en: number) => l.xy([0, ancho ? r * 0.98 : 0.2, en])[1];
  return (
    <>
      {planos.map((p) => {
        const aro = p.cara ? enCara(p, encima) : vuelta(l, p.r * 1.006, p.z);
        const h = (p.g * Math.PI) / 180;
        const [px, py] = l.xy([p.r * Math.cos(h), p.r * Math.sin(h), p.z]);
        return (
          <g key={p.z}>
            <path d={aro} fill="none" stroke="#fff" strokeWidth="6" opacity=".75" />
            <path d={aro} fill="none" stroke={NARANJA} strokeWidth="3" strokeDasharray="9 6" />
            <circle cx={px} cy={py} r="11" fill={NARANJA} stroke="#fff" strokeWidth="3" />
          </g>
        );
      })}
      <g stroke={AZUL} strokeWidth="1.6" fill="none">
        <path d={`M${ax} ${ay - 9}V${pie(de)}M${bx} ${by - 9}V${pie(a)}`} opacity=".45" strokeDasharray="4 5" />
        <path d={`M${ax} ${ay}L${bx} ${by}`} />
        <path d={`M${dx} ${arriba}V${abajo}`} stroke="#eef4fa" strokeWidth="6" />
        <path d={`M${dx} ${arriba}V${abajo}M${dx - 9} ${arriba}h18M${dx - 9} ${abajo}h18`} />
      </g>
      <g fill={AZUL}>
        <path d="M0 0l13 -5v10z" transform={`translate(${ax} ${ay}) rotate(${g})`} />
        <path d="M0 0l-13 -5v10z" transform={`translate(${bx} ${by}) rotate(${g})`} />
      </g>
      <g fill={AZUL} stroke="#eef4fa" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke" fontWeight="700" textAnchor="middle" className="text-[38px] sm:text-[24px] lg:text-[23px]">
        {ancho ? (
          <text x={bx + 16} y={(ay + by) / 2 + 8} textAnchor="start">Ancho</text>
        ) : (
          <text x={(ax + bx) / 2} y={(ay + by) / 2 + 7}>Largo</text>
        )}
        <text x={dx - 14} y={arriba + 8} textAnchor="end">Diámetro</text>
      </g>
    </>
  );
}

/** El ventilador suelto sobre los dos apoyos, ya con su peso: el mismo que se ve montado en su base. */
export function EnTaller() {
  const h = (262 * Math.PI) / 180;
  const [x, y] = l.xy([0.92 * Math.cos(h), 0.92 * Math.sin(h), 0.5]);
  return (
    <svg viewBox="28 88 840 507" className="h-auto w-full" aria-hidden="true">
      <use href="#mq-atras" />
      <use href="#pz-ventilador" />
      <use href="#mq-frente" />
      <rect x={x - 17} y={y - 17} width="34" height="34" rx="6" fill={NARANJA} stroke={AZUL} strokeWidth="2.4" transform={`rotate(14 ${x} ${y})`} />
    </svg>
  );
}
