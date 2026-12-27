import type { ReactNode } from "react";
import type { P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, Hueco, MARINO, barrenos, vista, type Ojo } from "../balanceo/solidos";
import { Rueda } from "../balanceo/Piezas";
import { tono } from "../refaccion/impulsor";
import { Bloque, Tubo, parado, type Capa } from "../termicas/trazos";
import { Chumacera, Motor, puntosMotor } from "../sensores/cuerpos";
import { BANDA, MOVIDO, type ClaveFalla } from "./espectros";
import { LUPAS } from "./lupas";
import { Doble, Flecha3D, Gira, Mece, NARANJA, Plano, r1, sombra } from "./piezas";
import { Bandas, Base, DetalleReductor, GiroPolea, MotorConPoleas, Polea, Reductor, RE, RM, TramoDanado, XE, XM } from "./transmision";
import css from "./vibraciones.module.css";

/**
 * La máquina de cada falla. El motor nunca cambia; cambia lo que mueve: un
 * ventilador, un equipo por bandas, un reductor o una bomba. Cada una se mueve
 * en la dirección real de su falla, exagerada y en cámara lenta; lo que por
 * fuera no se ve va en una lupa.
 *
 * Con data-sana afuera queda la misma máquina ya bien: se quita lo dañado
 * (css.falla) y deja de sacudirse. No hay un dibujo aparte.
 *
 * Los cuerpos quietos se definen una vez en SurtidoMaquinas y se toman con
 * <use>. Todo se calcula en el servidor.
 */

export const CUADRO_MAQUINA = "0 0 600 470";

/* ---------- la vista y las medidas ---------- */

const o: Ojo = { giro: 30, elevacion: 17, escala: 97, cx: 356, cy: 296 };
const PISO = -0.98;
const MOTOR = { o, en: [0, 0, -1.45] as P3, r: 0.54, largo: 1.6, piso: PISO, flecha: 0.2 };
const ZV = 0.5;
const KV = 0.84;
const CHUMACERAS = [-0.5, 1.36];

/** Los cuatro rodamientos del motor y su ventilador, del lado libre del motor hacia allá. */
export const PUNTOS: P3[] = [...puntosMotor(MOTOR).map((p) => p.en).reverse(), ...CHUMACERAS.map((z) => [0, 0.27, z] as P3)];
export const VISTA = o;

const BaseLarga = ({ c, z = [-3.15, 1.75] }: { c: Capa; z?: [number, number] }) => (
  <Bloque c={c} l={vista(o)} t={HIERRO} x={[-0.86, 0.86]} y={[PISO - 0.18, PISO]} z={z} luz={-0.05} />
);

/** Motor con su mitad del acople. */
const MotorAcople = ({ c }: { c: Capa }) => (
  <>
    <Motor {...MOTOR} c={c} id="m" />
    <Tubo c={c} id="a1" l={vista(o)} t={ACERO} r={0.27} de={-1.27} a={-1.08} />
  </>
);

/** El ventilador hasta la rueda. */
const VentiladorAtras = ({ c }: { c: Capa }) => {
  const l = vista(o);
  return (
    <>
      <Tubo c={c} id="v1" l={l} t={ACERO} r={0.27} de={-1.03} a={-0.84} />
      <Tubo c={c} id="v2" l={l} t={HIERRO} r={0.11} de={-0.84} a={-0.66} />
      <Chumacera c={c} id="v3" o={o} en={[0, 0, CHUMACERAS[0]]} piso={PISO} r={0.27} />
      <Tubo c={c} id="v4" l={l} t={MARINO} r={0.11} de={-0.28} a={0.1} />
      <Rueda l={vista(o, [0, 0, ZV], KV)} id={`${c.id}v5`} />
    </>
  );
};

