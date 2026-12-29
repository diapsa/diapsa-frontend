/**
 * La única tabla de la página: de aquí salen los dos sonidos, sus trazos y las
 * barras de la hoja. Si algo cambia aquí, cambia en todos lados.
 *
 * Un sonido es una suma de tonos fijos (el zumbido) y, si algo cambió, ráfagas
 * cortas: ultrasonido bajado a 2 kHz para que se pueda oír.
 */

export interface Tono {
  hz: number;
  amp: number;
}

export interface Rafagas {
  /** En qué parte del ciclo de 60 Hz cae cada una, de 0 a 1. */
  fases: number[];
  amp: number;
  /** Cuánto cambia la fuerza de una a otra, de 0 a 1. */
  varia: number;
  /** Cuánto se corre de su lugar, en milésimas de segundo. */
  corre: number;
  /** Qué parte de las veces no aparece. */
  falta: number;
  /** En cuánto se apaga, en milésimas de segundo. */
  dura: number;
  semilla: number;
}

export interface Sonido {
  tonos: Tono[];
  rafagas?: Rafagas;
}

export const RED = 60;
/** A qué tono se baja el ultrasonido para la demostración. */
const BAJADO = 2000;

const ZUMBIDO: Tono[] = [1.02, 0.28, 0.67, 0.22, 0.04, 0.035].map((amp, k) => ({ hz: 120 * (k + 1), amp }));

/** El mismo transformador, cuando estaba sano. */
export const ANTES: Sonido = { tonos: ZUMBIDO };
/** Y hoy. */
export const HOY: Sonido = { tonos: ZUMBIDO, rafagas: { fases: [0.17, 0.67], amp: 1.35, varia: 0.42, corre: 0.5, falta: 0.2, dura: 0.55, semilla: 31 } };

/** Azar que siempre sale igual: el trazo dibujado es el mismo que suena. */
function dado(semilla: number) {
  let a = semilla * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Las ráfagas se repiten cada 8 segundos: nadie alcanza a notarlo. */
export const VUELTA = 8;
interface Golpe {
  /** Cuándo, en segundos. */
  t: number;
  amp: number;
}

export function golpes(r: Rafagas): Golpe[] {
  const azar = dado(r.semilla);
  const sale: Golpe[] = [];
  for (let c = 0; c < VUELTA * RED; c++) {
    for (const f of r.fases) {
      const amp = r.amp * (1 + r.varia * (2 * azar() - 1));
      const t = (c + f) / RED + (r.corre / 1000) * (2 * azar() - 1);
      if (azar() >= r.falta && t > 0 && t < VUELTA - 0.02) sale.push({ t, amp });
    }
  }
  return sale;
}

const SUBE = 0.00012;
/** Una ráfaga: sube de golpe y se apaga. `d` es el tiempo desde que empezó, en segundos. */
export const rafaga = (d: number, dura: number) => (d < 0 ? 0 : (1 - Math.exp(-d / SUBE)) * Math.exp(-d / (dura / 1000)) * Math.sin(2 * Math.PI * BAJADO * d));

export const zumbido = (tonos: Tono[], t: number) => tonos.reduce((s, { hz, amp }, k) => s + amp * Math.sin(2 * Math.PI * hz * t + k * 1.1), 0);

/** Actividad por día, para la hoja. El último es el de hoy. */
export const CATORCE = [3, 2, 4, 3, 3, 2, 3, 4, 2, 3, 3, 16, 29, 44];
/** Desde cuál va creciendo. */
export const DESDE = 11;
