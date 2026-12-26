/**
 * Geometría del impulsor que recorre los cuatro pasos de PasosRefaccion.
 *
 * El impulsor se define una sola vez en tres dimensiones (disco, cubo y álabes
 * curvos) y se proyecta a trazos SVG. Así es la misma pieza en los cuatro
 * dibujos, con la misma perspectiva: gastada, en el modelo, en la máquina y
 * montada. Se calcula en el servidor; al navegador solo llegan los trazos.
 *
 * Medidas en radios del disco: el disco nuevo mide 1.
 */

export type P3 = [number, number, number];
type Mover = (p: P3) => P3;
type RGB = [number, number, number];

/** Cámara ortográfica: x a la derecha, y hacia el fondo, z hacia arriba. */
export interface Camara {
  /** Elevación en grados. */
  elevacion: number;
  escala: number;
  cx: number;
  cy: number;
}

export interface Trazo {
  d: string;
  fill?: string;
  /** Arista: se dibuja solo la línea. */
  linea?: boolean;
}

const RAD = Math.PI / 180;

/** Trazo con pasos relativos a una décima: pesa la mitad que con coordenadas absolutas. */
function trazar(pts: [number, number][]): string {
  let [px, py] = [0, 0];
  const par = (x: number, y: number) => `${x / 10}${y < 0 ? "" : " "}${y / 10}`;
  return pts
    .map(([a, b], i) => {
      const [x, y] = [Math.round(a * 10), Math.round(b * 10)];
      const paso = i ? `${i === 1 ? "l" : x - px < 0 ? "" : " "}${par(x - px, y - py)}` : `M${par(x, y)}`;
      [px, py] = [x, y];
      return paso;
    })
    .join("");
}

export const ALABES = 6;
const GROSOR_DISCO = 0.13;
const R_INTERIOR = 0.33;
const R_EXTERIOR = 0.97;
const GIRO = 78 * RAD;
const GRUESO = 0.085;
const TRAMOS = 8;
export const CUBO = { base: 0.3, punta: 0.24, alto: 0.62, barreno: 0.12 };

/* ---------- desgaste ---------- */

/** Mordidas del borde: ángulo en grados, ancho y profundidad. */
const MORDIDAS: [number, number, number][] = [
  [-104, 11, 0.15],
  [-34, 13, 0.21],
  [-14, 6, 0.09],
  [64, 12, 0.14],
  [158, 10, 0.12],
  [-150, 14, 0.19],
];

/** Radio del disco gastado en un ángulo. */
export function radioGastado(ang: number): number {
  const g = ang / RAD;
  let r = 0.955 + 0.006 * Math.sin(ang * 7) + 0.005 * Math.sin(ang * 23 + 1);
  for (const [c, ancho, prof] of MORDIDAS) {
    let dif = Math.abs((((g - c) % 360) + 540) % 360 - 180);
    if (dif < ancho) {
      dif /= ancho;
      r -= prof * (1 - dif * dif) ** 0.7 * (0.88 + 0.12 * Math.sin(g * 1.1));
    }
  }
  return r;
}

/** Hasta dónde llega cada álabe gastado, de 0 a 1. */
const PUNTAS = [0.74, 0.9, 0.62, 0.84, 0.7, 0.88];

/* ---------- álabes ---------- */

function alturaAlabe(t: number, gastado: boolean, i: number): number {
  const nueva = 0.47 - 0.17 * t;
  if (!gastado) return nueva;
  const fin = PUNTAS[i];
  const s = Math.min(1, t / fin);
  return nueva * (1 - 0.5 * s ** 3) - 0.025 * (1 + Math.sin(t * 31 + i * 2)) * s;
}

