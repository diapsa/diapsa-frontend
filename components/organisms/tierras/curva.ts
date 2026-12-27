/**
 * La medición por caída de potencial, en números. Es ligera a propósito: la usa
 * el navegador al mover la estaca, y también el dibujo que hace el servidor.
 *
 * Modelo de terreno parejo: con las dos estacas y el electrodo en línea, lo que
 * se lee entre lo que de verdad vale es 1 + a (1 / (1 - p) - 1 / p - 1), donde p
 * es la distancia de la estaca que se mueve. Da exactamente 1 en p = 0.618: de
 * ahí sale la regla del 62 %.
 */

export const REGLA = 0.618;
/** Tamaño del electrodo contra la distancia a la estaca de corriente. */
const A = 0.045;
/** Hasta dónde se puede mover la estaca: empieza donde acaba el concreto del registro. */
export const RECORRIDO = [0.14, 0.92] as const;
/** El límite de la red contra el valor del registro B: 25 entre 31.6. */
export const LIMITE = 25 / 31.6;

/** Lo que se lee, como fracción del valor verdadero. */
export const lectura = (p: number) => 1 + A * (1 / (1 - p) - 1 / p - 1);

/** parece: tan cerca que el malo parece bueno; cerca: lectura falsa; sube: todavía cambia; plana: el valor bueno; lejos: vuelve a cambiar. */
export type Zona = "parece" | "cerca" | "sube" | "plana" | "lejos";
export const zona = (p: number): Zona => (lectura(p) < LIMITE ? "parece" : p < 0.3 ? "cerca" : p < 0.52 ? "sube" : p <= 0.72 ? "plana" : "lejos");

/** Hasta dónde llega ese tramo que engaña. */
export const ENGANA = (() => {
  let p: number = RECORRIDO[0];
  while (lectura(p) < LIMITE) p += 0.002;
  return p;
})();
