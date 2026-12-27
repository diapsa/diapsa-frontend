import { Lienzo, tono, type P3, type Tono } from "../refaccion/impulsor";
import { AZUL, cantosCil, type Ojo } from "../balanceo/solidos";

/**
 * Trazos comunes de los dibujos de Cámaras Térmicas Fijas. Cada equipo se
 * dibuja con las mismas medidas en dos capas: en acero, como se ve a simple
 * vista, y en térmico, como lo ve la cámara. La capa térmica solo se enseña
 * dentro del cuadro que alcanza la cámara. Todo se calcula en el servidor.
 *
 * Ejes: z a lo ancho (a la derecha), y hacia arriba, x hacia el fondo.
 */

export interface Capa {
  /** Prefijo de los degradados, para que no se repitan en la página. */
  id: string;
  termica?: boolean;
  /** Cuadros que se van a ver, en pantalla [x0, y0, x1, y1]: lo que cae fuera no se dibuja. */
  marcos?: [number, number, number, number][];
}

/** Si algo de esos puntos cae dentro de lo que se va a ver. */
export function cae(c: Capa, l: Lienzo, pts: P3[]): boolean {
  if (!c.marcos) return true;
  const q = pts.map((p) => l.xy(p));
  const [xs, ys] = [q.map((p) => p[0]), q.map((p) => p[1])];
  return c.marcos.some(([x0, y0, x1, y1]) => Math.max(...xs) > x0 && Math.min(...xs) < x1 && Math.max(...ys) > y0 && Math.min(...ys) < y1);
}

/* ---------- lo que ve la cámara ---------- */

const PALETA: [number, [number, number, number]][] = [
  [0, [20, 8, 62]],
  [0.2, [66, 12, 122]],
  [0.4, [154, 26, 126]],
  [0.58, [224, 66, 66]],
  [0.75, [250, 146, 22]],
  [0.9, [255, 224, 92]],
  [1, [255, 255, 238]],
];

/** De frío (0, morado) a caliente (1, casi blanco). */
export function calor(q: number): [number, number, number] {
  const v = Math.max(0, Math.min(1, q));
  const i = Math.max(1, PALETA.findIndex(([k]) => k >= v));
  const [[a, A], [b, B]] = [PALETA[i - 1], PALETA[i]];
  return A.map((n, k) => Math.round(n + ((B[k] - n) * (v - a)) / (b - a))) as [number, number, number];
}

export const color = (q: number) => "#" + calor(q).map((n) => n.toString(16).padStart(2, "0")).join("");

const tinte = (c: Capa, t: Tono, q: number): Tono => (c.termica ? { sombra: calor(q - 0.1), claro: calor(q + 0.07) } : t);
const filo = (c: Capa, q: number) => (c.termica ? color(q - 0.16) : AZUL);

/* ---------- vistas ---------- */

/** Vista del dibujo con otro cuerpo dentro: `poner` lleva sus medidas a las de la escena. */
function mirar({ giro, ...cam }: Ojo, poner: (p: P3) => P3): Lienzo {
  const g = (giro * Math.PI) / 180;
  const [s, c] = [Math.sin(g), Math.cos(g)];
  return new Lienzo(cam, (p) => {
    const [x, y, z] = poner(p);
    return [x * s + z * c, x * c - z * s, y];
  });
}

/** Cuerpo parado: su largo va hacia arriba. */
export const parado = (o: Ojo, [a, b, d]: P3) => mirar(o, ([x, y, z]) => [a + x, b + z, d - y]);

/** Cuerpo acostado hacia el fondo: su largo va en x. */
export const alFondo = (o: Ojo, [a, b, d]: P3) => mirar(o, ([x, y, z]) => [a + z, b + y, d - x]);

export const resta = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const suma = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cruz = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unidad = (a: P3): P3 => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

/** Cuerpo en `en` que apunta hacia `dir`, con su arriba lo más arriba posible. */
export function apuntado(o: Ojo, en: P3, dir: P3): Lienzo {
  const z = unidad(dir);
  const x = unidad(cruz([0, 1, 0], z));
  const y = cruz(z, x);
  return mirar(o, (p) => suma(suma(suma(en, x, p[0]), y, p[1]), z, p[2]));
}

/* ---------- cuerpos ---------- */

interface Cuerpo {
  c: Capa;
  l: Lienzo;
  t: Tono;
  /** Qué tan caliente se ve, de 0 a 1. */
  q?: number;
  grueso?: number;
}

const FRIO = 0.16;