/** Lo que queda por delante de la rueda. */
const VentiladorFrente = ({ c }: { c: Capa }) => (
  <>
    <Tubo c={c} id="w1" l={vista(o)} t={MARINO} r={0.11} de={0.74} a={1.16} />
    <Chumacera c={c} id="w2" o={o} en={[0, 0, CHUMACERAS[1]]} piso={PISO} r={0.27} />
    <Tubo c={c} id="w3" l={vista(o)} t={MARINO} r={0.11} de={1.58} a={1.72} />
  </>
);

const Bomba = ({ c }: { c: Capa }) => {
  const l = vista(o);
  const alto = parado(o, [0, 0, 0.66]);
  return (
    <>
      <Tubo c={c} id="b0" l={l} t={ACERO} r={0.27} de={-1.03} a={-0.84} />
      <Tubo c={c} id="ba" l={l} t={HIERRO} r={0.11} de={-0.84} a={-0.62} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.27, 0.27]} y={[PISO, -0.2]} z={[-0.5, -0.04]} />
      <Tubo c={c} id="b1" l={l} t={ACERO} r={0.31} de={-0.62} a={-0.42} />
      <Tubo c={c} id="b2" l={l} t={MARINO} r={0.25} de={-0.42} a={0} cara={false} />
      <Tubo c={c} id="b3" l={l} t={ACERO} r={0.31} de={0} a={0.2} />
      <Tubo c={c} id="b4" l={l} t={HIERRO} r={0.17} de={0.2} a={0.38} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.48, 0.48]} y={[PISO, -0.5]} z={[0.44, 0.88]} />
      <Tubo c={c} id="b5" l={alto} t={ACERO} r={0.23} de={0.5} a={0.98} cara={false} />
      <Tubo c={c} id="b6" l={alto} t={ACERO} r={0.36} de={0.98} a={1.09} />
      <path d={alto.linea(alto.circulo(0.22, 1.09, 30), true)} fill={tono(MARINO, 0.05)} stroke={AZUL} />
      <Tubo c={c} id="b7" l={l} t={ACERO} r={0.76} de={0.38} a={0.94} />
      <path d={barrenos(l, 10, 0.66, 0.034, 0.94)} fill={AZUL} opacity=".75" />
      <Tubo c={c} id="b8" l={l} t={ACERO} r={0.3} de={0.94} a={1.24} cara={false} />
      <Tubo c={c} id="b9" l={l} t={ACERO} r={0.43} de={1.24} a={1.36} cara={0.9} />
      <Hueco l={l} t={MARINO} r={0.25} z={1.36} hondo={0.3} fondo={0.08} />
      <path d={barrenos(l, 8, 0.34, 0.03, 1.36)} fill={AZUL} />
    </>
  );
};

const CajaEngranes = ({ c }: { c: Capa }) => {
  const l = vista(o);
  const e = vista(o, [0.16, 0, 0]);
  return (
    <>
      <Tubo c={c} id="r1" l={l} t={ACERO} r={0.27} de={-1.03} a={-0.84} />
      <Tubo c={c} id="r2" l={l} t={HIERRO} r={0.11} de={-0.84} a={-0.5} />
      <Tubo c={c} id="r3" l={l} t={ACERO} r={0.28} de={-0.62} a={-0.48} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.8, 0.8]} y={[PISO, PISO + 0.12]} z={[-0.6, 1.2]} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.68, 0.68]} y={[PISO + 0.12, -0.05]} z={[-0.5, 1.1]} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.78, 0.78]} y={[-0.05, 0.06]} z={[-0.6, 1.2]} luz={0.1} />
      <path d={[-0.42, -0.06, 0.3, 0.66, 1.02].map((z) => l.linea([[-0.78, -0.11, z], [-0.78, 0.12, z]])).join("")} stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
      <Bloque c={c} l={l} t={ACERO} x={[-0.66, 0.66]} y={[0.06, 0.58]} z={[-0.48, 1.08]} luz={0.03} />
      <Bloque c={c} l={l} t={HIERRO} x={[-0.34, 0.34]} y={[0.58, 0.64]} z={[-0.1, 0.72]} luz={0.05} />
      <Tubo c={c} id="r4" l={e} t={ACERO} r={0.38} de={1.1} a={1.3} />
      <path d={barrenos(e, 8, 0.31, 0.028, 1.3, 0.5)} fill={AZUL} opacity=".8" />
      <Tubo c={c} id="r5" l={e} t={HIERRO} r={0.17} de={1.3} a={1.75} />
    </>
  );
};

