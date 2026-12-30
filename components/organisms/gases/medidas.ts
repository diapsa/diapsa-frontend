/** Medidas del transformador, en su cuadro de 720 por 460. */
export type XY = [number, number];

export const CUADRO = "8 6 704 446";

/** La ventana del tanque: x, y, ancho y alto. */
export const VENTANA = { x: 166, y: 158, w: 380, h: 242 } as const;
/** Donde se calienta: la conexión de arriba de la bobina de en medio. */
export const CONEXION: XY = [360, 199];

/** La salida forrada de papel baja de la conexión al borde de su bobina; `x` es el centro de la bobina. */
export const salida = (x: number) => `M${x} 211C${x} 234 ${x + 29} 226 ${x + 29} 250V270`;

/** El acetileno sale pegado a la conexión. */
export const ACETILENO: XY[] = [[302, 176], [430, 184], [326, 236], [408, 230], [280, 208], [446, 218], [296, 250], [424, 252]];
/** El aceite sano también trae un poco de gas, repartido. */
const SANO: XY[] = [[232, 178], [492, 236], [300, 330], [414, 382]];

const lejos = ([a, b]: XY, [c, d]: XY) => Math.hypot(a - c, b - d);
/** Azar fijo: el mismo dibujo en el servidor y en el navegador. */
const azar = (n: number) => {
  const s = Math.sin(n * 91.7) * 4337.3;
  return s - Math.floor(s);
};

/**
 * Los 80 lugares del etileno. Primero los cuatro del aceite sano y luego del más
 * cercano a la conexión al más lejano: cada mes se prenden los primeros.
 */
export const ETILENO: { en: XY; giro: number; lejos: number }[] = (() => {
  const { x, y, w, h } = VENTANA;
  const malla: XY[] = [];
  for (let f = 0; f * 29 < h - 26; f++) for (let c = 0; c * 31 < w - 24; c++) malla.push([x + 16 + c * 31 + (f % 2) * 14 + (azar(f * 17 + c) - 0.5) * 11, y + 15 + f * 29 + (azar(f * 31 + c + 5) - 0.5) * 11]);
  const libres = malla
    .filter((p) => p[0] < x + w - 13 && p[1] < y + h - 12)
    .filter((p) => Math.abs(p[0] - CONEXION[0]) > 30 || Math.abs(p[1] - CONEXION[1]) > 24)
    .filter((p) => ACETILENO.every((q) => lejos(p, q) > 15) && SANO.every((q) => lejos(p, q) > 18))
    .map((p, i) => ({ p, d: lejos(p, CONEXION) * (0.7 + azar(i + 3) * 0.6) }))
    .sort((a, b) => a.d - b.d)
    .map(({ p }) => p);
  return [...SANO, ...libres].slice(0, 80).map((p, i) => ({
    en: [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10],
    giro: Math.round(azar(i + 11) * 170) - 85,
    lejos: Math.round(lejos(p, CONEXION)),
  }));
})();
