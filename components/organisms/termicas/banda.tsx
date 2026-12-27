import { tono, type P3, type Lienzo, type Tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Brasa, Caras, Tubo, alFondo, apuntado, cae, calor, color, type Capa } from "./trazos";

/**
 * Banda transportadora acanalada, con las medidas de una de verdad: la banda
 * corre sobre estaciones de tres rodillos (uno plano y dos inclinados), da la
 * vuelta en las dos poleas y regresa por abajo. De este lado, el rodillo
 * inclinado queda bajo la banda y a la vista: ahí se ve cuál está caliente.
 */

/** Rodillo inclinado de este lado: extremo de abajo y extremo de arriba. */
export const RODILLO: [P3, P3] = [[-0.32, -0.03, 0], [-0.73, 0.255, 0]];
export const EJE_POLEA = -0.32;
const R = 0.105;
const LARGUERO: [number, number] = [-0.46, -0.28];

export const HULE: Tono = { sombra: [17, 34, 46], claro: [116, 150, 172] };

/** Lo que se repite en cada estación, de este lado: rodillo, soporte y travesaño. */
export function Estacion({ c, o, z = 0, q = 0.32, extremo = 0.4 }: { c: Capa; o: Ojo; z?: number; q?: number; extremo?: number }) {
  const l = vista(o, [0, 0, z]);
  const [p0, p1] = RODILLO.map(([x, y]) => [x, y, z] as P3);
  const eje: P3 = [p1[0] - p0[0], p1[1] - p0[1], 0];
  const largo = Math.hypot(...eje);
  const r = apuntado(o, p0, eje);
  const id = `${c.id}e${Math.round(z * 100)}`;
  const caliente = extremo > 0.7;
  return (
    <>
      <Tubo c={c} id={`c${Math.round(z * 100)}`} l={alFondo(o, [-0.3, -0.02, z])} t={HIERRO} q={q} r={R} de={0} a={0.6} grueso={0.9} />
      <Bloque c={c} l={l} t={MARINO} q={0.2} x={[-0.86, 0.86]} y={[-0.28, -0.2]} z={[-0.05, 0.05]} />
      <Bloque c={c} l={l} t={MARINO} q={0.2} x={[-0.35, -0.31]} y={[-0.2, -0.05]} z={[-0.04, 0.04]} />
      <Tubo c={{ ...c, id }} id="r" l={r} t={HIERRO} q={q} r={R} de={0} a={largo} />
      {c.termica && caliente && <RodilloCaliente id={id} l={r} largo={largo} />}
      <Tubo c={{ ...c, id }} id="p" l={r} t={ACERO} q={caliente ? extremo : q} r={0.035} de={largo} a={largo + 0.07} grueso={0.8} />
      {/* soporte del extremo de afuera */}
      <Caras c={c} l={l} t={MARINO} q={0.2} caras={[[[-0.86, -0.24, 0.022], [-0.79, -0.24, 0.022], [-0.77, 0.27, 0.022], [-0.82, 0.31, 0.022]], [[-0.86, -0.24, -0.022], [-0.86, -0.24, 0.022], [-0.82, 0.31, 0.022], [-0.82, 0.31, -0.022]]]} />
          </>
  );
}

/** El rodillo dañado: un extremo caliente y el otro no. */
function RodilloCaliente({ id, l, largo }: { id: string; l: Lienzo; largo: number }) {
  const [a, b] = [l.xy([0, 0, 0]), l.xy([0, 0, largo])];
  return (
    <>
      <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}>
        <stop offset="0" stopColor={color(0.34)} />
        <stop offset=".35" stopColor={color(0.52)} />
        <stop offset=".65" stopColor={color(0.8)} />
        <stop offset="1" stopColor={color(1)} />
      </linearGradient>
      <path d={l.pared(R, R, 0, largo, 30)} fill={`url(#${id}g)`} />
    </>
  );
}

