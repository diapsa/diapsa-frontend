import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Transformador } from "../termicas/electricos";
import { Bloque, PISO, Raya, Tubo, parado, type Capa } from "../termicas/trazos";
import { Abrazadera, CAPAS, Cable, Hilos, Piedras, Placa, Reparto, Rotulo, Sello, Varilla, linea3, onda, red, type XY } from "./suelo";
import css from "./tierras.module.css";

/**
 * Los seis puntos que se eligen. Cada uno enseña su camino completo: del equipo
 * al registro y de ahí al electrodo, con el terreno en corte. Todos comparten el
 * mismo bloque de terreno, así que al cambiar de uno a otro nada brinca.
 *
 * El corte está en un lugar distinto en cada punto: en el gabinete, en la unión
 * con la columna, a medio cable, dentro del registro, a media varilla y al
 * fondo. Se definen una vez en SurtidoPuntos y se toman con <use>.
 *
 * Ejes: z a lo ancho, y hacia arriba (el piso es 0), x hacia el fondo. La cara
 * del corte es x = 0.
 */

export type ClavePunto = "registro" | "transformador" | "tanque" | "tablero" | "estructura" | "pararrayos";
export const CLAVES_PUNTO: ClavePunto[] = ["tanque", "registro", "transformador", "tablero", "estructura", "pararrayos"];

/** Encuadre del dibujo grande. */
export const CUADRO_PUNTO = "0 -20 700 716";

const OJO: Ojo = { giro: 30, elevacion: 17, escala: 112, cx: 290, cy: 305 };
const l = vista(OJO);
const cap = (id: string): Capa => ({ id: `tf${id}` });

const [Z0, Z1, FONDO, X1] = [-2.75, 2.75, -3.1, 2.1];
/** El registro y su electrodo, en el mismo lugar para los seis. */
const ZR = 1.3;
const [RADIO, PISO_POZO] = [0.42, -0.98];
const [VX, V0] = l.xy([0, -0.42, ZR]);
const V1 = l.xy([0, -2.72, ZR])[1];
const YA = l.xy([0, -0.56, ZR])[1];
/** Dónde se quiebra el electrodo del pararrayos: apenas abajo del piso del registro, así casi nada queda en contacto con el terreno. */
const QUIEBRE = 0.33;
/** Altura a la que corre el cable enterrado. */
const HONDO = -0.56;
const LLEGA: P3 = [0, HONDO, ZR - 0.1];

/* ---------- terreno y registro ---------- */

const LIMITES = [-0.15, -1.15, -2.15];

function Terreno() {
  const pasos = Array.from({ length: 41 }, (_, k) => Z0 + ((Z1 - Z0) * k) / 40);
  const hondos = Array.from({ length: 17 }, (_, k) => (X1 * k) / 16);
  const alto = (k: number, t: number) => (k > 2 ? FONDO : LIMITES[k] + (k ? onda(t, k) : 0));
  const c = cap("s");
  return (
    <>
      <ellipse cx="352" cy="652" rx="318" ry="38" fill={AZUL} opacity=".1" />
      {CAPAS.map((color, k) => (
        <g key={color}>
          <path d={l.linea([...pasos.map((z): P3 => [0, alto(k, z), z]), ...[...pasos].reverse().map((z): P3 => [0, alto(k + 1, z), z])], true)} fill={color} stroke={color} />
          <path d={l.linea([...hondos.map((x): P3 => [x, alto(k, Z1 + x), Z1]), ...[...hondos].reverse().map((x): P3 => [x, alto(k + 1, Z1 + x), Z1])], true)} fill={["#123f5b", "#0a2f47", "#051f31"][k]} />
          {k > 0 && <path d={l.linea(pasos.map((z): P3 => [0, alto(k, z), z]))} fill="none" stroke="#5b93b3" strokeWidth="1.4" opacity=".5" />}
        </g>
      ))}
      <Piedras x={[262, 548]} y={[372, 570]} n={17} semilla={5} baja={(x) => (x - 290) * 0.168} libre={(x) => Math.abs(x - VX) > 66} />
      <path d={l.linea([[0, LIMITES[0], Z0], [0, FONDO, Z0], [0, FONDO, Z1], [X1, FONDO, Z1], [X1, LIMITES[0], Z1]]) + l.linea([[0, FONDO, Z1], [0, 0, Z1]])} fill="none" stroke={AZUL} strokeWidth="1.4" strokeLinejoin="round" />
      {/* piso de concreto */}
      <Bloque c={c} l={l} t={HIERRO} x={[0, X1]} y={[LIMITES[0], 0]} z={[Z0, Z1]} />
    </>
  );
}

