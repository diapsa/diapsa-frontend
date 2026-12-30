import { FUGAS, PLANO, type Acomodo, type Fuga, type XY } from "./medidas";

/** Azar fijo: la misma nube en el servidor y en el navegador. */
const azar = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5;
  return s - Math.floor(s);
};
export const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

interface Forma {
  /** Por dónde va el gas, desde donde sale. */
  camino: XY[];
  /** Ancho de la primera y de la última bocanada. */
  de: number;
  a: number;
  n: number;
  semilla: number;
}

/** La brida suelta más que ninguna y el viento se la lleva lejos del cuarto; la válvula, un hilo. */
const FORMA: Record<Fuga, Forma> = {
  sello: { camino: [[0, 0], [4, -26], [-2, -58], [6, -92], [14, -124]], de: 6, a: 34, n: 22, semilla: 3 },
  brida: { camino: [[0, 0], [-13, -26], [-38, -50], [-84, -66], [-146, -66]], de: 8, a: 42, n: 28, semilla: 11 },
  valvula: { camino: [[0, 0], [16, -5], [38, -13], [64, -17], [92, -27]], de: 3.4, a: 11, n: 26, semilla: 7 },
};

const bocanadas = ({ camino, de, a, n, semilla }: Forma) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const k = Math.min(camino.length - 2, Math.floor(t * (camino.length - 1)));
    const f = t * (camino.length - 1) - k;
    const [p, q] = [camino[k], camino[k + 1]];
    const r = de + (a - de) * t;
    const x = p[0] + (q[0] - p[0]) * f + (azar(i + semilla) - 0.5) * r * 1.2 * t;
    const y = p[1] + (q[1] - p[1]) * f + (azar(i * 3 + semilla) - 0.5) * r * 1.5 * t;
    return { x: r1(x), y: r1(y), rx: r1(r * (0.9 + azar(i * 5 + semilla) * 0.6)), ry: r1(r * (0.7 + azar(i * 7 + semilla) * 0.5)), o: r2(0.86 - t * 0.6), giro: Math.round(azar(i * 11 + semilla) * 80 - 40) };
  });

/** Bajo el techo la nube se aplana y se extiende a los lados, más hacia uno. */
const TECHO = Array.from({ length: 20 }, (_, i) => {
  const lado = (i / 19) * 2 - 1;
  const cae = 1 - Math.abs(lado);
  return { x: r1(24 + lado * 118), y: r1(-140 - cae * 3 + azar(i + 40) * 12), rx: r1(30 + cae * 14), ry: r1(9 + cae * 13), o: r2(0.2 + cae * 0.24), giro: 0 };
});

const de = (f: Fuga) => [...bocanadas(FORMA[f]), ...(f === "sello" ? TECHO : [])];
/** Las manchas que forman la nube de cada fuga, medidas desde donde sale el gas. */
export const MANCHAS: Record<Fuga, ReturnType<typeof de>> = { sello: de("sello"), brida: de("brida"), valvula: de("valvula") };

/** En celular el cuarto está al revés y su techo, más bajo; sobre el filtro hay menos cielo. */
export const escala = (a: Acomodo, f: Fuga): XY => (a === "ancho" ? [1, 1] : f === "sello" ? [-1, 0.9] : f === "brida" ? [0.88, 0.72] : [0.88, 0.88]);

/** Cuánto de una mancha se nota: su orilla se desvanece. */
const NOTA = 0.5;

/** La fuga cuyo gas se ve en la pantalla de la cámara, si hay. Si se ven dos, la que queda más al centro. */
export const enPantalla = (a: Acomodo, [x, y]: XY): Fuga | undefined => {
  const { pantalla: p, fugas } = PLANO[a];
  let cerca = Infinity;
  let hallada: Fuga | undefined;
  for (const f of FUGAS) {
    const [ex, ey] = escala(a, f);
    for (const m of MANCHAS[f]) {
      const [dx, dy] = [Math.abs(fugas[f].sale[0] + m.x * ex - x), Math.abs(fugas[f].sale[1] + m.y * ey - y)];
      if (dx > p.w / 2 + m.rx * NOTA || dy > p.h / 2 + m.ry * NOTA) continue;
      const lejos = Math.hypot(dx, dy);
      if (lejos < cerca) [cerca, hallada] = [lejos, f];
    }
  }
  return hallada;
};
