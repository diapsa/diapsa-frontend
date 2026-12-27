import type { ReactNode } from "react";
import { tono, type P3, type Tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Motor } from "../sensores/cuerpos";
import { Bloque, Raya, Tubo, alFondo, parado, type Capa } from "../termicas/trazos";
import { NARANJA, r1 } from "./calculos";

/**
 * Los equipos de la planta en una línea: acometida, medidor, transformador,
 * tablero, variador, motor, banco de capacitores y su reactor. Cada uno se
 * define una sola vez, parado en el origen, en SurtidoEnergia; donde haga falta
 * se toma con <use>. Todos comparten la misma vista, así que caben juntos en
 * cualquier acomodo.
 *
 * Ejes: z a lo ancho (a la derecha), y hacia arriba (el piso es 0), x al fondo.
 */

export const OJO: Ojo = { giro: 30, elevacion: 24, escala: 100, cx: 0, cy: 0 };
const COBRE: Tono = { sombra: [176, 84, 0], claro: [255, 214, 132] };
const l = vista(OJO);
const cap = (id: string): Capa => ({ id: `en${id}` });
type XY = [number, number];

/** Punto de la planta en pantalla, a 100 por unidad. */
export const lugar = (p: P3): XY => l.xy(p);

/** Rectángulo sobre una pared que da al frente. */
const frente = (x: number, [y0, y1]: XY, [z0, z1]: XY) => l.linea([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], true);
/** Círculo sobre esa misma pared. */
const disco = (x: number, y: number, z: number, r: number, n = 20) => l.linea(Array.from({ length: n }, (_, k): P3 => [x, y + r * Math.sin((k * 2 * Math.PI) / n), z + r * Math.cos((k * 2 * Math.PI) / n)]), true);
const rejilla = (x: number, y: number, [z0, z1]: XY, n = 5, paso = 0.07) => Array.from({ length: n }, (_, k) => l.linea([[x, y + k * paso, z0], [x, y + k * paso, z1]])).join("");

/** Tres hilos que llegan de la calle, colgados desde fuera del dibujo. */
const catenaria = (a: XY, b: XY, cuelga: number) => `M${r1(a[0])} ${r1(a[1])}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + cuelga)} ${r1(b[0])} ${r1(b[1])}`;

/* ---------- la entrada ---------- */

const HILOS: P3[] = [[-0.55, 2.98, 0], [0, 3.1, 0], [0.55, 2.98, 0]];

/** Poste de media tensión, con su cruceta y sus tres aisladores. */
function Poste() {
  const c = cap("p");
  const p = parado(OJO, [0, 0, 0]);
  return (
    <>
      {HILOS.map((q, k) => {
        const [x, y] = l.xy(q);
        return <path key={k} d={catenaria([x - 150, y - 34], [x, y], 20)} fill="none" stroke="#8fb2c6" strokeWidth="3" strokeLinecap="round" />;
      })}
      <Bloque c={c} l={l} t={HIERRO} x={[-0.26, 0.26]} y={[0, 0.14]} z={[-0.26, 0.26]} />
      <Tubo c={c} id="m" l={p} t={ACERO} r={0.12} r2={0.09} de={0.14} a={3} />
      <Tubo c={c} id="z" l={alFondo(OJO, [0, 2.7, -0.02])} t={MARINO} r={0.07} de={-0.74} a={0.74} />
      {[2, 1, 0].map((k) => (
        <Tubo key={k} c={c} id={`a${k}`} l={parado(OJO, HILOS[k])} t={HIERRO} r={0.09} r2={0.05} de={k === 1 ? -0.12 : -0.22} a={0.05} />
      ))}
    </>
  );
}