/** El registro partido a la mitad: concreto, hueco y tapa. */
function Registro() {
  const c = cap("r");
  const [a, b] = [ZR - 0.62, ZR + 0.62];
  const arco = (y: number, r: number, n = 18): P3[] => Array.from({ length: n + 1 }, (_, k) => [r * Math.sin((k * Math.PI) / n), y, ZR - r * Math.cos((k * Math.PI) / n)]);
  const boca = l.linea([[0, 0.1, ZR - RADIO], [0, PISO_POZO, ZR - RADIO], [0, PISO_POZO, ZR + RADIO], [0, 0.1, ZR + RADIO]], true);
  const [xi, xd] = [l.xy([0, 0, ZR - RADIO])[0], l.xy([0, 0, ZR + RADIO])[0]];
  return (
    <>
      {/* afuera solo asoma el brocal; abajo, el concreto cortado al ras del terreno */}
      <Bloque c={c} l={l} t={ACERO} x={[0, 0.74]} y={[0, 0.1]} z={[a, b]} luz={0.1} />
      <path d={pared(0, [PISO_POZO - 0.08, 0.1], [a, b])} fill={tono(ACERO, 0.74)} stroke={AZUL} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={[a + 0.05, a + 0.13, b - 0.15, b - 0.07].map((z) => l.linea([[0, -0.9, z], [0, -0.06, z + 0.03]])).join("")} stroke={AZUL} strokeWidth="1" opacity=".35" />
      <clipPath id="tf-boca">
        <path d={boca} />
      </clipPath>
      <linearGradient id="tf-pozo" gradientUnits="userSpaceOnUse" x1={red(xi)} y1="0" x2={red(xd)} y2="0">
        <stop offset="0" stopColor="#0a2536" />
        <stop offset=".55" stopColor="#4d7690" />
        <stop offset="1" stopColor="#8fb2c6" />
      </linearGradient>
      <g clipPath="url(#tf-boca)">
        <path d={boca} fill="url(#tf-pozo)" />
        <path d={l.linea(arco(PISO_POZO, RADIO), true)} fill={CAPAS[0]} stroke={AZUL} strokeWidth="1" />
        <path d={l.linea(arco(-0.36, RADIO)) + l.linea(arco(-0.68, RADIO))} fill="none" stroke={AZUL} strokeWidth="1" opacity=".45" />
      </g>
      <path d={boca} fill="none" stroke={AZUL} strokeWidth="1.3" />
      {/* media tapa, puesta */}
      <path d={l.linea(arco(0.18, 0.5), true)} fill={tono(MARINO, 0.74)} stroke={AZUL} strokeWidth="1.1" />
      <path d={l.linea([[0, 0.1, ZR - 0.5], [0, 0.1, ZR + 0.5], [0, 0.18, ZR + 0.5], [0, 0.18, ZR - 0.5]], true)} fill={tono(MARINO, 0.3)} stroke={AZUL} strokeWidth="1.1" strokeLinejoin="round" />
      <path d={linea3(l, [[0.2, 0.19, ZR - 0.12], [0.2, 0.27, ZR - 0.1], [0.2, 0.27, ZR + 0.1], [0.2, 0.19, ZR + 0.12]], 4)} fill="none" stroke={AZUL} strokeWidth="4.4" strokeLinecap="round" />
      <path d={linea3(l, [[0.2, 0.19, ZR - 0.12], [0.2, 0.27, ZR - 0.1], [0.2, 0.27, ZR + 0.1], [0.2, 0.19, ZR + 0.12]], 4)} fill="none" stroke={tono(HIERRO, 0.8)} strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

/* ---------- equipos ---------- */

/** Rectángulo sobre una pared que da al frente. */
const pared = (x: number, [y0, y1]: XY, [z0, z1]: XY) => l.linea([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], true);

function Tanque() {
  const c = cap("k");
  const [cx, cz, r, h] = [1.06, -1.3, 0.94, 1.72];
  const p = parado(OJO, [cx, 0, cz]);
  /** Media vuelta que da al frente, a una altura. */
  const aro = (y: number, R = r) => l.linea(Array.from({ length: 25 }, (_, k): P3 => { const g = (k / 24 - 0.5) * Math.PI + Math.PI / 6; return [cx - R * Math.cos(g), y, cz + R * Math.sin(g)]; }));
  const esc = (g: number): P3 => [cx - (r + 0.05) * Math.cos(g), 0, cz + (r + 0.05) * Math.sin(g)];
  const [e0, e1] = [esc(0.5), esc(0.72)];
  const sube = (q: P3, y: number): P3 => [q[0], y, q[2]];
  return (
    <>
      <Tubo c={c} id="b" l={p} t={HIERRO} r={1.03} de={0} a={0.12} />
      <Tubo c={c} id="c" l={p} t={ACERO} r={r} de={0.12} a={h} />
      <path d={aro(0.62) + aro(1.12)} fill="none" stroke={AZUL} strokeWidth="1.2" opacity=".55" />
      <Tubo c={c} id="t" l={p} t={ACERO} r={r} r2={0.12} de={h} a={h + 0.24} />
      <Tubo c={c} id="v" l={p} t={MARINO} r={0.09} de={h + 0.22} a={h + 0.42} />
      {/* barandal */}
      <path d={l.linea([...Array.from({ length: 33 }, (_, k): P3 => [cx + r * Math.cos((k * Math.PI) / 16), h + 0.24, cz + r * Math.sin((k * Math.PI) / 16)])]) + Array.from({ length: 14 }, (_, k): P3 => [cx + r * Math.cos((k * Math.PI) / 7), h, cz + r * Math.sin((k * Math.PI) / 7)]).map((q) => l.linea([q, sube(q, h + 0.24)])).join("")} fill="none" stroke={AZUL} strokeWidth="1.5" opacity=".8" />
      {/* escalera */}
      <path d={l.linea([sube(e0, 0.14), sube(e0, h + 0.24)]) + l.linea([sube(e1, 0.14), sube(e1, h + 0.24)])} stroke={AZUL} strokeWidth="2.2" fill="none" />
      <path d={Array.from({ length: 12 }, (_, k) => l.linea([sube(e0, 0.26 + k * 0.13), sube(e1, 0.26 + k * 0.13)])).join("")} stroke={AZUL} strokeWidth="1.5" fill="none" />
      {/* salida con su válvula */}
      <Bloque c={c} l={l} t={MARINO} x={[0.02, 0.2]} y={[0.24, 0.36]} z={[-1.98, -1.86]} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.02, 0.04]} y={[0.18, 0.42]} z={[-2.04, -1.8]} />
      <Bloque c={c} l={l} t={HIERRO} x={[0.06, 0.18]} y={[0.5, 0.96]} z={[-1.28, -0.86]} luz={0.05} />
      <Raya c={c} ancho={2} d={l.linea([[0.06, 0.84, -1.2], [0.06, 0.84, -0.94]]) + l.linea([[0.06, 0.72, -1.2], [0.06, 0.72, -0.94]]) + l.linea([[0.06, 0.6, -1.2], [0.06, 0.6, -1.04]])} />
      <Oreja en={[0.1, 0.26, -0.9]} />
    </>
  );
}

