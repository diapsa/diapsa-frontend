/** Veces por vuelta y altura en mm/s. */
export type Pico = [veces: number, altura: number];

/** Un rodamiento dañado: 3.25 golpes por vuelta y sus armónicos. En conjunto, 7.6 mm/s. */
const GOLPES = 3.25;
export const RODAMIENTO: { picos: Pico[]; marca: number[] } = {
  picos: [[1, 2.1], [2, 1.1], [GOLPES, 5.6], [GOLPES * 2, 3.85], [GOLPES * 3, 2.4]],
  marca: [GOLPES, GOLPES * 2, GOLPES * 3],
};

/** Tres vueltas de ultrasonido: cada golpe sube de una vez y se apaga antes del siguiente. */
const POR_GOLPE = 28;
const FUERZA = [1, 0.93, 0.98, 0.9, 0.96];
export const PUNTOS = Math.round(3 * GOLPES * POR_GOLPE);
export const ONDA = Array.from({ length: PUNTOS + 1 }, (_, i) => {
  const paso = i + POR_GOLPE / 2;
  const fuerza = FUERZA[Math.floor(paso / POR_GOLPE) % FUERZA.length];
  const alto = 0.05 + 0.03 * Math.abs(Math.sin(i * 1.7)) + 0.9 * fuerza * Math.exp((-6.5 * (paso % POR_GOLPE)) / POR_GOLPE);
  return `${i ? "L" : "M"}${i} ${(i % 2 ? alto : -alto).toFixed(3)}`;
}).join("");