interface BandaProps {
  c: Capa;
  o: Ojo;
  /** Ejes de las dos poleas. */
  z: [number, number];
  /** Dónde va cada estación de rodillos. */
  estaciones: number[];
  patas: number[];
  piso: number;
  /** Polea con el rodamiento caliente, solo en térmico. */
  polea?: 0 | 1;
  /** Estaciones ya dibujadas, para la banda larga que las repite. */
  rodillos?: React.ReactNode;
}

interface EjeProps {
  c: Capa;
  o: Ojo;
  id: string;
  z: number;
  q: number;
}

/** Polea con la banda dándole la vuelta. */
function Polea({ c, o, id, z, q }: EjeProps) {
  const p = alFondo(o, [-0.74, EJE_POLEA, z]);
  const linea = { stroke: c.termica ? color(0.14) : AZUL, strokeWidth: 1.1 };
  if (!cae(c, p, [...p.circulo(0.415, 0, 8), ...p.circulo(0.415, 1.48, 8)])) return null;
  return (
    <>
      <Tubo c={c} id={`${id}b`} l={p} t={HULE} q={0.34} r={0.415} de={0} a={1.48} cara={0.25} />
      <path d={p.linea(p.circulo(0.37, 0, 36), true)} fill={c.termica ? color(q * 0.62 + 0.08) : tono(ACERO, 0.74)} {...linea} />
      <path d={p.linea(p.circulo(0.15, 0, 24), true)} fill={c.termica ? color(q * 0.86) : tono(ACERO, 0.4)} {...linea} />
    </>
  );
}

/** Chumacera de este lado, sobre el larguero. */
function Chumacera({ c, o, id, z, q }: EjeProps) {
  const l = vista(o);
  const e = alFondo(o, [-1, EJE_POLEA, z]);
  const cara = alFondo(o, [-0.74, EJE_POLEA, z]);
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} q={q * 0.8} x={[-0.97, -0.82]} y={[-0.5, -0.24]} z={[z - 0.19, z + 0.19]} />
      <Tubo c={c} id={`${id}c`} l={e} t={ACERO} q={q} r={0.14} de={0} a={0.16} />
      <path d={e.linea(e.circulo(0.055, 0, 18), true)} fill={c.termica ? color(q) : AZUL} />
      {/* el calor corre por el metal: chumacera, flecha y cara de la polea */}
      {c.termica && q > 0.7 && (
        <>
          <clipPath id={`${c.id}${id}metal`}>
            <path d={cara.linea(cara.circulo(0.37, 0, 30), true)} />
            <path d={l.linea([[-0.97, -0.5, z - 0.19], [-0.97, -0.5, z + 0.19], [-0.82, -0.5, z + 0.19], [-0.82, -0.24, z + 0.19], [-0.82, -0.24, z - 0.19], [-0.97, -0.24, z - 0.19]], true)} />
            <path d={e.linea(e.circulo(0.14, 0, 24), true)} />
            <path d={e.pared(0.14, 0.14, 0, 0.16, 24)} />
          </clipPath>
          <g clipPath={`url(#${c.id}${id}metal)`}>
            <Brasa c={c} id={id} en={e.xy([0, 0, 0])} rx={o.escala * 0.42} ry={o.escala * 0.4} />
          </g>
        </>
      )}
    </>
  );
}