interface BloqueProps extends Cuerpo {
  x: [number, number];
  y: [number, number];
  z: [number, number];
  /** Suma o resta luz a todas las caras. */
  luz?: number;
}

/** Caja con las caras que dan al frente, desde cualquier lado que se vea. */
export function Bloque({ c, l, t, q = FRIO, grueso = 1.1, x: [x0, x1], y: [y0, y1], z: [z0, z1], luz = 0 }: BloqueProps) {
  const caras: P3[][] = [
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
    [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]],
    [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
  ];
  return <Caras c={c} l={l} t={t} q={q} grueso={grueso} caras={caras} luz={luz} />;
}

/** Caras sueltas de un cuerpo cerrado, en orden antihorario vistas de fuera. */
export function Caras({ c, l, t, q = FRIO, grueso = 1.1, caras, luz = 0 }: Cuerpo & { caras: P3[][]; luz?: number }) {
  if (!cae(c, l, caras.flat())) return null;
  const T = tinte(c, t, q);
  return (
    <g stroke={filo(c, q)} strokeWidth={grueso} strokeLinejoin="round">
      {caras.filter((p) => l.alFrente(p)).map((p, i) => (
        <path key={i} d={l.linea(p, true)} fill={tono(T, Math.max(0, Math.min(1, l.luz(p) + luz)))} />
      ))}
    </g>
  );
}

interface TuboProps extends Cuerpo {
  id: string;
  r: number;
  r2?: number;
  de: number;
  a: number;
  /** Luz de la cara redonda; con false no se dibuja. */
  cara?: number | false;
}

/** Cuánto mide en pantalla una unidad del dibujo. */
const pantalla = (l: Lienzo) => {
  const [o, ...e] = ([[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]] as P3[]).map((p) => l.xy(p));
  return Math.max(...e.map((p) => Math.hypot(p[0] - o[0], p[1] - o[1])));
};

const red = (v: number) => Math.round(v * 10) / 10;

/** Cilindro o cono en cualquier dirección, con la luz siempre de arriba a la izquierda. */
export function Tubo({ c, id, l, t, q = FRIO, r, r2 = r, de, a, cara, grueso = 1.1 }: TuboProps) {
  const T = tinte(c, t, q);
  const g = `${c.id}${c.termica ? "t" : "a"}${id}`;
  let [p, s] = cantosCil(l, Math.max(r, r2), de);
  if (p[1] - s[1] > 1.5 || (Math.abs(p[1] - s[1]) <= 1.5 && p[0] > s[0])) [p, s] = [s, p];
  /* pocas caras en lo chico: el HTML pesa menos y se ve igual */
  const n = Math.max(r, r2) * pantalla(l) > 26 ? 28 : 16;
  const [ini, fin] = [l.circulo(r, de, n).reverse(), l.circulo(r2, a, n)];
  if (!cae(c, l, [...ini, ...fin])) return null;
  const tapa = l.alFrente(fin) ? fin : l.alFrente(ini) ? ini : null;
  const linea = { stroke: filo(c, q), strokeWidth: grueso, strokeLinejoin: "round" } as const;
  return (
    <>
      <linearGradient id={g} gradientUnits="userSpaceOnUse" x1={red(p[0])} y1={red(p[1])} x2={red(s[0])} y2={red(s[1])}>
        <stop offset="0" stopColor={tono(T, 0.55)} />
        <stop offset=".24" stopColor={tono(T, 0.96)} />
        <stop offset=".62" stopColor={tono(T, 0.42)} />
        <stop offset="1" stopColor={tono(T, 0.04)} />
      </linearGradient>
      <path d={l.pared(r, r2, de, a, n)} fill={`url(#${g})`} {...linea} />
      {cara !== false && tapa && <path d={l.linea(tapa, true)} fill={tono(T, cara ?? l.luz(tapa))} {...linea} />}
    </>
  );
}

/** Raya, marca o panel sobre una cara: en térmico casi no se nota. */
export function Raya({ c, d, ancho = 1, luz, q = 0.1, relleno }: { c: Capa; d: string; ancho?: number; luz?: number; q?: number; relleno?: string }) {
  if (relleno) return <path d={d} fill={c.termica ? color(q) : relleno} stroke={c.termica ? "none" : AZUL} strokeWidth={ancho} strokeLinejoin="round" />;
  return <path d={d} fill="none" stroke={c.termica ? color(q) : luz ? "#fff" : AZUL} strokeWidth={ancho} opacity={luz ?? 0.5} strokeLinecap="round" />;
}

