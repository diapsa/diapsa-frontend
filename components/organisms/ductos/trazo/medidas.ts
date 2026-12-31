import { CARPETA } from "../medidas";
import type { Evento, Modo } from "./tipos";

export type Vista = `${Evento}-${Modo}`;
export const cartel = (v: Vista) => `${CARPETA}/ducto-${v}.webp`;

/**
 * Los letreros sobre el trazo, en por ciento de su caja de 8:5: el punto que
 * señalan y de qué lado quedan. Valen igual para la escena 3D y para sus
 * imágenes fijas. Si se mueve una vista en escena/escena-ducto.js, se vuelven a sacar.
 */
export type Lugar = { x: number; y: number; va: "encima" | "debajo" | "izquierda" | "derecha" };
export const LETREROS: Record<Vista, Lugar> = {
  "excava-patrulla": { x: 61, y: 81.6, va: "derecha" },
  "excava-vigilancia": { x: 78.6, y: 27.8, va: "izquierda" },
  "entra-patrulla": { x: 52, y: 41, va: "encima" },
  "entra-vigilancia": { x: 40, y: 65.7, va: "encima" },
  "fuga-patrulla": { x: 34.4, y: 52.5, va: "debajo" },
  "fuga-vigilancia": { x: 52.4, y: 20.4, va: "derecha" },
  "suelo-patrulla": { x: 43.9, y: 59.3, va: "debajo" },
  "suelo-vigilancia": { x: 44.3, y: 69.7, va: "encima" },
};