/* ---------- los cuerpos, una sola vez en la página ---------- */

const REF = { base: "vb-base", motor: "vb-motor", atras: "vb-ventilador", frente: "vb-chumacera" } as const;
export const Usa = ({ de }: { de: keyof typeof REF }) => <use href={`#${REF[de]}`} />;

/** Va una sola vez en la página, antes de los dibujos. */
export function SurtidoMaquinas() {
  const c = { id: "vbs" };
  return (
    <svg width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <g id={REF.base}><BaseLarga c={c} /></g>
        <g id={REF.motor}><MotorAcople c={c} /></g>
        <g id={REF.atras}><VentiladorAtras c={c} /></g>
        <g id={REF.frente}><VentiladorFrente c={c} /></g>
      </defs>
    </svg>
  );
}

/* ---------- la rueda que gira ---------- */

/** Las aspas vistas por la boca, girando, y el material pegado si lo hay. */
function BocaQueGira({ material = false }: { material?: boolean }) {
  const l = vista(o, [0, 0, ZV], KV);
  const aspas = Array.from({ length: 15 }, (_, k) => {
    const a = (k / 15) * 2 * Math.PI;
    return `M${[[0.98, a], [0.84, a + 0.1]].map(([r, g]) => `${Math.round(r * Math.cos(g) * 1e3) / 1e3} ${Math.round(r * Math.sin(g) * 1e3) / 1e3}`).join("L")}`;
  }).join("");
  return (
    <>
      <Plano l={l} z={0.5}>
        <Gira alReves>
          <path d={aspas} stroke={AZUL} strokeWidth=".035" opacity=".55" />
        </Gira>
      </Plano>
      <Plano l={l} z={0.3}>
        <Gira alReves>
          <circle r=".21" fill="#c9dce8" stroke={AZUL} strokeWidth=".012" />
          <path d="M-.045 .2V.08H.045V.2z" fill={AZUL} />
        </Gira>
      </Plano>
      {material && (
        <g className={css.falla}><Plano l={l} z={0.52}>
          <Gira alReves>
            {/* arriba al arrancar: la rueda jala hacia donde está el material */}
            <path d="M-.44 .9C-.5 1.02 -.38 1.12 -.28 1.08C-.22 1.24 -.02 1.25 .04 1.14C.14 1.22 .32 1.16 .33 1.05C.46 1.04 .5 .9 .4 .84C.3 .72 .16 .78 .1 .76C0 .68 -.12 .72 -.16 .78C-.26 .72 -.42 .78 -.44 .9z" fill={NARANJA} stroke={AZUL} strokeWidth=".024" strokeLinejoin="round" />
            <path d="M-.3 .98q.06 .08 .16 .05M.02 1.02q.1 .08 .2 .01M-.16 .86q.08 .05 .16 0" fill="none" stroke="#fff" strokeWidth=".03" strokeLinecap="round" opacity=".75" />
          </Gira>
        </Plano></g>
      )}
    </>
  );
}

const Ventilador = ({ material }: { material?: boolean }) => (
  <>
    <Usa de="atras" />
    <BocaQueGira material={material} />
    <Usa de="frente" />
  </>
);

/** Se mece en redondo: de lado y de arriba abajo, con un cuarto de vuelta entre uno y otro. */
const EnRedondo = ({ cuanto, children }: { cuanto: number; children: ReactNode }) => (
  <Mece o={o} hacia={[0, cuanto, 0]}>
    <Mece o={o} hacia={[cuanto * 1.3, 0, 0]} desfase={-0.75}>
      {children}
    </Mece>
  </Mece>
);

