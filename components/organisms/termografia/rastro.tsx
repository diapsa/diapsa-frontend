import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA, barrenos, rayas, vista, type Ojo } from "../balanceo/solidos";
import { parado } from "../termicas/trazos";
import { Cable, Caja, Cil, Linea, Mancha, type Piel } from "./solidos";
import { Anillo, Calor, Fondo, Visor } from "./camara";
import { gris } from "./paleta";
import css from "./termografia.module.css";

/**
 * El caso de las dos motobombas: el calor del motor, su arrancador y, al final,
 * la válvula, que está fría. Es un dibujo ilustrativo: ni las medidas ni los
 * colores son los de la inspección, que se enseña con sus termogramas.
 *
 * Con data-paso="1", "2" o "3" en un elemento de afuera la cámara va a los
 * motores, a los arrancadores o a las válvulas. Sin él se ve la última: el
 * rastro completo y las dos palancas.
 */

export const CUADRO_RASTRO = "0 0 700 590";
const [AN, AL] = [700, 590];
const O: Ojo = { giro: 20, elevacion: 13, escala: 118, cx: 336, cy: 548 };
/** La que se calienta va a la derecha, como en el termograma de los arrancadores. */
const Z = { gemela: -1.42, esta: 1.42 };
type Cual = keyof typeof Z;
const PARED = 0.92;

/* ---------- las piezas ---------- */

const TUBO = 0.52;
const VALVULA = 2.62;

function Motobomba({ p, cual }: { p: Piel; cual: Cual }) {
  const z = Z[cual];
  const caliente = cual === "esta";
  const id = `${cual[0]}`;
  const g = vista(O, [0, 0, z]);
  const e = vista(O, [0, 0.8, z]);
  const T = caliente ? { cuerpo: 57, tapa: 47, centro: 76, caja: 46, bomba: 35 } : { cuerpo: 38, tapa: 35, centro: 41, caja: 35, bomba: 34 };
  return (
    <>
      <Caja p={p} l={g} t={HIERRO} T={30} x={[-0.62, 0.62]} y={[0, 0.2]} z={[-1.22, 1.16]} />
      <Caja p={p} l={g} t={MARINO} T={T.tapa - 3} x={[-0.36, 0.36]} y={[0.2, 0.46]} z={[-0.9, -0.12]} />
      {/* motor */}
      <Cil p={p} id={`${id}1`} l={e} t={MARINO} T={T.tapa} r={0.37} r2={0.42} de={-1.14} a={-0.92} />
      <Cil p={p} id={`${id}2`} l={e} t={MARINO} T={T.cuerpo} r={0.44} de={-0.92} a={-0.08} />
      {p.calor ? (
        <>
          <clipPath id={`${p.id}${id}cuerpo`}><path d={e.pared(0.44, 0.44, -0.92, -0.08, 30)} /></clipPath>
          <g clipPath={`url(#${p.id}${id}cuerpo)`}>
            <Mancha p={p} id={`${id}centro`} en={e.xy([-0.3, 0.06, -0.46])} rx={42} ry={92} giro={4} T={T.centro} hueco={0.24} />
          </g>
          <path d={rayas(e, 22, 0.44, -0.88, -0.12)} stroke={gris(T.cuerpo - 4)} strokeWidth="1.2" opacity=".4" />
        </>
      ) : (
        <path d={rayas(e, 26, 0.44, -0.86, -0.14)} stroke="#fff" strokeWidth="1.7" opacity=".3" />
      )}
      <Cil p={p} id={`${id}3`} l={e} t={ACERO} T={T.tapa + 2} r={0.44} r2={0.32} de={-0.08} a={0.1} />
      <Caja p={p} l={g} t={ACERO} T={T.caja} x={[-0.17, 0.17]} y={[1.22, 1.42]} z={[-0.68, -0.34]} />
      {/* acople y bomba */}
      <Cil p={p} id={`${id}4`} l={e} t={HIERRO} T={T.bomba + 2} r={0.1} de={0.1} a={0.32} />
      <Caja p={p} l={g} t={MARINO} T={T.bomba} x={[-0.24, 0.24]} y={[0.2, 0.5]} z={[0.36, 0.7]} />
      <Cil p={p} id={`${id}5`} l={e} t={ACERO} T={T.bomba} r={0.44} de={0.32} a={0.72} />
      {!p.calor && <path d={barrenos(e, 8, 0.36, 0.028, 0.72)} fill={AZUL} opacity=".7" />}
      <Cil p={p} id={`${id}6`} l={e} t={ACERO} T={T.bomba} r={0.17} de={0.72} a={0.94} cara={false} />
      <Cil p={p} id={`${id}7`} l={e} t={ACERO} T={T.bomba} r={0.28} de={0.94} a={1.04} />
      {!p.calor && <path d={e.linea(e.circulo(0.15, 1.04, 24), true)} fill={tono(MARINO, 0.05)} stroke={AZUL} />}
    </>
  );
}