/** Zapata donde se atornilla el conductor al equipo. */
function Oreja({ en: [x, y, z] }: { en: P3 }) {
  const c = cap("o");
  return (
    <>
      <Bloque c={c} l={l} t={HIERRO} x={[x - 0.04, x + 0.02]} y={[y - 0.08, y + 0.08]} z={[z - 0.09, z + 0.09]} />
      <circle cx={red(l.xy([x - 0.04, y, z])[0])} cy={red(l.xy([x - 0.04, y, z])[1])} r="3" fill={AZUL} />
    </>
  );
}

/** Muro con la barra de tierra: aquí se juntan los cables de toda la planta. */
function BarraDeTierra() {
  const c = cap("g");
  const zs = [-1.86, -1.56, -1.26, -0.96];
  return (
    <>
      <Bloque c={c} l={l} t={HIERRO} x={[0.34, 0.62]} y={[0, 1.95]} z={[-2.45, -0.1]} luz={-0.12} />
      <Raya c={c} ancho={1} d={Array.from({ length: 6 }, (_, k) => l.linea([[0.34, 0.28 + k * 0.28, -2.45], [0.34, 0.28 + k * 0.28, -0.1]])).join("") + Array.from({ length: 7 }, (_, k) => [-2.2, -1.7, -1.2, -0.7, -0.25].map((z) => { const q = z + (k % 2 ? 0.24 : 0); return q < -0.1 ? l.linea([[0.34, k * 0.28, q], [0.34, Math.min(1.95, (k + 1) * 0.28), q]]) : ""; }).join("")).join("")} luz={undefined} />
      {/* charola por donde bajan */}
      <Bloque c={c} l={l} t={MARINO} x={[0.12, 0.34]} y={[1.62, 1.78]} z={[-2.45, -0.1]} />
      {zs.map((z) => (
        <Cable key={z} d={linea3(l, [[0.2, 1.62, z], [0.2, 1.05, z]])} ancho={4.6} color="#6f98b0" />
      ))}
      {[-2.02, -0.5].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[0.2, 0.34]} y={[0.86, 1.0]} z={[z - 0.07, z + 0.07]} />
      ))}
      <Bloque c={c} l={l} t={ACERO} x={[0.13, 0.2]} y={[0.8, 1.06]} z={[-2.2, -0.34]} luz={0.2} />
      {[...zs, -0.62].map((z) => (
        <circle key={z} cx={red(l.xy([0.13, 0.93, z])[0])} cy={red(l.xy([0.13, 0.93, z])[1])} r="4.4" fill={tono(MARINO, 0.3)} stroke={AZUL} />
      ))}
    </>
  );
}