/** Punto caliente: se difumina como en un termograma. `rx` y `ry` en pantalla. */
export function Brasa({ c, id, en: [x, y], rx, ry = rx, giro = 0, tope = 1 }: { c: Capa; id: string; en: [number, number]; rx: number; ry?: number; giro?: number; tope?: number }) {
  if (!c.termica) return null;
  const g = `${c.id}b${id}`;
  return (
    <>
      <radialGradient id={g}>
        <stop offset="0" stopColor={color(tope)} />
        <stop offset=".22" stopColor={color(tope * 0.92)} />
        <stop offset=".45" stopColor={color(tope * 0.75)} stopOpacity=".95" />
        <stop offset=".7" stopColor={color(tope * 0.56)} stopOpacity=".6" />
        <stop offset="1" stopColor={color(tope * 0.4)} stopOpacity="0" />
      </radialGradient>
      <ellipse rx={red(rx)} ry={red(ry)} fill={`url(#${g})`} transform={`translate(${red(x)} ${red(y)}) rotate(${giro})`} />
    </>
  );
}

/* ---------- el cuadro de la cámara ---------- */

/** Rectángulo que alcanza a ver la cámara: centro y sus dos medios lados. */
export interface Cuadro {
  c: P3;
  u: P3;
  v: P3;
}

const esquinas = ({ c, u, v }: Cuadro): P3[] => [suma(suma(c, u, -1), v), suma(suma(c, u), v), suma(suma(c, u), v, -1), suma(suma(c, u, -1), v, -1)];

export const contorno = (l: Lienzo, k: Cuadro) => l.linea(esquinas(k), true);

/** El cuadro como rectángulo de pantalla, con un poco de margen. */
export function marcoDe(l: Lienzo, k: Cuadro): [number, number, number, number] {
  const q = esquinas(k).map((p) => l.xy(p));
  const [xs, ys] = [q.map((p) => p[0]), q.map((p) => p[1])];
  return [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) + 4, Math.max(...ys) + 4];
}

/** Las cuatro esquinas del cuadro, como en la pantalla de una cámara. */
export function Esquinas({ l, k, largo = 0.3, ancho = 4 }: { l: Lienzo; k: Cuadro; largo?: number; ancho?: number }) {
  const q = esquinas(k);
  const d = q
    .map((p, i) => {
      const hacia = (o: P3) => suma(p, resta(o, p), largo / 2);
      return l.linea([hacia(q[(i + 3) % 4]), p, hacia(q[(i + 1) % 4])]);
    })
    .join("");
  return (
    <g fill="none" strokeLinejoin="miter">
      <path d={d} stroke={AZUL} strokeWidth={ancho + 3.4} strokeLinecap="square" />
      <path d={d} stroke="#fff" strokeWidth={ancho} strokeLinecap="square" />
    </g>
  );
}

/** Envolvente de unos puntos en pantalla. */
function envolvente(pts: [number, number][]): [number, number][] {
  const o = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lado = (p: [number, number][]) => {
    const h: [number, number][] = [];
    for (const q of p) {
      while (h.length > 1) {
        const [a, b] = h.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...lado(o), ...lado(o.reverse())];
}

/** La vista que sale del lente y llega a las cuatro esquinas del cuadro. */
export function Cono({ id, l, desde, k }: { id: string; l: Lienzo; desde: P3; k: Cuadro }) {
  const a = l.xy(desde);
  const q = esquinas(k).map((p) => l.xy(p));
  const m = l.xy(k.c);
  const trazo = (p: [number, number][]) => p.map(([x, y]) => `${red(x)} ${red(y)}`).join("L");
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={red(a[0])} y1={red(a[1])} x2={red(m[0])} y2={red(m[1])}>
        <stop offset="0" stopColor="#ffb43c" stopOpacity=".7" />
        <stop offset="1" stopColor="#ffd796" stopOpacity=".3" />
      </linearGradient>
      <path d={`M${trazo(envolvente([a, ...q]))}z`} fill={`url(#${id})`} />
      <path d={q.map((p) => `M${trazo([a, p])}`).join("")} stroke="var(--secondary)" strokeWidth="1.6" opacity=".9" />
    </>
  );
}

/* ---------- la escena de los equipos que se eligen ---------- */

/** La misma vista para los ocho equipos: al cambiar de uno a otro nada brinca. */
export const OJO: Ojo = { giro: 30, elevacion: 17, escala: 120, cx: 428, cy: 266 };
/** Altura del piso sobre el que se paran el equipo y el poste. */
export const PISO = -1.62;