/** Lo que queda atrás de los rodillos: estructura del fondo, retorno, poleas, banda y material. */
export function Banda({ c, o, z: [z0, z1], estaciones, patas, piso, polea, rodillos }: BandaProps) {
  const l = vista(o);
  const T: Tono = c.termica ? { sombra: calor(0.2), claro: calor(0.42) } : HULE;
  const borde = c.termica ? color(0.14) : AZUL;
  const [e0, e1] = [estaciones[0], estaciones[estaciones.length - 1]];
  const linea = { stroke: borde, strokeWidth: 1.1, strokeLinejoin: "round" } as const;
  const cima = 0.1;
  /* orilla de este lado: baja a plana al llegar a cada polea */
  const orilla: P3[] = [[-0.72, cima, z0], [-0.8, 0.385, e0], [-0.8, 0.385, e1], [-0.72, cima, z1]];
  const doblez: P3[] = [[-0.32, cima - 0.03, z0], [-0.33, 0.085, e0], [-0.33, 0.085, e1], [-0.32, cima - 0.03, z1]];
  const lejos: P3[] = [[0.72, cima, z0], [0.8, 0.385, e0], [0.8, 0.385, e1], [0.72, cima, z1]];
  const lomo = (x: number, y: number, k: number, de: number, a: number): P3[] => {
    const n = Math.max(12, Math.round((a - de) * 7));
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      const sube = Math.min(1, u * n * 0.22, (1 - u) * n * 0.22);
      return [x, cima + 0.06 + (y - cima - 0.06) * sube * (1 + 0.06 * Math.sin(i * 1.3 + k) + 0.07 * Math.sin(i * 2.9 + 2 * k)), de + (a - de) * u] as P3;
    });
  };
  const [m0, m1] = [z0 + 0.55, z1 - 0.12];
  const cresta = lomo(0.08, 0.6, 1, m0, m1);
  const falda = lomo(-0.34, 0.46, 3, m0, m1);
  return (
    <>
      {/* estructura del fondo y banda de retorno */}
      {!c.termica && patas.map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[0.82, 0.92]} y={[piso, LARGUERO[0]]} z={[z - 0.05, z + 0.05]} />
      ))}
      <Bloque c={c} l={l} t={MARINO} x={[0.82, 0.92]} y={LARGUERO} z={[z0 - 0.24, z1 + 0.24]} />
      <path d={l.linea([[-0.72, EJE_POLEA - 0.4, z0], [-0.72, EJE_POLEA - 0.4, z1], [0.72, EJE_POLEA - 0.4, z1], [0.72, EJE_POLEA - 0.4, z0]], true)} fill={tono(T, 0.22)} {...linea} />
      <Polea c={c} o={o} z={z0} id="p0" q={polea === 0 ? 1 : 0.42} />
      <Polea c={c} o={o} z={z1} id="p1" q={polea === 1 ? 1 : 0.42} />
      {/* banda: ala del fondo, material y ala de este lado */}
      <path d={l.linea([...lejos, ...doblez.map(([x, y, z]) => [-x, y, z] as P3).reverse()], true)} fill={tono(T, 0.55)} {...linea} />
      <path d={l.linea([...cresta, ...falda.map(([, , z]) => [0, 0.1, z] as P3).reverse()], true)} fill={c.termica ? color(0.3) : tono(MARINO, 0.6)} {...linea} />
      <path d={l.linea([...falda, ...falda.map(([, , z]) => [-0.36, 0.1, z] as P3).reverse()], true)} fill={c.termica ? color(0.27) : tono(MARINO, 0.42)} stroke="none" />
      <path d={l.linea([...orilla, ...[...doblez].reverse()], true)} fill={tono(T, 0.36)} {...linea} />
      <path d={l.linea([...orilla, ...[...orilla].reverse().map(([x, y, z]) => [x + 0.02, y + 0.035, z] as P3)], true)} fill={tono(T, 0.95)} {...linea} strokeWidth={0.8} />
      {/* larguero de este lado, sus patas y las chumaceras */}
      {rodillos ?? estaciones.map((z) => <Estacion key={z} c={c} o={o} z={z} />)}
      {!c.termica && patas.map((z) => (
        <g key={z}>
          <Bloque c={c} l={l} t={MARINO} x={[-1, -0.78]} y={[piso, piso + 0.05]} z={[z - 0.12, z + 0.12]} />
          <Bloque c={c} l={l} t={MARINO} x={[-0.93, -0.83]} y={[piso + 0.05, LARGUERO[0]]} z={[z - 0.05, z + 0.05]} />
        </g>
      ))}
      <Bloque c={c} l={l} t={ACERO} q={0.22} x={[-0.95, -0.82]} y={LARGUERO} z={[z0 - 0.24, z1 + 0.24]} luz={0.02} />
      <Chumacera c={c} o={o} z={z0} id="k0" q={polea === 0 ? 1 : 0.42} />
      <Chumacera c={c} o={o} z={z1} id="k1" q={polea === 1 ? 1 : 0.42} />
    </>
  );
}