const T_TRAFO = 0.68;
function TrafoEnSuBase() {
  const k = (OJO.escala / 120) * T_TRAFO;
  const [x, y] = l.xy([0.42, 0.14 - PISO * T_TRAFO, -1.52]);
  const c = cap("f");
  return (
    <>
      <Bloque c={c} l={l} t={HIERRO} x={[0.1, 1.34]} y={[0, 0.14]} z={[-2.4, -0.28]} />
      <g transform={`translate(${red(x - 428 * k)} ${red(y - 266 * k)}) scale(${Math.round(k * 1000) / 1000})`}>
        <Transformador c={c} />
      </g>
      <Oreja en={[0.3, 0.42, -0.42]} />
    </>
  );
}

function Gabinete() {
  const c = cap("t");
  const [x, z0, z1, zm] = [0.3, -2.3, -0.42, -1.3];
  const [y0, y1] = [0.14, 1.95];
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[x + 0.04, 1.06]} y={[0, y0]} z={[z0 + 0.04, z1 - 0.04]} />
      <Bloque c={c} l={l} t={ACERO} x={[x, 1.1]} y={[y0, y1]} z={[z0, z1]} luz={0.1} />
      <Raya c={c} ancho={1.4} d={pared(x, [y0 + 0.08, y1 - 0.08], [z0 + 0.07, zm - 0.04]) + pared(x, [y0 + 0.08, y1 - 0.08], [zm + 0.04, z1 - 0.07])} />
      <Raya c={c} ancho={2.2} d={[z0 + 0.24, zm + 0.2].flatMap((z) => Array.from({ length: 5 }, (_, i) => l.linea([[x, y0 + 0.3 + i * 0.07, z], [x, y0 + 0.3 + i * 0.07, z + 0.48]]))).join("")} />
      <Raya c={c} relleno={tono(MARINO, 0.1)} d={pared(x, [1.42, 1.72], [z0 + 0.22, z0 + 0.68])} />
      <Raya c={c} ancho={2} luz={0.85} d={l.linea([[x, 1.52, z0 + 0.3], [x, 1.6, z0 + 0.4], [x, 1.54, z0 + 0.48], [x, 1.64, z0 + 0.6]])} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={red(l.xy([x, 1.6, zm + 0.24 + k * 0.17])[0])} cy={red(l.xy([x, 1.6, zm + 0.24 + k * 0.17])[1])} r="4.6" fill={tono(HIERRO, 0.9)} stroke={AZUL} />
      ))}
      {[0, 1].map((k) => (
        <Bloque key={k} c={c} l={l} t={MARINO} x={[x - 0.03, x]} y={[1.0 - k * 0.0, 1.34]} z={[zm + 0.2 + k * 0.3, zm + 0.38 + k * 0.3]} />
      ))}
      <Bloque c={c} l={l} t={MARINO} x={[x - 0.05, x]} y={[0.94, 1.14]} z={[zm - 0.16, zm - 0.1]} />
      <Bloque c={c} l={l} t={MARINO} x={[x - 0.05, x]} y={[0.68, 0.88]} z={[zm + 0.1, zm + 0.16]} />
      <Bloque c={c} l={l} t={ACERO} x={[0.55, 0.85]} y={[y1, y1 + 0.2]} z={[-1.55, -1.1]} />
      <Oreja en={[x, 0.32, -0.62]} />
    </>
  );
}

/** Marco de una nave: dos columnas de acero, la viga y su techo de lámina. */
function Estructura() {
  const c = cap("e");
  const col = (z: number) => (
    <g key={z}>
      <Bloque c={c} l={l} t={HIERRO} x={[0.24, 0.96]} y={[0, 0.12]} z={[z - 0.32, z + 0.32]} />
      <Bloque c={c} l={l} t={MARINO} x={[0.32, 0.88]} y={[0.12, 0.17]} z={[z - 0.25, z + 0.25]} />
      <Bloque c={c} l={l} t={ACERO} x={[0.76, 0.81]} y={[0.17, 1.72]} z={[z - 0.17, z + 0.17]} />
      <Bloque c={c} l={l} t={MARINO} x={[0.45, 0.76]} y={[0.17, 1.72]} z={[z - 0.03, z + 0.03]} luz={0.1} />
      <Bloque c={c} l={l} t={ACERO} x={[0.4, 0.45]} y={[0.17, 1.72]} z={[z - 0.17, z + 0.17]} luz={0.1} />
    </g>
  );
  return (
    <>
      {[-1.6, 2.28].map(col)}
      {/* viga */}
      <Bloque c={c} l={l} t={MARINO} x={[0.4, 0.81]} y={[1.72, 1.77]} z={[-1.86, 2.54]} />
      <Bloque c={c} l={l} t={ACERO} x={[0.58, 0.62]} y={[1.77, 2.0]} z={[-1.86, 2.54]} />
      <Bloque c={c} l={l} t={MARINO} x={[0.4, 0.81]} y={[2.0, 2.05]} z={[-1.86, 2.54]} />
      <Raya c={c} ancho={1.4} d={[-0.62, 0.34, 1.3].map((z) => l.linea([[0.58, 1.77, z], [0.58, 2.0, z]])).join("")} />
      {/* lámina */}
      <Bloque c={c} l={l} t={HIERRO} x={[0.1, 1.5]} y={[2.05, 2.12]} z={[-2.2, 2.72]} />
      <Raya c={c} ancho={1.2} d={Array.from({ length: 20 }, (_, k) => l.linea([[0.1, 2.12, -2 + k * 0.24], [1.5, 2.12, -2 + k * 0.24]])).join("")} />
      <Oreja en={[0.38, 0.5, -1.6]} />
    </>
  );
}