const piso = sombra(o, [0, PISO - 0.2, -0.7], 268, 62);

/* ---------- una por falla ---------- */

function Desbalance() {
  return (
    <>
      <Usa de="base" />
      <EnRedondo cuanto={0.022}>
        <Usa de="motor" />
      </EnRedondo>
      <EnRedondo cuanto={0.075}>
        <Ventilador material />
      </EnRedondo>
      <g className={css.falla}>
        <Flecha3D o={o} en={[0, 1.42, ZV]} dir={[0, 0.42, 0]} ancho={12} />
        <Flecha3D o={o} en={[0.2, -0.1, 2.3]} dir={[0.72, 0, 0]} ancho={12} />
      </g>
    </>
  );
}

function Desalineacion() {
  const l = vista(o);
  const [ax, ay] = l.xy([0, 0, -1.05]);
  const linea = (de: number, a: number) => l.linea([[0, 0, de], [0, 0, a]]);
  const eje = (d: string) => (
    <>
      <path d={d} stroke="#fff" strokeWidth="7" opacity=".85" />
      <path d={d} stroke={NARANJA} strokeWidth="3.4" strokeDasharray="11 6" />
    </>
  );
  const chueco = `rotate(7.5 ${r1(ax)} ${r1(ay)})`;
  return (
    <>
      <Usa de="base" />
      <Mece o={o} hacia={[0, 0, -0.06]} como="empuja">
        <g transform={chueco} className={css.chueco}>
          <Usa de="motor" />
        </g>
      </Mece>
      <Mece o={o} hacia={[0, 0, 0.06]} como="empuja">
        <Ventilador />
      </Mece>
      {/* cada eje por su lado: no se encuentran en línea */}
      {eje(linea(-1.05, 2.35))}
      <g transform={chueco} className={css.chueco}>{eje(linea(-3.5, 2.2))}</g>
      <g className={css.falla}><Flecha3D o={o} en={[0, 0.95, -1.05]} dir={[0, 0, 0.82]} ancho={13} /></g>
    </>
  );
}

function Holgura() {
  return (
    <>
      <Usa de="base" />
      <EnRedondo cuanto={0.012}>
        <Usa de="motor" />
      </EnRedondo>
      <g className={css.brinca}>
        <Usa de="atras" />
        <BocaQueGira />
      </g>
      <Usa de="frente" />
    </>
  );
}

function BandasDanadas() {
  const v: Ojo = { giro: 56, elevacion: 15, escala: 113, cx: 312, cy: 258 };
  const c = { id: "vbb" };
  const dura = Math.round((1 / BANDA) * 1e3) / 1e3;
  const l = vista(v);
  return (
    <>
      {sombra(v, [0.1, -1.2, -0.7], 262, 74)}
      <Base o={v} c={c} />
      <Reductor o={v} c={c} />
      <DetalleReductor o={v} c={c} />
      <Mece o={v} hacia={[0.028, 0, 0]}>
        <MotorConPoleas o={v} c={c} />
        <Polea o={v} c={c} id="p" x={XE} r={RE} parte="atras" />
        <Polea o={v} c={c} id="q" x={XM} r={RM} parte="atras" />
        <Bandas o={v} />
        <g className={css.falla}><TramoDanado o={v} dura={dura} /></g>
        <Polea o={v} c={c} id="p" x={XE} r={RE} parte="frente" />
        <GiroPolea o={v} x={XE} r={RE} dura={Math.round((1 / MOVIDO) * 1e3) / 1e3} />
        <Polea o={v} c={c} id="q" x={XM} r={RM} parte="frente" />
        <GiroPolea o={v} x={XM} r={RM} dura={1} />
      </Mece>
      {/* corrida a la derecha: a la izquierda va el texto de la carátula */}
      <g transform="translate(140 -18)" className={css.falla}>
        <Doble a={l.xy([-0.8, 1.5, -0.2])} b={l.xy([0.8, 1.5, -0.2])} ancho={13} />
      </g>
    </>
  );
}