/** Tubo de descarga con su válvula. La palanca a lo largo del tubo es abierta; atravesada, cerrada. */
function Descarga({ p, cual }: { p: Piel; cual: Cual }) {
  const l = parado(O, [0, 0, Z[cual] + TUBO]);
  const id = `${cual[0]}d`;
  const T = 34;
  const [v0, v1] = [VALVULA - 0.24, VALVULA + 0.24];
  return (
    <>
      <Cil p={p} id={`${id}1`} l={l} t={ACERO} T={T} r={0.14} de={1.18} a={v0 - 0.08} cara={false} />
      <Cil p={p} id={`${id}2`} l={l} t={ACERO} T={T} r={0.26} de={1.36} a={1.45} />
      <Cil p={p} id={`${id}3`} l={l} t={HIERRO} T={T} r={0.26} de={1.45} a={1.54} />
      <Cil p={p} id={`${id}4`} l={l} t={ACERO} T={T} r={0.25} de={v0 - 0.1} a={v0} />
      <Cil p={p} id={`${id}5`} l={l} t={MARINO} T={T - 0.6} r={0.21} de={v0} a={v1} cara={false} />
      <Cil p={p} id={`${id}6`} l={l} t={ACERO} T={T} r={0.25} de={v1} a={v1 + 0.1} />
      <Cil p={p} id={`${id}7`} l={l} t={ACERO} T={T} r={0.14} de={v1 + 0.1} a={5.6} cara={false} />
      <Palanca p={p} cual={cual} />
    </>
  );
}

/** Cuánto está girada la palanca, en grados: 0 es abierta y 90 cerrada. */
const GIRO: Record<Cual, number> = { gemela: 0, esta: 68 };

function Palanca({ p, cual }: { p: Piel; cual: Cual }) {
  const z = Z[cual] + TUBO;
  const g = (GIRO[cual] * Math.PI) / 180;
  const [s, c] = [Math.sin(g), Math.cos(g)];
  const l = vista(O);
  const en = (x: number, u: number, v: number): P3 => [x, VALVULA + v * c - u * s, z + v * s + u * c];
  const [x0, x1, a, largo] = [-0.36, -0.29, 0.062, 0.82];
  const cara = (x: number) => [en(x, -a, -0.13), en(x, a, -0.13), en(x, a, largo), en(x, -a, largo)];
  const lados = [0, 1, 2, 3].map((k) => [cara(x0)[k], cara(x1)[k], cara(x1)[(k + 1) % 4], cara(x0)[(k + 1) % 4]]);
  const mango = [en(x0 - 0.005, -a, 0.36), en(x0 - 0.005, a, 0.36), en(x0 - 0.005, a, largo), en(x0 - 0.005, -a, largo)];
  const vastago = (r: number, x: number) => l.linea(Array.from({ length: 18 }, (_, k) => [x, VALVULA + r * Math.sin((k * Math.PI) / 9), z + r * Math.cos((k * Math.PI) / 9)] as P3), true);
  const linea = { stroke: p.calor ? gris(32) : AZUL, strokeWidth: 1.3, strokeLinejoin: "round" } as const;
  const tinta = (x: string) => (p.calor ? gris(33) : x);
  return (
    <>
      <path d={vastago(0.1, -0.2)} fill={tinta(tono(HIERRO, 0.4))} {...linea} />
      {lados.map((c2, i) => <path key={i} d={l.linea(c2, true)} fill={tinta(tono(HIERRO, 0.35))} {...linea} />)}
      <path d={l.linea(cara(x0), true)} fill={tinta(tono(HIERRO, 0.95))} {...linea} />
      <path d={l.linea(mango, true)} fill={tinta(NARANJA)} {...linea} />
      <path d={vastago(0.066, x0 - 0.02)} fill={tinta(tono(MARINO, 0.5))} {...linea} />
    </>
  );
}

const CAJA = { y: [2.62, 3.92] as [number, number], z: [-1.12, -0.16] as [number, number], x: 0.5 };