const PUNTA: P3 = [0.62, 2.52, -1.2];
function NaveConPararrayos() {
  const c = cap("n");
  const [x, y1, z0, z1] = [0.34, 1.2, -2.5, 0.1];
  return (
    <>
      <Bloque c={c} l={l} t={ACERO} x={[x, 1.9]} y={[0, y1]} z={[z0, z1]} luz={0.1} />
      <Raya c={c} ancho={1} d={Array.from({ length: 15 }, (_, k) => l.linea([[x, 0.04, z0 + 0.16 + k * 0.163], [x, y1 - 0.04, z0 + 0.16 + k * 0.163]])).join("")} />
      {/* portón y ventanas */}
      <Raya c={c} relleno={tono(MARINO, 0.34)} d={pared(x, [0, 0.8], [-2.2, -1.36])} />
      <Raya c={c} ancho={1.4} luz={0.3} d={Array.from({ length: 6 }, (_, k) => l.linea([[x, 0.12 + k * 0.12, -2.2], [x, 0.12 + k * 0.12, -1.36]])).join("")} />
      <Raya c={c} relleno={tono(MARINO, 0.12)} d={pared(x, [0.66, 0.92], [-1.12, -0.66])} />
      <Bloque c={c} l={l} t={HIERRO} x={[x - 0.08, 1.98]} y={[y1, y1 + 0.12]} z={[z0 - 0.08, z1 + 0.08]} />
      {/* mástil y punta */}
      <Tubo c={c} id="m0" l={parado(OJO, [PUNTA[0], 0, PUNTA[2]])} t={MARINO} r={0.12} de={y1 + 0.12} a={y1 + 0.2} />
      <Tubo c={c} id="m1" l={parado(OJO, [PUNTA[0], 0, PUNTA[2]])} t={ACERO} r={0.04} de={y1 + 0.2} a={2.28} />
      <Tubo c={c} id="m2" l={parado(OJO, [PUNTA[0], 0, PUNTA[2]])} t={HIERRO} r={0.05} r2={0.004} de={2.28} a={PUNTA[1]} cara={false} />
      <Raya c={c} ancho={3} d={[[-0.17, 0], [0.17, 0], [0, 0.17]].map(([dx, dz]) => l.linea([[PUNTA[0], 2.2, PUNTA[2]], [PUNTA[0] + dx, 2.28, PUNTA[2] + dz], [PUNTA[0] + dx * 1.2, 2.44, PUNTA[2] + dz * 1.2]])).join("")} />
    </>
  );
}

/* ---------- caminos ---------- */

type Falla = "suelto" | "oxido" | "roto" | "floja" | "corroido" | "quebrado";

interface Camino {
  Equipo: () => React.ReactNode;
  /** Hasta donde llega la corriente cuando falla. */
  vivo: P3[];
  /** De ahí en adelante, hasta la abrazadera. Vacío si el corte está en el electrodo. */
  resto: P3[];
  falla: Falla;
  /** Dónde está el corte, en pantalla. */
  corte: XY;
  /** Grapas que fijan el cable a la pared. */
  grapas?: P3[];
}

const bajo = (z: number): P3[] => [[0, 0, z], [0, HONDO, z]];