const Rodamiento = () => (
  <>
    <Usa de="base" />
    <g className={css.tiembla}>
      <Usa de="motor" />
    </g>
    <Ventilador />
  </>
);

const Engranes = () => (
  <>
    <Usa de="base" />
    <Usa de="motor" />
    <g className={css.tiembla}>
      <CajaEngranes c={{ id: "vbe" }} />
    </g>
  </>
);

const Cavitacion = () => (
  <>
    <Usa de="base" />
    <Usa de="motor" />
    <g className={css.tiembla}>
      <Bomba c={{ id: "vbc" }} />
    </g>
  </>
);

const MAQUINAS: Record<ClaveFalla, () => ReactNode> = { desbalance: Desbalance, desalineacion: Desalineacion, holgura: Holgura, rodamiento: Rodamiento, bandas: BandasDanadas, engranes: Engranes, cavitacion: Cavitacion };

/** Dónde queda cada lupa: centro, tamaño y el punto de la máquina que amplía. */
const LUPA_EN: Record<keyof typeof LUPAS, { x: number; y: number; k: number; de: P3; r: number }> = {
  holgura: { x: 478, y: 112, k: 1.04, de: [0, 0, 1.6], r: 26 },
  rodamiento: { x: 116, y: 112, k: 1.04, de: [0, 0.2, -1.64], r: 24 },
  engranes: { x: 478, y: 112, k: 1.04, de: [-0.68, -0.3, 0.3], r: 30 },
  cavitacion: { x: 484, y: 112, k: 1.04, de: [-0.3, 0.3, 0.94], r: 30 },
};

const tieneLupa = (f: string): f is keyof typeof LUPAS => f in LUPAS;

/** La lupa con su mango hacia el punto que amplía. */
function Lupa({ cual, id }: { cual: keyof typeof LUPAS; id: string }) {
  const { x, y, k, de, r } = LUPA_EN[cual];
  const [px, py] = vista(o).xy(de);
  const D = LUPAS[cual];
  const n = Math.hypot(px - x, py - y);
  const [ux, uy] = [(px - x) / n, (py - y) / n];
  /* dos tangentes: lo chico se abre hacia lo grande */
  const R = 100 * k;
  const cono = `M${r1(x - uy * R)} ${r1(y + ux * R)}L${r1(px - uy * r)} ${r1(py + ux * r)}L${r1(px + uy * r)} ${r1(py - ux * r)}L${r1(x + uy * R)} ${r1(y - ux * R)}z`;
  return (
    <g>
      <path d={cono} fill={NARANJA} opacity=".22" />
      <circle cx={r1(px)} cy={r1(py)} r={r} fill="none" stroke="#fff" strokeWidth="7" />
      <circle cx={r1(px)} cy={r1(py)} r={r} fill="none" stroke={NARANJA} strokeWidth="4" />
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle r="103" fill="#fff" />
        <D id={id} />
        <circle r="101" fill="none" stroke={NARANJA} strokeWidth="6" />
      </g>
    </g>
  );
}

interface MaquinaProps {
  falla: ClaveFalla;
  /** Qué se ve, para lector de pantalla. */
  titulo?: string;
}

/**
 * La máquina con su falla. Necesita SurtidoMaquinas una vez en la página. Con
 * `data-quieto="si"` en un elemento de afuera, se detiene.
 */
export default function Maquina({ falla, titulo }: MaquinaProps) {
  const D = MAQUINAS[falla];
  return (
    <svg viewBox={CUADRO_MAQUINA} className={`${css.reloj} block h-auto w-full`} role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {falla !== "bandas" && piso}
      <D />
      {tieneLupa(falla) && <Lupa cual={falla} id={`vbl${falla}`} />}
    </svg>
  );
}