/** Torre de alta tensión: cuatro patas, celosía y tres crucetas. */
function Torre() {
  const alto = 3.7;
  const abre = (y: number) => 0.52 - (0.4 * y) / alto;
  const esq = (y: number): P3[] => ([[-1, -1], [-1, 1], [1, 1], [1, -1]] as XY[]).map(([a, b]) => [a * abre(y), y, b * abre(y)]);
  const pisos = [0, 0.95, 1.75, 2.4, 2.95, alto];
  const lados = [2, 3, 0, 1];
  const celosia = (k: number) => pisos.slice(1).map((y1, i) => {
    const [a, b] = [esq(pisos[i]), esq(y1)];
    const s = (k + 1) % 4;
    return l.linea([a[k], b[s]]) + l.linea([a[s], b[k]]) + l.linea([b[k], b[s]]);
  }).join("");
  const crucetas = [2.4, 2.95, 3.5];
  const hierro = (d: string, w: number, key: string) => (
    <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={AZUL} strokeWidth={w + 2.4} />
      <path d={d} stroke="#d8e6ef" strokeWidth={w} />
    </g>
  );
  return (
    <>
      {crucetas.map((y, k) => {
        const [x, py] = l.xy([-1.05, y - 0.16, 0]);
        return <path key={k} d={catenaria([x - 130, py - 34], [x, py], 18)} fill="none" stroke="#8fb2c6" strokeWidth="3" strokeLinecap="round" />;
      })}
      {esq(0).map(([x, , z], k) => <Bloque key={k} c={cap("w")} l={l} t={HIERRO} x={[x - 0.12, x + 0.12]} y={[0, 0.1]} z={[z - 0.12, z + 0.12]} />)}
      {lados.slice(0, 2).map((k) => hierro(celosia(k), 1.4, `f${k}`))}
      {lados.map((k) => hierro(l.linea([esq(0)[k], esq(alto)[k]]), 3.4, `p${k}`))}
      {lados.slice(2).map((k) => hierro(celosia(k), 1.8, `c${k}`))}
      {crucetas.map((y, k) => hierro(l.linea([[-1.05, y, 0], [0, y + 0.16, 0], [1.05, y, 0], [-1.05, y, 0], [-1.05, y - 0.16, 0]]) + l.linea([[1.05, y, 0], [1.05, y - 0.16, 0]]), 2.4, `r${k}`))}
    </>
  );
}

/** Gabinete de medición: aquí se conecta la planta con la red. */
function Medidor() {
  const c = cap("d");
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[-0.24, 0.24]} y={[0, 0.12]} z={[-0.36, 0.36]} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.28, 0.28]} y={[0.12, 1.5]} z={[-0.4, 0.4]} luz={0.08} />
      <Raya c={c} d={frente(-0.28, [0.22, 1.4], [-0.32, 0.32])} />
      <path d={disco(-0.28, 1, 0, 0.25, 26)} fill={tono(MARINO, 0.2)} stroke={AZUL} strokeWidth="1.2" />
      <path d={disco(-0.28, 1, 0, 0.19, 26)} fill="#fff" stroke={AZUL} strokeWidth="1" />
      <path d={l.linea([[-0.28, 0.92, 0], [-0.28, 1.1, 0.09]])} stroke={NARANJA} strokeWidth="3.4" strokeLinecap="round" />
      <Raya c={c} ancho={2} d={rejilla(-0.28, 0.36, [-0.2, 0.2], 4)} />
    </>
  );
}

/* ---------- transformador y tablero ---------- */

const BOQUILLAS = [-0.5, 0, 0.5];

/** Transformador en su base, con radiadores al frente y tres boquillas. */
function Transformador() {
  const c = cap("t");
  return (
    <>
      <Bloque c={c} l={l} t={HIERRO} x={[-0.78, 0.7]} y={[0, 0.12]} z={[-1.02, 1.02]} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.44, 0.52]} y={[0.2, 1.28]} z={[-0.86, 0.86]} luz={0.03} />
      {Array.from({ length: 9 }, (_, k) => -0.74 + k * 0.17).map((z) => (
        <Bloque key={z} c={c} l={l} t={ACERO} grueso={0.8} x={[-0.68, -0.44]} y={[0.32, 1.14]} z={[z, z + 0.07]} />
      ))}
      <Bloque c={c} l={l} t={MARINO} x={[-0.5, 0.58]} y={[1.28, 1.38]} z={[-0.92, 0.92]} />
      {BOQUILLAS.map((z, i) => {
        const p = parado(OJO, [0.05, 1.38, z]);
        return (
          <g key={z}>
            <Tubo c={c} id={`b${i}`} l={p} t={HIERRO} r={0.11} r2={0.08} de={0} a={0.34} />
            {[0.06, 0.16, 0.26].map((y, k) => <Tubo key={k} c={c} id={`f${i}${k}`} l={p} t={HIERRO} r={0.17 - k * 0.012} r2={0.1} de={y} a={y + 0.07} grueso={0.8} />)}
            <Tubo c={c} id={`c${i}`} l={p} t={MARINO} r={0.045} de={0.34} a={0.5} />
          </g>
        );
      })}
    </>
  );
}

