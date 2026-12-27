import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, barrenos, rayas, vista } from "../balanceo/solidos";
import { Bloque, Brasa, OJO, PISO, Raya, Tubo, alFondo, color, parado, type Capa, type Cuadro } from "./trazos";

/** Motor con reductor y horno, en acero y como los ve la cámara. */

const l = vista(OJO);

/* ---------- motor y reductor ---------- */

/** El equipo va un poco más grande que los demás, parado en el mismo piso. */
const T = 1.1;
const EJE = -0.32;
const ALZA = PISO * (1 - T);

/** Del acople al motor, sin perder la entrada del reductor. */
export const CUADRO_MOTOR: Cuadro = { c: [-0.7, EJE * T + ALZA + 0.1, 0.2], u: [0, 0, 0.98], v: [0, 0.72, 0] };
/** El rodamiento del lado del acople, donde se marca el calor. */
export const FOCO_MOTOR: P3 = [-0.3 * T, (EJE + 0.06) * T + ALZA, 0.36 * T];

/**
 * El reductor queda del lado de la cámara y el motor después: así, desde un
 * costado, el rodamiento del acople queda a la vista y no lo tapa la carcasa.
 */
export function Motor({ c }: { c: Capa }) {
  const g = vista(OJO, [0, ALZA, 0], T);
  const e = vista(OJO, [0, EJE * T + ALZA, 0], T);
  const metal = `${c.id}metal`;
  return (
    <>
      <Bloque c={c} l={g} t={HIERRO} x={[-0.85, 0.85]} y={[PISO, PISO + 0.3]} z={[-1.92, 2.14]} luz={-0.1} />
      {/* reductor: dos mitades atornilladas y la flecha de salida, al otro lado */}
      <Tubo c={c} id="mc" l={e} t={HIERRO} r={0.17} de={-2.1} a={-1.7} />
      <Tubo c={c} id="mb" l={e} t={ACERO} r={0.36} de={-1.8} a={-1.64} />
      <Bloque c={c} l={g} t={ACERO} q={0.32} x={[-0.62, 0.62]} y={[PISO + 0.3, EJE - 0.04]} z={[-1.64, -0.58]} luz={-0.04} />
      <Bloque c={c} l={g} t={ACERO} q={0.3} x={[-0.72, 0.72]} y={[EJE - 0.04, EJE + 0.05]} z={[-1.7, -0.52]} luz={0.08} />
      <Bloque c={c} l={g} t={ACERO} q={0.3} x={[-0.62, 0.62]} y={[EJE + 0.05, EJE + 0.62]} z={[-1.64, -0.58]} luz={0.04} />
      {[-1.38, -1.11, -0.84].map((z) => (
        <Bloque key={z} c={c} l={g} t={ACERO} q={0.28} x={[-0.7, -0.62]} y={[PISO + 0.3, EJE - 0.04]} z={[z - 0.03, z + 0.03]} />
      ))}
      <Bloque c={c} l={g} t={HIERRO} x={[-0.25, 0.25]} y={[EJE + 0.62, EJE + 0.7]} z={[-1.34, -0.88]} />
      <Tubo c={c} id="ma" l={e} t={ACERO} q={0.34} r={0.26} de={-0.58} a={-0.46} />
      {/* acople */}
      <Tubo c={c} id="m9" l={e} t={HIERRO} q={0.38} r={0.11} de={-0.46} a={-0.32} />
      <Tubo c={c} id="m8" l={e} t={ACERO} q={0.42} r={0.33} de={-0.32} a={-0.14} />
      <Tubo c={c} id="m7" l={e} t={MARINO} q={0.46} r={0.27} de={-0.14} a={-0.09} cara={false} />
      <Tubo c={c} id="m6" l={e} t={ACERO} q={0.52} r={0.33} de={-0.09} a={0.09} />
      {!c.termica && <path d={barrenos(e, 6, 0.24, 0.035, 0.09)} fill={AZUL} />}
      <Tubo c={c} id="m5" l={e} t={HIERRO} q={0.7} r={0.11} de={0.09} a={0.28} />
      {/* rodamiento del lado del acople: el que trabaja forzado */}
      <Tubo c={c} id="m4" l={e} t={ACERO} q={0.88} r={0.3} de={0.26} a={0.44} />
      {/* motor */}
      <Bloque c={c} l={g} t={MARINO} q={0.3} x={[-0.6, 0.6]} y={[PISO + 0.3, EJE - 0.35]} z={[0.72, 1.72]} />
      <Tubo c={c} id="m3" l={e} t={MARINO} q={0.6} r={0.36} r2={0.6} de={0.42} a={0.6} cara={false} />
      <Tubo c={c} id="m2" l={e} t={MARINO} q={0.42} r={0.68} de={0.6} a={1.78} />
      <path d={rayas(e, 30, 0.68, 0.7, 1.68)} stroke={c.termica ? color(0.3) : "#fff"} strokeWidth="2" opacity={c.termica ? 0.6 : 0.3} />
      <Bloque c={c} l={g} t={ACERO} q={0.34} x={[-0.86, -0.6]} y={[EJE - 0.05, EJE + 0.3]} z={[0.96, 1.42]} />
      <Tubo c={c} id="m1" l={e} t={MARINO} q={0.3} r={0.62} de={1.78} a={2.02} />
      {!c.termica && <path d={[0.2, 0.32, 0.44].map((r) => e.linea(e.circulo(r, 2.02, 30), true)).join("")} fill="none" stroke={AZUL} strokeWidth="2.2" opacity=".55" />}
      {/* el calor sale del rodamiento y corre por el metal que toca */}
      {c.termica && (
        <>
          <clipPath id={metal}>
            <path d={e.pared(0.3, 0.3, 0.26, 0.44, 30)} />
            <path d={e.pared(0.36, 0.6, 0.42, 0.6, 30)} />
            <path d={e.pared(0.11, 0.11, 0.09, 0.28, 20)} />
          </clipPath>
          <g clipPath={`url(#${metal})`}>
            <Brasa c={c} id="mo" en={e.xy([-0.26, 0.06, 0.34])} rx={58} ry={74} />
          </g>
        </>
      )}
    </>
  );
}

