/**
 * Cómo se dibuja cada sonido: barras verticales centradas, como en una
 * grabación. Se calculan siempre igual. Son dibujos, no mediciones.
 */

export type ClaseOnda = "aire" | "siseo" | "golpes" | "pulsos";

/** Números de 0 a 1 que siempre salen en el mismo orden. */
export function azar(semilla: number) {
  let s = semilla * 7919 + 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const FORMAS: Record<ClaseOnda, (i: number, n: number, a: () => number) => number> = {
  /* el aire: denso y parejo */
  aire: (_, __, a) => 0.68 + a() * 0.32,
  /* falta de grasa: parejo, más quebrado */
  siseo: (_, __, a) => 0.42 + a() * 0.36,
  /* un rodamiento dañado: siseo con picos que no llevan orden */
  golpes: (i, __, a) => ([3, 4, 9, 15, 16, 21, 27, 33].includes(i) ? 0.86 + a() * 0.14 : 0.2 + a() * 0.18),
  /* una descarga en el aire: golpes a intervalos iguales */
  pulsos: (i) => [1, 0.62, 0.24, 0.12, 0.24, 0.62][i % 6],
};

/** Alturas de 0 a 1. */
export function alturas(clase: ClaseOnda, n: number, semilla = 5) {
  const a = azar(semilla);
  return Array.from({ length: n }, (_, i) => FORMAS[clase](i, n, a));
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Un solo trazo con todas las barras, alrededor de y = 0. */
export const barras = (hs: number[], paso: number, alto: number, x0 = 0) => hs.map((h, i) => `M${r1(x0 + i * paso)} ${r1((-h * alto) / 2)}v${r1(h * alto)}`).join("");
