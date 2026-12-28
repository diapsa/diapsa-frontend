import { tono, type Lienzo, type P3, type Tono } from "../refaccion/impulsor";
import { AZUL, cantosCil } from "../balanceo/solidos";
import { Bloque, Tubo } from "../termicas/trazos";
import { gris } from "./paleta";

/**
 * Cada pieza se dibuja con las mismas medidas en dos pieles: en acero, como se
 * ve a simple vista, y en calor, donde el gris es su temperatura (paleta.ts).
 * La piel de calor siempre va dentro de un <Calor>, que le pone los colores.
 */
export interface Piel {
  /** Prefijo de los degradados: que no se repita en la página. */
  id: string;
  calor?: boolean;
}

interface Pieza {
  p: Piel;
  l: Lienzo;
  t: Tono;
  /** Temperatura, en °C. */
  T: number;
}

const red = (v: number) => Math.round(v * 10) / 10;
/** Cuánto cambia el tono de una cara a otra: apenas, para que se note el cuerpo. */
const CARA = 1.6;

interface CajaProps extends Pieza {
  x: [number, number];
  y: [number, number];
  z: [number, number];
  luz?: number;
  grueso?: number;
}

export function Caja({ p, l, t, T, x, y, z, luz, grueso }: CajaProps) {
  if (!p.calor) return <Bloque c={{ id: p.id }} l={l} t={t} x={x} y={y} z={z} luz={luz} grueso={grueso} />;
  const [[x0, x1], [y0, y1], [z0, z1]] = [x, y, z];
  const caras: P3[][] = [
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
    [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]],
    [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
  ];
  return (
    <g stroke={gris(T - 2.4)} strokeWidth=".7" strokeLinejoin="round">
      {caras.filter((c) => l.alFrente(c)).map((c, i) => <path key={i} d={l.linea(c, true)} fill={gris(T + (l.luz(c) - 0.62) * CARA)} />)}
    </g>
  );
}

/** El calor cae rápido cerca de la punta caliente y despacio hacia la fría. */
const aLoLargo = (T: number, T2: number, k: number) => {
  const cae = (v: number) => Math.exp(-2.6 * v) - Math.exp(-2.6) * v;
  return T2 > T ? T + (T2 - T) * cae(1 - k) : T2 + (T - T2) * cae(k);
};

interface CilProps extends Pieza {
  id: string;
  r: number;
  r2?: number;
  de: number;
  a: number;
  /** Temperatura en el otro extremo: el calor corre por el metal y se va perdiendo. */
  T2?: number;
  cara?: number | false;
  grueso?: number;
}

export function Cil({ p, l, t, T, T2, id, r, r2 = r, de, a, cara, grueso }: CilProps) {
  if (!p.calor) return <Tubo c={{ id: p.id }} id={id} l={l} t={t} r={r} r2={r2} de={de} a={a} cara={cara} grueso={grueso} />;
  const g = `${p.id}k${id}`;
  const [m, n] = [l.xy([0, 0, de]), l.xy([0, 0, a])];
  const [ini, fin] = [l.circulo(r, de, 24).reverse(), l.circulo(r2, a, 24)];
  const tapa = l.alFrente(fin) ? fin : l.alFrente(ini) ? ini : null;
  const pared = l.pared(r, r2, de, a, 24);
  const enTapa = tapa === fin ? (T2 ?? T) : T;
  return (
    <g stroke={gris(Math.min(T, T2 ?? T) - 2)} strokeWidth=".6" strokeLinejoin="round">
      {T2 !== undefined && (
        <linearGradient id={g} gradientUnits="userSpaceOnUse" x1={red(m[0])} y1={red(m[1])} x2={red(n[0])} y2={red(n[1])}>
          {[0, 0.15, 0.35, 0.65, 0.85, 1].map((k) => <stop key={k} offset={k} stopColor={gris(aLoLargo(T, T2, k))} />)}
        </linearGradient>
      )}
      <path d={pared} fill={T2 !== undefined ? `url(#${g})` : gris(T)} />
      <Orilla id={`${g}o`} l={l} r={Math.max(r, r2)} z={de} d={pared} />
      {cara !== false && tapa && <path d={l.linea(tapa, true)} fill={gris(enTapa)} />}
    </g>
  );
}

/** Un cuerpo redondo se ve un poco más frío en las orillas: así lo ve una cámara. */
export function Orilla({ id, l, r, z, d }: { id: string; l: Lienzo; r: number; z: number; d: string }) {
  const [p, q] = cantosCil(l, r, z);
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={red(p[0])} y1={red(p[1])} x2={red(q[0])} y2={red(q[1])}>
        {[[0, 0.34], [0.2, 0.08], [0.45, 0], [0.8, 0.1], [1, 0.4]].map(([k, o]) => <stop key={k} offset={k} stopColor={gris(30)} stopOpacity={o} />)}
      </linearGradient>
      <path d={d} fill={`url(#${id})`} stroke="none" />
    </>
  );
}

/** Raya, panel o ranura: a simple vista se ve; en calor apenas, porque está a la misma temperatura. */
export function Linea({ p, d, ancho = 1, T, relleno, blanca, opacidad }: { p: Piel; d: string; ancho?: number; T: number; relleno?: string; blanca?: boolean; opacidad?: number }) {
  if (p.calor) return relleno ? <path d={d} fill={gris(T)} /> : <path d={d} fill="none" stroke={gris(T)} strokeWidth={ancho} strokeLinecap="round" />;
  if (relleno) return <path d={d} fill={relleno} stroke={AZUL} strokeWidth={ancho} strokeLinejoin="round" />;
  return <path d={d} fill="none" stroke={blanca ? "#fff" : AZUL} strokeWidth={ancho} opacity={opacidad ?? 0.5} strokeLinecap="round" />;
}

/** Mancha que se difumina sobre lo que ya está pintado. `T` es la del centro. */
export function Mancha({ p, id, en: [x, y], rx, ry = rx, giro = 0, T, hueco = 0 }: { p: Piel; id: string; en: [number, number]; rx: number; ry?: number; giro?: number; T: number; /** Qué parte del centro va pareja, de 0 a 1. */ hueco?: number }) {
  if (!p.calor) return null;
  const g = `${p.id}m${id}`;
  return (
    <>
      <radialGradient id={g}>
        <stop offset={hueco} stopColor={gris(T)} />
        {[[0.25, 0.82], [0.5, 0.45], [0.75, 0.14]].map(([k, o]) => <stop key={k} offset={hueco + (1 - hueco) * k} stopColor={gris(T)} stopOpacity={o} />)}
        <stop offset="1" stopColor={gris(T)} stopOpacity="0" />
      </radialGradient>
      <ellipse rx={red(rx)} ry={red(ry)} fill={`url(#${g})`} transform={`translate(${red(x)} ${red(y)}) rotate(${giro})`} />
    </>
  );
}

/** Cable grueso por una línea ya calculada, con su brillo. */
export function Cable({ p, d, ancho, T, t }: { p: Piel; d: string; ancho: number; T: number; t: Tono }) {
  if (p.calor) return <path d={d} fill="none" stroke={gris(T)} strokeWidth={ancho} strokeLinecap="round" />;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={AZUL} strokeWidth={ancho + 2.2} />
      <path d={d} stroke={tono(t, 0.42)} strokeWidth={ancho} />
      <path d={d} stroke="#fff" strokeWidth={ancho * 0.2} opacity=".45" transform={`translate(${red(-ancho * 0.2)} ${red(-ancho * 0.14)})`} />
    </g>
  );
}