/** Arrancador en la pared, con su puerta abierta. */
function Arrancador({ p, cual }: { p: Piel; cual: Cual }) {
  const z = Z[cual];
  const caliente = cual === "esta";
  const l = vista(O);
  const [z0, z1] = [z + CAJA.z[0], z + CAJA.z[1]];
  const [y0, y1] = CAJA.y;
  const { x } = CAJA;
  const plano = (px: number, [a, b]: [number, number], [c, d]: [number, number]) => l.linea([[px, a, c], [px, a, d], [px, b, d], [px, b, c]], true);
  const T = caliente ? { fondo: 41, cuerpo: 58, cable: 64, bobina: 71 } : { fondo: 33, cuerpo: 37, cable: 38.5, bobina: 41 };
  const zc = (z0 + z1) / 2;
  const cables = (y: number, h: number) => [-0.16, 0, 0.16].map((d) => l.linea([[x + 0.04, y, zc + d], [x + 0.04, y + h * 0.6, zc + d * 1.1], [x + 0.06, y + h, zc + d * 1.5]])).join("");
  return (
    <>
      <Caja p={p} l={l} t={ACERO} T={32} x={[x, PARED]} y={[y0, y1]} z={[z0, z1]} luz={0.06} />
      <Linea p={p} T={T.fondo} relleno={tono(MARINO, 0.06)} d={plano(x, [y0 + 0.07, y1 - 0.07], [z0 + 0.07, z1 - 0.07])} />
      {p.calor ? (
        <path d={cables(y0 + 0.07, 0.24) + cables(y1 - 0.34, 0.27)} fill="none" stroke={gris(T.cable)} strokeWidth="6" strokeLinecap="round" />
      ) : (
        <path d={cables(y0 + 0.07, 0.24) + cables(y1 - 0.34, 0.27)} fill="none" stroke="#7fa6bd" strokeWidth="4.4" strokeLinecap="round" />
      )}
      <Caja p={p} l={l} t={HIERRO} T={T.cuerpo} x={[x - 0.08, x + 0.04]} y={[y0 + 0.62, y1 - 0.32]} z={[zc - 0.24, zc + 0.24]} luz={0.05} />
      <Caja p={p} l={l} t={ACERO} T={T.cuerpo - 5} x={[x - 0.06, x + 0.04]} y={[y0 + 0.3, y0 + 0.6]} z={[zc - 0.22, zc + 0.22]} />
      <Linea p={p} T={T.bobina} relleno={tono(MARINO, 0.1)} d={plano(x - 0.081, [y0 + 0.74, y0 + 0.86], [zc - 0.11, zc + 0.11])} />
      <Mancha p={p} id={`${cual}b`} en={l.xy([x - 0.08, y0 + 0.82, zc])} rx={26} ry={24} T={T.bobina} hueco={0.2} />
      {[-0.16, 0, 0.16].map((d) => <Linea key={d} p={p} T={T.bobina} relleno={tono(MARINO, 0.2)} ancho={0.6} d={plano(x - 0.081, [y1 - 0.42, y1 - 0.37], [zc + d - 0.035, zc + d + 0.035])} />)}
      {/* puerta, abierta hacia quien mira */}
      <path d={l.linea([[x, y0, z0], [x - 0.62, y0, z0 - 0.42], [x - 0.62, y1, z0 - 0.42], [x, y1, z0]], true)} fill={p.calor ? gris(31.5) : tono(ACERO, 0.86)} stroke={p.calor ? gris(30) : AZUL} strokeWidth="1.1" strokeLinejoin="round" />
      {!p.calor && <path d={l.linea([[x - 0.06, y0 + 0.09, z0 - 0.04], [x - 0.56, y0 + 0.09, z0 - 0.38], [x - 0.56, y1 - 0.09, z0 - 0.38], [x - 0.06, y1 - 0.09, z0 - 0.04]], true)} fill="none" stroke={AZUL} opacity=".4" />}
    </>
  );
}