const CAMINOS: Record<ClavePunto, Camino> = {
  tanque: { Equipo: Tanque, vivo: [[0.05, 0.26, -0.9], [0, 0.1, -0.9], ...bajo(-0.9), [0, HONDO, -0.16]], resto: [[0, HONDO - 0.04, 0.1], LLEGA], falla: "roto", corte: l.xy([0, HONDO, -0.04]) },
  registro: { Equipo: BarraDeTierra, vivo: [[0.12, 0.93, -0.62], [0.12, 0.3, -0.62], [0, 0.06, -0.62], ...bajo(-0.62), LLEGA], resto: [], falla: "corroido", corte: [VX, V0 + (V1 - V0) * 0.62] },
  transformador: { Equipo: TrafoEnSuBase, vivo: [[0.24, 0.42, -0.42], [0.06, 0.4, -0.36], [0.02, 0.1, -0.3], ...bajo(-0.3), [0, HONDO, ZR - 0.3]], resto: [], falla: "floja", corte: l.xy([0, HONDO, ZR - 0.16]) },
  tablero: { Equipo: Gabinete, vivo: [], resto: [[0.12, 0.2, -0.52], [0.04, 0.06, -0.5], ...bajo(-0.5), LLEGA], falla: "suelto", corte: l.xy([0.2, 0.27, -0.58]) },
  estructura: { Equipo: Estructura, vivo: [], resto: [[0.34, 0.5, -1.6], [0.2, 0.46, -1.56], [0.18, 0.16, -1.5], [0.04, 0.1, -1.42], ...bajo(-1.36), LLEGA], falla: "oxido", corte: l.xy([0.34, 0.5, -1.6]) },
  pararrayos: {
    Equipo: NaveConPararrayos,
    vivo: [[PUNTA[0] - 0.05, 2.24, PUNTA[2]], [PUNTA[0] - 0.05, 1.34, PUNTA[2]], [0.24, 1.33, -0.36], [0.24, 1.18, -0.36], [0.3, 1.08, -0.36], [0.3, 0.16, -0.36], [0, 0.04, -0.34], ...bajo(-0.34), LLEGA],
    resto: [],
    falla: "quebrado",
    corte: [VX, V0 + (V1 - V0) * QUIEBRE],
    grapas: [0.9, 0.6, 0.3].map((y) => [0.3, y, -0.36] as P3),
  },
};

/** Todo el conductor, del equipo a la abrazadera. */
const entero = (k: ClavePunto) => {
  const { vivo, resto } = CAMINOS[k];
  if (k === "tablero") return linea3(l, [[0.25, 0.32, -0.62], ...resto]);
  if (k === "transformador") return linea3(l, [...vivo, LLEGA]);
  if (k === "tanque") return linea3(l, [...vivo.slice(0, -1), LLEGA]);
  return linea3(l, [...vivo, ...resto]);
};

