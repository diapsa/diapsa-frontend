/**
 * La cuenta detrás de los colores de Termografía. Aquí no hay componentes.
 *
 * Los colores salen de la barra de un termograma real, así que un dibujo y una
 * inspección se leen igual. Ningún color se escribe a mano: se calcula con la
 * temperatura y los dos extremos de la escala, como lo hace una cámara.
 */

type RGB = [number, number, number];

/** De lo más frío (0) a lo más caliente (1), cada 0.05. */
const BARRA: RGB[] = [
  [1, 3, 74], [0, 14, 94], [0, 51, 136], [0, 71, 170], [0, 94, 207], [0, 113, 223], [4, 133, 202],
  [17, 151, 132], [89, 179, 39], [151, 200, 5], [202, 213, 1], [233, 211, 6], [247, 197, 12], [255, 163, 22],
  [255, 110, 36], [252, 45, 55], [248, 24, 73], [248, 64, 98], [253, 126, 126], [255, 191, 165], [255, 230, 205],
];

const entre = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Color de un lugar de la escala. Fuera de ella se queda en el extremo. */
export function rgb(q: number): RGB {
  const v = entre(q) * (BARRA.length - 1);
  const i = Math.min(BARRA.length - 2, Math.floor(v));
  return BARRA[i].map((n, k) => n + (BARRA[i + 1][k] - n) * (v - i)) as RGB;
}

const hex = (c: number[]) => "#" + c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");

export interface Escala {
  /** Los dos extremos, en °C. */
  piso: number;
  tope: number;
}

/** Dónde cae una temperatura en la escala: 0 es el piso y 1 el tope. */
export const lugar = (t: number, { piso, tope }: Escala) => (t - piso) / (tope - piso);
export const color = (t: number, e: Escala) => hex(rgb(lugar(t, e)));
/** Los mismos lugares sin color: de casi negro a casi blanco. */
export const grisDe = (q: number): RGB => [0, 1, 2].map(() => 38 + entre(q) * 202) as RGB;

/** Desde aquí la barra ya es roja; arriba del tope se ve casi blanca y también llama la atención. */
const ROJO = 0.72;
export const seVeRojo = (t: number, e: Escala) => lugar(t, e) >= ROJO;

/* ---------- el dibujo guarda temperaturas, no colores ---------- */

/**
 * Las piezas se pintan en gris, y ese gris es su temperatura: negro 20 °C y
 * blanco 80 °C. Un filtro lo cambia por color según la escala que se elija.
 */
export const GRIS = { de: 20, a: 80 };
export const gris = (t: number) => {
  const n = Math.round(entre((t - GRIS.de) / (GRIS.a - GRIS.de)) * 255);
  return hex([n, n, n]);
};

/** El ambiente del ejemplo, en °C. */
export const AMBIENTE = 30;

/**
 * Las tres columnas del filtro. Con `carga` menor a 1, lo que cada pieza está
 * arriba del ambiente baja con el cuadrado de la corriente: el mismo dibujo
 * sirve para cualquier carga.
 */
export function tablas(e: Escala, carga = 1, sinColor = false): [string, string, string] {
  const n = 61;
  const filas = Array.from({ length: n }, (_, k) => {
    const t = GRIS.de + ((GRIS.a - GRIS.de) * k) / (n - 1);
    const q = lugar(AMBIENTE + (t - AMBIENTE) * carga ** 2, e);
    return sinColor ? grisDe(q) : rgb(q);
  });
  return [0, 1, 2].map((c) => filas.map((f) => Math.round((f[c] / 255) * 1e3) / 1e3).join(" ")) as [string, string, string];
}

/* ---------- la conexión del ejemplo ---------- */

/** Lo que mide cada fase a plena carga: A, B y C. La B está floja. */
export const FASES: [number, number, number] = [45, 73, 45];
/** Las mismas, ya reparada la B. */
export const REPARADAS: [number, number, number] = [45, 45.6, 45];

export const CARGAS = [25, 40, 60, 80, 100] as const;
export type Carga = (typeof CARGAS)[number];
/** Con menos de esto no se califica: se vuelve a medir. */
export const CARGA_MINIMA = 40;

const un = (v: number) => Math.round(v * 10) / 10;
/** Temperatura a una carga, si a plena carga mide `t`. El calentamiento crece con el cuadrado de la corriente. */
export const aCarga = (t: number, carga: number) => un(AMBIENTE + (t - AMBIENTE) * (carga / 100) ** 2);

/** Sana, floja y su diferencia. La diferencia se redondea una sola vez. */
export function medida(carga: number) {
  const c = (carga / 100) ** 2;
  return { carga, sana: aCarga(FASES[0], carga), floja: aCarga(FASES[1], carga), dif: un((FASES[1] - FASES[0]) * c) };
}

export type Accion = "investiga" | "programa" | "repara";

/**
 * Tabla ANSI/NETA MTS 100.18, contra una pieza igual con carga similar. Va en
 * grados enteros: entre 3 y 4 no dice nada, y ahí esto tampoco contesta.
 */
export function neta(dif: number): Accion | null {
  if (dif > 15) return "repara";
  if (dif >= 4) return "programa";
  if (dif >= 1 && dif <= 3) return "investiga";
  return null;
}

/* ---------- la escala que mueve el lector ---------- */

export const PISO_ESCALA = 20;
/** Paradas del tope, en °C: más juntas donde cambia el color. */
export const TOPES = [36, 38, 40, 41, 44, 47, 50, 53, 55, 60, 70, 80, 95, 120];
/** En la que arranca: las tres en rojo, aunque dos estén sanas. */
export const TOPE_INICIAL = 38;

/** Cuántas fases llaman la atención con ese tope. */
export const enRojo = (temps: number[], tope: number) => temps.filter((t) => seVeRojo(t, { piso: PISO_ESCALA, tope })).length;