function centroAlabe(i: number, t: number): [number, number] {
  const r = R_INTERIOR + (R_EXTERIOR - R_INTERIOR) * t;
  const a = (i * 2 * Math.PI) / ALABES + 0.35 - GIRO * t;
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** Los dos cantos del álabe en t: izquierda y derecha de su línea media. */
function cantos(i: number, t: number): [[number, number], [number, number]] {
  const [x, y] = centroAlabe(i, t);
  const [x2, y2] = centroAlabe(i, t + 0.01);
  const l = Math.hypot(x2 - x, y2 - y);
  const nx = -(y2 - y) / l;
  const ny = (x2 - x) / l;
  const g = (GRUESO * (1 - 0.3 * t)) / 2;
  return [
    [x + nx * g, y + ny * g],
    [x - nx * g, y - ny * g],
  ];
}

/* ---------- proyección ---------- */

export class Lienzo {
  private s: number;
  private c: number;
  constructor(
    private cam: Camara,
    private mover: Mover = (p) => p,
  ) {
    this.s = Math.sin(cam.elevacion * RAD);
    this.c = Math.cos(cam.elevacion * RAD);
  }

  /** Punto en pantalla. */
  xy(p: P3): [number, number] {
    const [x, y, z] = this.mover(p);
    const { cx, cy, escala } = this.cam;
    return [cx + x * escala, cy - (z * this.c + y * this.s) * escala];
  }

  /** Cercanía al observador, medida en el plano del disco. */
  cerca(x: number, y: number): number {
    const o = this.mover([0, 0, 0]);
    const p = this.mover([x, y, 0]);
    return -(p[1] - o[1]) * this.c + (p[2] - o[2]) * this.s;
  }

  linea(pts: P3[], cerrar = false): string {
    return trazar(pts.map((p) => this.xy(p))) + (cerrar ? "z" : "");
  }

  /** Verdadero si la cara (en orden antihorario visto de fuera) da al frente. */
  alFrente(pts: P3[]): boolean {
    let area = 0;
    const q = pts.map((p) => this.xy(p));
    q.forEach(([x, y], i) => {
      const [x2, y2] = q[(i + 1) % q.length];
      area += x * y2 - x2 * y;
    });
    return area < -0.01;
  }

  /** Luz de 0 a 1 según hacia dónde mira la cara; viene de arriba a la izquierda. */
  luz(pts: P3[]): number {
    const [a, b, d] = [pts[0], pts[1], pts[pts.length - 1]].map((p) => this.mover(p));
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(m[0], m[1], m[2]) || 1;
    return Math.max(0, Math.min(1, 0.36 + (0.64 * (-0.5 * m[0] - 0.42 * m[1] + 0.76 * m[2])) / l));
  }

  circulo(r: number | ((a: number) => number), z: number, pasos = 72): P3[] {
    return Array.from({ length: pasos }, (_, k) => {
      const a = (k / pasos) * 2 * Math.PI;
      const R = typeof r === "number" ? r : r(a);
      return [R * Math.cos(a), R * Math.sin(a), z] as P3;
    });
  }

  /** Pared visible de un tambor (o cono) entre dos alturas, en una sola cara. */
  pared(r0: number | ((a: number) => number), r1: number | ((a: number) => number), z0: number, z1: number, pasos = 72): string {
    const abajo = this.circulo(r0, z0, pasos);
    const arriba = this.circulo(r1, z1, pasos);
    const ve = abajo.map((_, k) => {
      const j = (k + 1) % pasos;
      return this.alFrente([abajo[k], abajo[j], arriba[j], arriba[k]]);
    });
    /* primer tramo visible tras uno oculto: el recorrido no se parte */
    let ini = ve.findIndex((v, k) => v && !ve[(k - 1 + pasos) % pasos]);
    if (ini < 0) ini = 0;
    let fin = ini;
    for (let k = 0; k < pasos; k++) if (ve[(ini + k) % pasos]) fin = ini + k + 1;
    const idx = Array.from({ length: fin - ini + 1 }, (_, k) => (ini + k) % pasos);
    return this.linea([...idx.map((k) => abajo[k]), ...idx.reverse().map((k) => arriba[k])], true);
  }

  /** Extremos en pantalla del ancho de un tambor, para orientar su degradado. */
  ancho(r: number, z: number): { x1: number; y1: number; x2: number; y2: number } {
    const [ox, oy] = this.xy([0, 0, z]);
    let mejor: [number, number] = [ox, oy];
    let dist = 0;
    for (const p of this.circulo(r, z)) {
      const [x, y] = this.xy(p);
      const l = Math.hypot(x - ox, y - oy);
      if (l > dist && x <= ox) {
        dist = l;
        mejor = [x, y];
      }
    }
    const v = (k: number) => Math.round(k * 10) / 10;
    return { x1: v(mejor[0]), y1: v(mejor[1]), x2: v(2 * ox - mejor[0]), y2: v(2 * oy - mejor[1]) };
  }
}

export type Tono = { sombra: RGB; claro: RGB };

export const tono = (t: Tono, luz: number) =>
  "#" + t.sombra.map((s, i) => Math.round(s + (t.claro[i] - s) * luz).toString(16).padStart(2, "0")).join("");

interface Opciones {
  gastado?: boolean;
  /** Álabes que se dibujan; por omisión, todos. */
  alabes?: number[];
  /** Tramos por álabe: más, para una curva suave en un dibujo grande. */
  tramos?: number;
}

/**
 * Álabes y cubo, de atrás hacia adelante. Las caras seguidas con el mismo
 * tono se juntan en un solo trazo para que el HTML no crezca.
 */
export function alabesYCubo(l: Lienzo, t: Tono, { gastado = false, alabes, tramos: TR = TRAMOS }: Opciones = {}): Trazo[] {
  const caras: { k: number; trazos: Trazo[] }[] = [];
  const z = GROSOR_DISCO;
  const lista = alabes ?? Array.from({ length: ALABES }, (_, i) => i);

  for (const i of lista) {
    const fin = gastado ? PUNTAS[i] : 1;
    for (let s = 0; s < TR; s++) {
      const t0 = (s / TR) * fin;
      const t1 = ((s + 1) / TR) * fin;
      const [a0, b0] = cantos(i, t0);
      const [a1, b1] = cantos(i, t1);
      const h0 = z + alturaAlabe(t0, gastado, i);
      const h1 = z + alturaAlabe(t1, gastado, i);
      const trazos: Trazo[] = [];
      const poner = (pts: P3[]) => {
        if (l.alFrente(pts)) trazos.push({ d: l.linea(pts, true), fill: tono(t, l.luz(pts)) });
      };
      const izq: P3[] = [[...a1, z], [...a0, z], [...a0, h0], [...a1, h1]];
      const der: P3[] = [[...b0, z], [...b1, z], [...b1, h1], [...b0, h0]];
      poner(izq);
      poner(der);
      if (s === TR - 1) poner([[...b1, z], [...a1, z], [...a1, h1], [...b1, h1]]);
      if (s === 0) poner([[...a0, z], [...b0, z], [...b0, h0], [...a0, h0]]);
      poner([[...b0, h0], [...b1, h1], [...a1, h1], [...a0, h0]]);
      /* aristas: canto superior por los dos lados y pie de la cara visible */
      let d = l.linea([[...a0, h0], [...a1, h1]]) + l.linea([[...b0, h0], [...b1, h1]]);
      if (l.alFrente(izq)) d += l.linea([[...a0, z], [...a1, z]]);
      if (l.alFrente(der)) d += l.linea([[...b0, z], [...b1, z]]);
      if (s === TR - 1) d += l.linea([[...a1, z], [...a1, h1], [...b1, h1], [...b1, z]]);
      trazos.push({ d, linea: true });
      const [mx, my] = centroAlabe(i, (t0 + t1) / 2);
      caras.push({ k: l.cerca(mx, my), trazos });
    }
  }

  caras.push({ k: 0, trazos: [{ d: "cubo" }] });
  return caras.sort((a, b) => a.k - b.k).flatMap((c) => c.trazos);
}

/** Contorno superior de cada álabe, para comparar lo gastado con lo corregido. */
export function contornoAlabe(l: Lienzo, i: number, gastado: boolean): string {
  const fin = gastado ? PUNTAS[i] : 1;
  const ts = Array.from({ length: 9 }, (_, k) => (k / 8) * fin);
  const alto = (t: number) => GROSOR_DISCO + alturaAlabe(t, gastado, i);
  return l.linea(
    [
      ...ts.map((t) => [...cantos(i, t)[0], alto(t)] as P3),
      ...ts.reverse().map((t) => [...cantos(i, t)[1], alto(t)] as P3),
    ],
    true,
  );
}

/* ---------- línea del escáner ---------- */

/** Altura de la pieza gastada en un punto; menos de cero si no hay pieza. */
function altura(x: number, y: number): number {
  const r = Math.hypot(x, y);
  if (r < CUBO.barreno) return GROSOR_DISCO;
  if (r < CUBO.base) return r < CUBO.punta ? CUBO.alto : CUBO.alto - ((r - CUBO.punta) / (CUBO.base - CUBO.punta)) * (CUBO.alto - GROSOR_DISCO);
  if (r > radioGastado(Math.atan2(y, x))) return 0;
  for (let i = 0; i < ALABES; i++) {
    for (let k = 0; k <= 40; k++) {
      const t = (k / 40) * PUNTAS[i];
      const [cx, cy] = centroAlabe(i, t);
      if (Math.hypot(cx - x, cy - y) < GRUESO / 2) return GROSOR_DISCO + alturaAlabe(t, true, i);
    }
  }
  return GROSOR_DISCO;
}

function seVe(x: number, y: number, z: number, elevacion: number): boolean {
  const sube = Math.tan(elevacion * RAD);
  for (let k = 1; k <= 26; k++) {
    const a = k * 0.03;
    if (altura(x, y - a) > z + a * sube + 0.015) return false;
  }
  return true;
}

/** Corte del haz sobre la pieza, de un punto a otro de la mesa: el perfil que ve el escáner. */
export function perfilHaz(l: Lienzo, [x0, y0]: [number, number], [x1, y1]: [number, number], elevacion: number): string {
  const tramos: [number, number][][] = [[]];
  const pasos = 200;
  for (let k = 0; k <= pasos; k++) {
    const x = x0 + ((x1 - x0) * k) / pasos;
    const y = y0 + ((y1 - y0) * k) / pasos;
    const z = altura(x, y);
    if (seVe(x, y, z, elevacion)) tramos[tramos.length - 1].push(l.xy([x, y, z]));
    else if (tramos[tramos.length - 1].length) tramos.push([]);
  }
  /* los puntos que siguen la misma recta sobran */
  const limpio = tramos.map((t) =>
    t.filter((p, i) => {
      if (!i || i === t.length - 1) return true;
      const [a, b] = [t[i - 1], t[i + 1]];
      return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 0.02;
    }),
  );
  return limpio.filter((t) => t.length > 1).map(trazar).join("");
}

/** Puntos ya capturados: los que quedan detrás del haz. */
export function nube(l: Lienzo, detras: (x: number, y: number) => boolean, elevacion: number, paso = 0.095): string {
  const pts: [number, number][] = [];
  for (let y = 0.98; y >= -0.98; y -= paso) {
    for (let x = -0.98; x <= 0.98; x += paso) {
      const z = altura(x, y);
      if (z > 0 && detras(x, y) && seVe(x, y, z, elevacion)) pts.push(l.xy([x, y, z]));
    }
  }
  return pts.map((p) => trazar([p]) + "h0").join("");
}

export { GROSOR_DISCO };