/** Mancha de óxido sobre la unión con la columna. */
function Oxido({ en: [x, y] }: { en: XY }) {
  return (
    <g transform={`translate(${red(x)} ${red(y)}) scale(.8)`}>
      <path d="M-15 -9L-9 -16L1 -13L9 -17L15 -8L12 2L16 9L7 15L3 24L-2 14L-9 19L-10 9L-17 4z" fill="#7b4426" stroke="#3d2110" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-9 -8L-3 -10L2 -5L-3 1L-9 -1zM4 -8L10 -9L10 -2L5 -2zM-6 5L1 4L3 9L-3 11z" fill="#b06a3a" />
      <path d="M-11 2h.01M8 6h.01M-1 -12h.01M4 1h.01" stroke="#2c160a" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

function ConFalla({ punto }: { punto: ClavePunto }) {
  const { resto, falla, corte } = CAMINOS[punto];
  return (
    <>
      <use href={falla === "corroido" ? "#tf-v-corroido" : falla === "quebrado" ? "#tf-v-quebrado" : "#tf-v-sano"} />
      {resto.length > 0 && <Cable muerto d={linea3(l, resto)} />}
      {falla === "floja" ? (
        <>
          <Abrazadera x={VX + 5} y={YA + 17} floja />
          <Hilos en={l.xy([0, HONDO, ZR - 0.3])} hacia={14} />
        </>
      ) : (
        <Abrazadera x={VX} y={YA} />
      )}
      {falla === "roto" && (
        <>
          <Hilos en={l.xy([0, HONDO, -0.16])} hacia={8} />
          <Hilos en={l.xy(resto[0])} hacia={192} color="#c7d6df" />
        </>
      )}
      {falla === "suelto" && <Hilos en={l.xy(resto[0])} hacia={214} color="#c7d6df" />}
      {falla === "oxido" && <Oxido en={corte} />}
    </>
  );
}

/** Los electrodos que se agregan en paralelo, separados del dañado y unidos a la red. */
const NUEVOS = [0.24, 2.28];
function EnParalelo() {
  const [a, b] = NUEVOS.map((z) => ({ x: l.xy([0, 0, z])[0], y: l.xy([0, HONDO, z])[1], z }));
  return (
    <>
      <Cable d={linea3(l, [[0, HONDO, ZR + 0.1], [0, HONDO, b.z]])} />
      {[a, b].map((v, i) => (
        <g key={v.z}>
          <Reparto x={v.x} y0={v.y + 40} y1={v.y + 205} paso={13} />
          <Varilla id={`tfn${i}`} x={v.x} y0={v.y - 12} y1={v.y + 222} />
          <Abrazadera x={v.x} y={v.y} />
        </g>
      ))}
    </>
  );
}

/* ---------- surtido ---------- */

/** Todo lo que se dibuja, una sola vez. No se ve: de aquí lo toman botones y escenas. */
export function SurtidoPuntos({ claves = CLAVES_PUNTO }: { claves?: ClavePunto[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="tf-suelo">
          <Terreno />
          <Registro />
        </g>
        {(["sano", "corroido", "quebrado"] as const).map((e) => (
          <g key={e} id={`tf-v-${e}`}>
            <Varilla id={`tfv${e[0]}`} x={VX} y0={V0} y1={V1} estado={e} dano={e === "quebrado" ? QUIEBRE : 0.4} />
          </g>
        ))}
        <g id="tf-reparto">
          <Reparto x={VX} y0={V0 + 74} y1={V1 - 14} />
        </g>
        {claves.map((k) => {
          const { Equipo, vivo, grapas } = CAMINOS[k];
          return (
            <g key={k}>
              <g id={`tf-${k}`}>
                <Equipo />
              </g>
              <g id={`tf-${k}-vivo`}>{vivo.length > 0 && <Cable d={linea3(l, vivo)} />}</g>
              <g id={`tf-${k}-falla`}>
                <ConFalla punto={k} />
              </g>
              <g id={`tf-${k}-entero`}>
                <Cable d={entero(k)} />
              </g>
              <g id={`tf-${k}-sano`}>
                <use href={k === "registro" ? "#tf-v-corroido" : "#tf-v-sano"} />
                {k === "registro" && <EnParalelo />}
                <Abrazadera x={VX} y={YA} />
              </g>
              {grapas && <path id={`tf-${k}-grapas`} d={grapas.map((p) => { const [x, y] = l.xy(p); return `M${red(x - 8)} ${red(y - 3)}l16 5`; }).join("")} stroke={AZUL} strokeWidth="5" strokeLinecap="round" />}
            </g>
          );
        })}
        <clipPath id="tf-lupa">
          <circle cx={LX} cy={LY} r={LR} />
        </clipPath>
        <g id="tf-b-registro">
          <IconoRegistro />
        </g>
      </defs>
    </svg>
  );
}

/* ---------- escena ---------- */

/** La lupa va siempre en el mismo lugar: abajo a la izquierda, donde el terreno está libre. */
const [LX, LY, LR] = [142, 542, 96];
const AUMENTO = 2.7;

function Lupa({ punto, falla }: { punto: ClavePunto; falla: boolean }) {
  const foco: XY = !falla && punto === "registro" ? l.xy([0, HONDO, NUEVOS[0]]) : CAMINOS[punto].corte;
  const [fx, fy] = foco;
  const n = Math.hypot(LX - fx, LY - fy);
  const orilla = [fx + ((LX - fx) * (n - LR)) / n, fy + ((LY - fy) * (n - LR)) / n];
  /* la guía sale de la orilla del anillo chico y llega a la de la lupa */
  const guia = `M${red(fx + ((LX - fx) * 21) / n)} ${red(fy + ((LY - fy) * 21) / n)}L${red(orilla[0])} ${red(orilla[1])}`;
  const s = [LX - LR * 0.72, LY - LR * 0.72];
  return (
    <>
      <path d={guia} stroke={AZUL} strokeWidth="6" />
      <path d={guia} stroke="#fff" strokeWidth="2.6" />
      <circle cx={red(fx)} cy={red(fy)} r="21" fill="none" stroke={AZUL} strokeWidth="6" />
      <circle cx={red(fx)} cy={red(fy)} r="21" fill="none" stroke="#fff" strokeWidth="2.6" />
      <circle cx={LX} cy={LY} r={LR} fill={CAPAS[1]} />
      <g clipPath="url(#tf-lupa)">
        <g transform={`translate(${red(LX - fx * AUMENTO)} ${red(LY - fy * AUMENTO)}) scale(${AUMENTO})`}>
          <use href="#tf-suelo" />
          <use href={`#tf-${punto}`} />
          <use href={`#tf-${punto}-${falla ? "vivo" : "entero"}`} />
          <use href={`#tf-${punto}-${falla ? "falla" : "sano"}`} />
        </g>
      </g>
      <circle cx={LX} cy={LY} r={LR} fill="none" stroke={AZUL} strokeWidth="8" />
      <circle cx={LX} cy={LY} r={LR} fill="none" stroke="#fff" strokeWidth="4" />
      <Sello x={s[0]} y={s[1]} cumple={!falla} r={22} />
    </>
  );
}

export interface EscenaPuntoProps {
  punto: ClavePunto;
  /** Qué pasó, junto al corte: "Cable roto". */
  causa: string;
  /** Lo que dice ya corregido: "Llega a tierra". */
  corregido: string;
  /** Nombre de lo enterrado: "Electrodo". */
  electrodo?: string;
}

/**
 * El dibujo grande: el equipo, su camino a tierra y la lupa en el corte. Trae
 * los dos estados; se ve uno u otro según `data-estado="falla" | "bien"` en
 * cualquier elemento que lo contenga. Sin ese atributo se ve la falla.
 */
export function EscenaPunto({ punto, causa, corregido, electrodo }: EscenaPuntoProps) {
  const grapas = CAMINOS[punto].grapas && <use href={`#tf-${punto}-grapas`} />;
  return (
    <svg viewBox={CUADRO_PUNTO} className="h-auto w-full" aria-hidden="true">
      <use href="#tf-suelo" />
      <g className={css.asienta}>
        <use href={`#tf-${punto}`} />
      </g>
      <g className={css.soloFalla}>
        <use href={`#tf-${punto}-vivo`} className={css.corre} />
        <use href={`#tf-${punto}-falla`} />
        {grapas}
      </g>
      <g className={css.soloBien}>
        {punto !== "registro" && <use href="#tf-reparto" className={css.reparte} />}
        <use href={`#tf-${punto}-entero`} className={css.corre} />
        <use href={`#tf-${punto}-sano`} />
        {grapas}
      </g>
      {electrodo && (
        <g className={punto === "registro" ? css.soloFalla : undefined}>
          {punto === "tanque" && <Sello x={VX + 34} y={V0 + 122} cumple r={15} />}
          <Rotulo x={VX + (punto === "tanque" ? 55 : 66)} y={V0 + 130}>
            {electrodo}
          </Rotulo>
        </g>
      )}
      <g className={css.soloFalla}>
        <g className={css.abre}>
          <Lupa punto={punto} falla />
          <Placa x={LX + 8} y={LY + 82}>
            {causa}
          </Placa>
        </g>
      </g>
      <g className={css.soloBien}>
        <g className={css.abre}>
          <Lupa punto={punto} falla={false} />
          <Placa x={LX + 8} y={LY + 82}>
            {corregido}
          </Placa>
        </g>
      </g>
    </svg>
  );
}

/** El mismo dibujo, de cerca y sin lupa: el punto en rojo que se tocó en el plano. "pararrayos" pasa del límite con el electrodo entero. */
export function EscenaHallazgo({ dibujo }: { dibujo: "tanque" | "pararrayos" | "quebrado" }) {
  const punto = dibujo === "tanque" ? "tanque" : "pararrayos";
  const entero = dibujo === "pararrayos";
  const [x, y] = CAMINOS[punto].corte;
  return (
    <svg viewBox="100 215 520 371" className="h-auto w-full" aria-hidden="true">
      <use href="#tf-suelo" />
      <use href={`#tf-${punto}`} />
      <use href={`#tf-${punto}-vivo`} />
      <use href={`#tf-${punto}-${entero ? "sano" : "falla"}`} />
      {punto === "pararrayos" && <use href="#tf-pararrayos-grapas" />}
      {!entero && <circle cx={red(x)} cy={red(y)} r="25" fill="none" stroke="#fff" strokeWidth="3" />}
    </svg>
  );
}

/* ---------- botones ---------- */

function IconoRegistro() {
  const c = cap("i");
  const p = parado(OJO, [0, 0, 0]);
  return (
    <>
      <Bloque c={c} l={l} t={ACERO} x={[-0.62, 0.62]} y={[-0.22, 0]} z={[-0.62, 0.62]} luz={0.1} />
      <path d={l.linea(Array.from({ length: 28 }, (_, k): P3 => [0.43 * Math.cos((k * Math.PI) / 14), 0, 0.43 * Math.sin((k * Math.PI) / 14)]), true)} fill="#0a2536" stroke={AZUL} strokeWidth="1.2" />
      <Tubo c={c} id="v" l={p} t={ACERO} r={0.06} de={-0.1} a={0.02} />
      <Tubo c={c} id="t" l={parado(OJO, [0.18, 0.03, 0.62])} t={MARINO} r={0.48} de={0} a={0.08} cara={0.62} />
    </>
  );
}

/** Encuadre de cada equipo en su botón: [x, y, ancho] en el dibujo grande. */
const RECORTE: Record<ClavePunto, [number, number, number]> = {
  tanque: [22, 6, 400],
  registro: [166, 212, 250],
  transformador: [22, -14, 416],
  tablero: [2, 8, 386],
  estructura: [36, -42, 620],
  pararrayos: [18, -20, 430],
};

/** El dibujo chico del punto, para el botón o el contador: solo lo que está arriba del piso. */
export function IconoPunto({ punto, className }: { punto: ClavePunto; className?: string }) {
  const [x, y, w] = RECORTE[punto];
  return (
    <svg viewBox={`${x} ${y} ${w} ${w * 0.75}`} className={className ?? "h-auto w-full"} aria-hidden="true">
      <use href={punto === "registro" ? "#tf-b-registro" : `#tf-${punto}`} />
    </svg>
  );
}
