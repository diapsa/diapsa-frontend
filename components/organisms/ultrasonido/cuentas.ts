/** Cuánto suena según dónde está el detector: sube al acercarse a cada punto. */
export interface Campo {
  fondo: number;
  /** Qué tan lejos se alcanza a oír. */
  ancho: number;
  puntos: { id: string; x: number; nivel: number }[];
}

export const nivelEn = (x: number, { fondo, ancho, puntos }: Campo) => Math.round(fondo + Math.max(...puntos.map((p) => (p.nivel - fondo) * Math.exp(-(((x - p.x) / ancho) ** 2)))));

/** Con qué se hace el fondo de cada sonido, en decibeles. */
export const FONDO = { aire: 8, rodamiento: 8, tablero: 6 } as const;
/** Arriba de esto se pinta naranja: hay algo que atender. */
export const ATIENDE = { aire: 25, rodamiento: 24, tablero: 25 } as const;

export const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