/** Tablero general de dos secciones: medidor, interruptores y rejillas. */
function Tablero() {
  const c = cap("q");
  const x = -0.44;
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[x + 0.04, 0.44]} y={[0, 0.12]} z={[-0.86, 0.86]} />
      <Bloque c={c} l={l} t={ACERO} x={[x, 0.46]} y={[0.12, 2.16]} z={[-0.9, 0]} luz={0.08} />
      <Bloque c={c} l={l} t={ACERO} x={[x, 0.46]} y={[0.12, 2.16]} z={[0, 0.9]} luz={0.08} />
      <Raya c={c} d={frente(x, [0.22, 2.06], [-0.82, -0.08]) + frente(x, [0.22, 0.78], [0.08, 0.82]) + frente(x, [0.86, 1.42], [0.08, 0.82]) + frente(x, [1.5, 2.06], [0.08, 0.82])} />
      {[0.5, 1.14, 1.78].map((y) => (
        <g key={y}>
          <path d={frente(x, [y - 0.17, y + 0.17], [0.32, 0.6])} fill={tono(MARINO, 0.16)} stroke={AZUL} />
          <Bloque c={c} l={l} t={HIERRO} x={[x - 0.08, x]} y={[y, y + 0.12]} z={[0.42, 0.5]} />
        </g>
      ))}
      <path d={disco(x, 1.66, -0.45, 0.2, 24)} fill={tono(MARINO, 0.2)} stroke={AZUL} strokeWidth="1.2" />
      <path d={disco(x, 1.66, -0.45, 0.15, 24)} fill="#fff" stroke={AZUL} strokeWidth=".9" />
      <path d={l.linea([[x, 1.6, -0.45], [x, 1.75, -0.4]])} stroke={NARANJA} strokeWidth="3" strokeLinecap="round" />
      {[-0.62, -0.45, -0.28].map((z) => <path key={z} d={disco(x, 1.3, z, 0.04, 12)} fill={tono(HIERRO, 0.9)} stroke={AZUL} />)}
      <Raya c={c} ancho={2.2} d={rejilla(x, 0.4, [-0.66, -0.24], 6)} />
      <Bloque c={c} l={l} t={MARINO} x={[x - 0.05, x]} y={[0.98, 1.16]} z={[-0.2, -0.15]} />
    </>
  );
}

/* ---------- cargas ---------- */

/** Variador: gabinete angosto con su pantalla y una onda recortada. */
function Variador() {
  const c = cap("v");
  const x = -0.36;
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[x + 0.04, 0.34]} y={[0, 0.1]} z={[-0.4, 0.4]} />
      <Bloque c={c} l={l} t={ACERO} x={[x, 0.36]} y={[0.1, 1.72]} z={[-0.44, 0.44]} luz={0.08} />
      <Raya c={c} d={frente(x, [0.2, 1.62], [-0.36, 0.36])} />
      <path d={frente(x, [1, 1.5], [-0.27, 0.27])} fill={tono(MARINO, 0.02)} stroke={AZUL} strokeWidth="1.2" />
      <path d={l.linea([[-0.22, 0], [-0.17, 0.09], [-0.12, 0.04], [-0.07, 0.12], [-0.01, 0], [0.05, -0.12], [0.1, -0.04], [0.15, -0.09], [0.22, 0]].map(([z, y]): P3 => [x, 1.25 + y, z]))} fill="none" stroke={NARANJA} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {[-0.14, 0, 0.14].map((z) => <path key={z} d={frente(x, [0.8, 0.88], [z - 0.045, z + 0.045])} fill={tono(MARINO, 0.3)} stroke={AZUL} strokeWidth=".8" />)}
      <Raya c={c} ancho={2.2} d={rejilla(x, 0.3, [-0.24, 0.24], 5)} />
    </>
  );
}

const MotorDeLinea = () => <Motor c={cap("m")} id="m" o={OJO} en={[0, 0.72, 0.72]} r={0.46} largo={1.46} piso={0.1} flecha={0.26} />;

function MotorEnBase() {
  return (
    <>
      <Bloque c={cap("n")} l={l} t={HIERRO} x={[-0.6, 0.6]} y={[0, 0.1]} z={[-0.86, 0.96]} />
      <MotorDeLinea />
    </>
  );
}

/** Medidas del banco: el hueco punteado y el gabinete son la misma caja. */
const CAJA = { x: [-0.46, 0.46] as XY, y: [0, 1.36] as XY, z: [-0.8, 0.8] as XY };

