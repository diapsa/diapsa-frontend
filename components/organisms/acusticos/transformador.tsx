import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Raya, Tubo, parado, type Capa } from "../termicas/trazos";

const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * El transformador de la página: tanque, radiadores con sus ventiladores,
 * boquillas y conservador. Se calcula en el servidor.
 *
 * Ejes: z a lo ancho (a la derecha), y hacia arriba (el piso es 0), x al fondo.
 */

const OJO: Ojo = { giro: 30, elevacion: 22, escala: 120, cx: 0, cy: 0 };
export const l = vista(OJO);
type XY = [number, number];

export const capa = (id: string): Capa => ({ id: `au${id}` });

/** Lleva un dibujo plano a la pared del frente, centrado en ese punto: 100 unidades por metro, y hacia abajo. */
function enPared([x, y, z]: P3): string {
  const [o, a, b] = [l.xy([x, y, z]), l.xy([x, y, z + 1]), l.xy([x, y - 1, z])];
  const m = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]].map((v) => (v / 100).toFixed(4));
  return `matrix(${m.join(" ")} ${r1(o[0])} ${r1(o[1])})`;
}

/** Boquilla de porcelana parada en un punto, con sus faldones. */
function Boquilla({ c, id, en, alto, r }: { c: Capa; id: string; en: P3; alto: number; r: number }) {
  const p = parado(OJO, en);
  const n = Math.max(3, Math.round(alto / 0.12));
  const paso = (alto - 0.08) / n;
  return (
    <>
      <Tubo c={c} id={`${id}b`} l={p} t={MARINO} r={r * 1.5} de={0} a={0.06} grueso={0.8} />
      <Tubo c={c} id={`${id}c`} l={p} t={HIERRO} r={r * 0.8} r2={r * 0.6} de={0.06} a={alto} cara={false} />
      {Array.from({ length: n }, (_, k) => (
        <Tubo key={k} c={c} id={`${id}f${k}`} l={p} t={HIERRO} r={r * (1.5 - k * 0.05)} r2={r * 0.75} de={0.09 + k * paso} a={0.09 + (k + 0.62) * paso} grueso={0.8} />
      ))}
      <Tubo c={c} id={`${id}t`} l={p} t={MARINO} r={r * 0.4} de={alto} a={alto + 0.16} />
    </>
  );
}

/** Ventilador en la pared del frente: aro, rejilla y aspas. */
function Ventilador({ en, r }: { en: P3; r: number }) {
  const aspa = `M3 -5C9 ${-r * 0.5} ${r * 0.62} ${-r * 0.82} ${r * 0.2} ${-r * 0.92}C${-r * 0.2} ${-r * 0.9} -6 ${-r * 0.5} -3 -5z`;
  return (
    <g transform={enPared(en)}>
      <circle r={r + 5} fill={tono(ACERO, 0.42)} stroke={AZUL} strokeWidth="1.4" />
      <circle r={r} fill="#001a2a" stroke={AZUL} strokeWidth="1" />
      <g>
        {[0, 72, 144, 216, 288].map((g) => <path key={g} d={aspa} transform={`rotate(${g})`} fill={tono(HIERRO, 0.82)} stroke={AZUL} strokeWidth=".8" />)}
        <circle r="6" fill={tono(HIERRO, 0.5)} stroke={AZUL} />
      </g>
      <path d={`M${-r} 0H${r}M0 ${-r}V${r}`} stroke={tono(ACERO, 0.7)} strokeWidth="1.6" opacity=".8" />
      <circle r={r * 0.6} fill="none" stroke={tono(ACERO, 0.7)} strokeWidth="1.3" opacity=".8" />
    </g>
  );
}

/** El sensor va por fuera, en la pared de la derecha. Pieza genérica: un disco con su cable. */
export function Sensor() {
  const c = capa("s");
  const p = vista(OJO, [-0.02, 1.24, TANQUE3D.z[1]]);
  return (
    <>
      <Tubo c={c} id="a" l={p} t={{ sombra: [186, 92, 0], claro: [255, 224, 160] }} r={0.17} de={0} a={0.13} />
      <Tubo c={c} id="b" l={p} t={MARINO} r={0.07} de={0.13} a={0.21} />
    </>
  );
}

/** Medidas del tanque. */
const TANQUE3D = { x: [-0.36, 0.62] as XY, y: [0.22, 1.62] as XY, z: [-1.15, 1.15] as XY };

function Entero() {
  const c = capa("t");
  const { x, y, z } = TANQUE3D;
  const xr = -0.78;
  return (
    <>
      {[-0.8, 0.72].map((q) => <Bloque key={q} c={c} l={l} t={MARINO} x={[-0.62, 0.8]} y={[0, 0.22]} z={[q - 0.12, q + 0.12]} />)}
      <Bloque c={c} l={l} t={ACERO} x={x} y={y} z={z} luz={0.02} />
      <Raya c={c} d={[-0.1, 0.22, 0.5].map((q) => l.linea([[q, y[0] + 0.05, z[1]], [q, y[1] - 0.05, z[1]]])).join("")} />
      {/* dos bancos de radiadores */}
      {[-1.06, 0.06].map((q0) => (
        <g key={q0}>
          {[1.44, 0.34].map((h) => <Bloque key={h} c={c} l={l} t={MARINO} x={[xr + 0.04, x[0]]} y={[h, h + 0.08]} z={[q0, q0 + 0.96]} />)}
          {Array.from({ length: 8 }, (_, k) => q0 + 0.02 + k * 0.122).map((q) => <Bloque key={q} c={c} l={l} t={ACERO} grueso={0.8} x={[xr, x[0] - 0.06]} y={[0.36, 1.48]} z={[q, q + 0.06]} />)}
        </g>
      ))}
      {[-0.58, 0.54].map((q) => <Ventilador key={q} en={[xr - 0.02, 0.86, q]} r={34} />)}
      {/* tapa con tornillos */}
      <Bloque c={c} l={l} t={MARINO} x={[x[0] - 0.05, x[1] + 0.05]} y={[y[1], y[1] + 0.1]} z={[z[0] - 0.05, z[1] + 0.05]} luz={0.05} />
      {/* conservador al fondo */}
      {[-0.7, 0.3].map((q) => <Bloque key={q} c={c} l={l} t={MARINO} x={[0.42, 0.5]} y={[1.72, 2.02]} z={[q, q + 0.08]} />)}
      <Tubo c={c} id="k" l={vista(OJO, [0.46, 2.2, 0])} t={ACERO} r={0.21} de={-0.95} a={0.62} />
      {[-0.72, -0.05, 0.62].map((q, k) => <Boquilla key={q} c={c} id={`q${k}`} en={[-0.02, 1.72, q]} alto={0.72} r={0.115} />)}
      {/* gabinete de control en el costado */}
      <Bloque c={c} l={l} t={HIERRO} x={[0.1, 0.48]} y={[0.5, 1.02]} z={[z[1], z[1] + 0.14]} />
    </>
  );
}

/** Las tres boquillas: dónde están y hasta dónde llegan. De ahí salen los cables. */
export const BOQUILLAS: P3[] = [-0.72, -0.05, 0.62].map((q) => [-0.02, 2.6, q]);

/** Va una vez en el dibujo, dentro de <defs>. */
export function Pieza({ id }: { id: string }) {
  return <g id={id}><Entero /></g>;
}