/* ---------- horno ---------- */

export const CUADRO_HORNO: Cuadro = { c: [-0.08, -0.36, -0.1], u: [0, 0, 0.74], v: [0, 0.68, 0] };

export function Horno({ c }: { c: Capa }) {
  const [z0, z1] = [-1.35, 1.5];
  const [y0, y1] = [PISO + 0.34, 0.86];
  const F = 1.5;
  /* boca del horno en la cara de la derecha: arco de ladrillo refractario */
  const mx = F / 2;
  const base = -0.62;
  const arco = (r: number, z: number, desde = base): P3[] => [[mx - r, desde, z], ...Array.from({ length: 17 }, (_, k) => [mx - r * Math.cos((k * Math.PI) / 16), -0.02 + r * Math.sin((k * Math.PI) / 16), z] as P3), [mx + r, desde, z]];
  const [ri, re] = [0.4, 0.62];
  const juntas = Array.from({ length: 10 }, (_, k) => ((k + 0.5) * Math.PI) / 10)
    .map((a) => l.linea([[mx - ri * Math.cos(a), -0.02 + ri * Math.sin(a), z1], [mx - re * Math.cos(a), -0.02 + re * Math.sin(a), z1]]))
    .join("");
  const costados = [-1, 1].flatMap((s) => [-0.22, -0.42].map((y) => l.linea([[mx + s * ri, y, z1], [mx + s * re, y, z1]]))).join("");
  const mancha = l.xy([0, -0.3, -0.06]);
  return (
    <>
      {[-1.15, -0.2, 0.75, 1.3].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[0.06, F - 0.06]} y={[PISO, y0]} z={[z - 0.09, z + 0.09]} />
      ))}
      <Tubo c={c} id="h1" l={parado(OJO, [1, 0, -0.75])} t={ACERO} q={0.4} r={0.2} de={y1} a={y1 + 0.8} />
      <Tubo c={c} id="h2" l={parado(OJO, [1, 0, -0.75])} t={MARINO} r={0.27} de={y1 + 0.74} a={y1 + 0.82} />
      <Bloque c={c} l={l} t={ACERO} q={0.42} x={[0, F]} y={[y0, y1]} z={[z0, z1]} luz={0.04} />
      {/* techo y largueros de la coraza */}
      <Bloque c={c} l={l} t={MARINO} q={0.36} x={[-0.08, F + 0.06]} y={[y1, y1 + 0.1]} z={[z0 - 0.06, z1 + 0.04]} />
      <Brasa c={c} id="h0" en={mancha} rx={118} ry={100} tope={0.66} />
      <Brasa c={c} id="h2" en={[mancha[0] + 34, mancha[1] - 30]} rx={46} ry={40} giro={-20} tope={0.84} />
      <Brasa c={c} id="h1" en={mancha} rx={62} ry={50} giro={18} />
      {[-1.24, -0.55, 0.42, 1.12].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} q={0.3} x={[-0.08, 0]} y={[y0, y1]} z={[z - 0.05, z + 0.05]} />
      ))}
      <Bloque c={c} l={l} t={MARINO} q={0.3} x={[-0.1, 0]} y={[y0, y0 + 0.1]} z={[z0, z1]} />
      <path d={l.linea(arco(re, z1), true)} fill={c.termica ? color(0.5) : tono(HIERRO, 0.72)} stroke={AZUL} strokeWidth="1.2" />
      <Raya c={c} d={juntas + costados} ancho={1.2} />
      <path d={l.linea(arco(ri, z1), true)} fill={c.termica ? color(0.9) : tono(MARINO, 0.02)} stroke={AZUL} strokeWidth="1.2" />
      {/* camino de rodillos con las piezas que salen */}
      <g>
        {[1.9, 2.4].map((z) => (
          <Bloque key={z} c={c} l={l} t={MARINO} x={[mx - 0.46, mx - 0.36]} y={[PISO, base - 0.16]} z={[z - 0.05, z + 0.05]} />
        ))}
        {[1.62, 1.84, 2.06, 2.28, 2.5].map((z, i) => (
          <Tubo key={z} c={c} id={`hr${i}`} l={alFondo(OJO, [mx - 0.4, base - 0.09, z])} t={HIERRO} r={0.07} de={0} a={0.8} grueso={0.8} />
        ))}
        <Bloque c={c} l={l} t={MARINO} x={[mx - 0.46, mx - 0.38]} y={[base - 0.18, base - 0.04]} z={[1.52, 2.6]} />
        <Bloque c={c} l={l} t={HIERRO} q={0.8} x={[mx - 0.27, mx + 0.27]} y={[base - 0.02, base + 0.2]} z={[1.62, 2.02]} />
        <Bloque c={c} l={l} t={HIERRO} q={0.7} x={[mx - 0.27, mx + 0.27]} y={[base - 0.02, base + 0.2]} z={[2.14, 2.54]} />
      </g>
    </>
  );
}