/** Banco de capacitores, sin su puerta: seis botes con sus terminales. */
function BancoCapacitores() {
  const c = cap("b");
  const { x, y, z } = CAJA;
  const [y0, y1] = [0.12, y[1]];
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[x[0] + 0.04, x[1] - 0.02]} y={[0, y0]} z={[z[0] + 0.04, z[1] - 0.04]} />
      <Bloque c={c} l={l} t={ACERO} x={x} y={[y0, y1]} z={z} luz={0.06} />
      <path d={frente(x[0], [y0 + 0.08, y1 - 0.08], [z[0] + 0.08, z[1] - 0.08])} fill={tono(MARINO, 0.06)} stroke={AZUL} strokeWidth="1.2" />
      {[0.72, 0.24].map((base, fila) => [-0.44, 0, 0.44].map((q, k) => {
        const p = parado(OJO, [x[0] + 0.12, base, q]);
        return (
          <g key={`${fila}${k}`}>
            <Tubo c={c} id={`${fila}${k}`} l={p} t={HIERRO} r={0.15} de={0} a={0.36} />
            <path d={[-0.06, 0.06].map((d) => { const [a, b] = p.xy([0, d, 0.36]); return `M${r1(a)} ${r1(b)}v-7`; }).join("")} stroke={NARANJA} strokeWidth="3.4" strokeLinecap="round" />
          </g>
        );
      }))}
    </>
  );
}

/** Donde iría el banco. */
function HuecoBanco() {
  const { x: [x0, x1], y: [y0, y1], z: [z0, z1] } = CAJA;
  return (
    <g fill="none" stroke={NARANJA} strokeWidth="3" strokeDasharray="7 7" strokeLinejoin="round">
      <path d={frente(x0, [y0, y1], [z0, z1])} />
      <path d={l.linea([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]]) + l.linea([[x0, y1, z1], [x1, y1, z1]])} />
    </g>
  );
}

/** Reactor: tres bobinas de cobre en su núcleo. */
function Reactor() {
  const c = cap("r");
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[-0.26, 0.26]} y={[0, 0.16]} z={[-0.6, 0.6]} />
      {[-0.38, 0, 0.38].map((z, i) => {
        const p = parado(OJO, [0, 0.16, z]);
        return (
          <g key={z}>
            <Tubo c={c} id={`${i}`} l={p} t={COBRE} r={0.175} de={0} a={0.56} />
            <path
              d={[0.09, 0.18, 0.27, 0.36, 0.45].map((h) => p.linea(Array.from({ length: 13 }, (_, k): P3 => { const g = Math.PI * (5 / 6 + (k - 6) / 12); return [0.175 * Math.cos(g), 0.175 * Math.sin(g), h]; }))).join("")}
              fill="none"
              stroke={AZUL}
              strokeWidth="1.4"
              opacity=".7"
            />
          </g>
        );
      })}
      <Bloque c={c} l={l} t={MARINO} x={[-0.26, 0.26]} y={[0.72, 0.88]} z={[-0.6, 0.6]} />
    </>
  );
}

/* ---------- lo que se usa en la página ---------- */

export type Equipo = "poste" | "torre" | "medidor" | "transformador" | "tablero" | "variador" | "motor" | "banco" | "hueco" | "reactor";
const CUERPOS: Record<Equipo, () => ReactNode> = { poste: Poste, torre: Torre, medidor: Medidor, transformador: Transformador, tablero: Tablero, variador: Variador, motor: MotorEnBase, banco: BancoCapacitores, hueco: HuecoBanco, reactor: Reactor };
export const EQUIPOS = Object.keys(CUERPOS) as Equipo[];

/** Medio ancho y altura de cada equipo, para poner su sombra y su letrero. */
export const TALLA: Record<Equipo, { ancho: number; alto: number }> = {
  poste: { ancho: 0.4, alto: 3.1 },
  torre: { ancho: 0.7, alto: 3.7 },
  medidor: { ancho: 0.45, alto: 1.5 },
  transformador: { ancho: 1.05, alto: 1.9 },
  tablero: { ancho: 0.95, alto: 2.16 },
  variador: { ancho: 0.5, alto: 1.72 },
  motor: { ancho: 0.95, alto: 1.3 },
  banco: { ancho: 0.85, alto: 1.36 },
  hueco: { ancho: 0.85, alto: 1.36 },
  reactor: { ancho: 0.65, alto: 0.9 },
};

/** Va una sola vez en la página, antes de los dibujos: aquí viven los equipos. */
export function SurtidoEnergia({ equipos = EQUIPOS }: { equipos?: Equipo[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {equipos.map((e) => {
          const Cuerpo = CUERPOS[e];
          return (
            <g key={e} id={`en-${e}`}>
              <Cuerpo />
            </g>
          );
        })}
      </defs>
    </svg>
  );
}

/** Un equipo parado en un punto de la planta. */
export function Puesto({ e, en }: { e: Equipo; en: P3 }) {
  const [x, y] = l.xy(en);
  return <use href={`#en-${e}`} x={r1(x)} y={r1(y)} />;
}