/** El ducto que lleva la corriente del arrancador a su motor. */
const ducto = (cual: Cual) => {
  const l = vista(O);
  const z = Z[cual];
  const [a, b] = [l.xy([0, 1.42, z - 0.51]), l.xy([0.7, CAJA.y[0], z - 0.5])];
  return { a, b, d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${a[0].toFixed(1)} ${(a[1] - 74).toFixed(1)} ${b[0].toFixed(1)} ${(b[1] + 74).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}` };
};

function Escena({ p }: { p: Piel }) {
  const l = vista(O);
  const cuales: Cual[] = ["gemela", "esta"];
  return (
    <>
      {p.calor ? (
        <Fondo T={30} w={AN} h={AL} />
      ) : (
        <>
          <path d={l.linea([[PARED, 0, -3.6], [PARED, 0, 3.6], [PARED, 5.2, 3.6], [PARED, 5.2, -3.6]], true)} fill="#e8f1f8" />
          <path d={l.linea([[PARED, 0, -3.6], [PARED, 0, 3.6], [-1.6, 0, 3.6], [-1.6, 0, -3.6]], true)} fill="#d3e1eb" />
        </>
      )}
      {cuales.map((c) => <Arrancador key={c} p={p} cual={c} />)}
      {cuales.map((c) => <Cable key={c} p={p} d={ducto(c).d} ancho={11} T={c === "esta" ? 39 : 33} t={HIERRO} />)}
      {cuales.map((c) => (
        <g key={c}>
          <Descarga p={p} cual={c} />
          <Motobomba p={p} cual={c} />
        </g>
      ))}
    </>
  );
}

/* ---------- las tres paradas ---------- */

const l0 = vista(O);
const motor = (c: Cual) => l0.xy([-0.2, 0.84, Z[c] - 0.5]);
const arrancador = (c: Cual) => l0.xy([CAJA.x, (CAJA.y[0] + CAJA.y[1]) / 2, Z[c] - 0.64]);
const valvula = (c: Cual) => l0.xy([-0.2, VALVULA + 0.16, Z[c] + TUBO + (c === "esta" ? 0.16 : 0)]);

interface Cuadro { x: number; y: number; w: number; h: number }
const encierra = (a: [number, number], b: [number, number], [mx, my]: [number, number]): Cuadro => {
  const [x0, x1, y0, y1] = [Math.min(a[0], b[0]) - mx, Math.max(a[0], b[0]) + mx, Math.min(a[1], b[1]) - my, Math.max(a[1], b[1]) + my].map(Math.round);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};

/** Para que los letreros no bajen de 14 px. */
const LETRAS: [number, number] = [26, 31];

const PARADAS = [
  { n: 1, este: motor("esta"), gemelo: motor("gemela"), r: 66, cuadro: encierra(motor("esta"), motor("gemela"), [112, 80]) },
  { n: 2, este: arrancador("esta"), gemelo: arrancador("gemela"), r: 62, cuadro: encierra(arrancador("esta"), arrancador("gemela"), [98, 84]) },
  { n: 3, este: valvula("esta"), gemelo: valvula("gemela"), r: 64, cuadro: encierra(valvula("esta"), valvula("gemela"), [92, 82]) },
];

/** Por dónde va el rastro: del motor sube a su arrancador; luego sale por la bomba y sube a la válvula. */
const RASTRO = (() => {
  const s = (p: P3) => l0.xy(p).map((v) => v.toFixed(1)).join(" ");
  const z = Z.esta;
  const d = ducto("esta");
  const cable = `${d.d}L${s([CAJA.x, CAJA.y[0] + 0.3, z - 0.55])}`;
  const tubo = `M${s([-0.44, 0.8, z - 0.1])}L${s([-0.44, 0.8, z + TUBO - 0.1])}Q${s([-0.44, 0.8, z + TUBO])} ${s([-0.2, 1.1, z + TUBO])}L${s([-0.16, VALVULA - 0.36, z + TUBO])}`;
  return [cable, tubo];
})();

interface RastroProps {
  /** Prefijo para que nada se repita en la página. */
  id: string;
  este: string;
  gemelo: string;
  titulo?: string;
}

export default function Rastro({ id, este, gemelo, titulo }: RastroProps) {
  return (
    <svg viewBox={CUADRO_RASTRO} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <Escena p={{ id: `${id}a` }} />
      <defs>
        <g id={`${id}calor`}><Calor id={`${id}f`} escala={{ piso: 26, tope: 78 }}><Escena p={{ id: `${id}c`, calor: true }} /></Calor></g>
      </defs>
      {/* por dónde se siguió */}
      <g className={css.rastros} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {RASTRO.map((d, i) => (
          <g key={i} data-tramo={i + 2}>
            <path d={d} pathLength="1" stroke="#fff" strokeWidth="13" />
            <path d={d} pathLength="1" stroke={NARANJA} strokeWidth="7" />
          </g>
        ))}
      </g>
      {PARADAS.map(({ n, este: a, gemelo: b, r, cuadro }) => (
        <g key={n} className={css.parada} data-parada={n}>
          <clipPath id={`${id}v${n}`}><rect x={cuadro.x} y={cuadro.y} width={cuadro.w} height={cuadro.h} /></clipPath>
          <g className={css.camara}>
            <g clipPath={`url(#${id}v${n})`}><use href={`#${id}calor`} /></g>
            <Visor {...cuadro} />
          </g>
          {/* de las válvulas solo se sabe cómo estaba una: la otra no se marca */}
          {n < 3 && <Anillo en={b} r={r} cual="gemelo" nombre={gemelo} lado="abajo" letras={LETRAS} />}
          <Anillo en={a} r={r} cual="este" nombre={este} lado="abajo" letras={LETRAS} />
        </g>
      ))}
    </svg>
  );
}
