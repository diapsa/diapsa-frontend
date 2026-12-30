import type { ClaveIntegral } from "@/types/servicio";

/** Encuadre de cada máquina: el mismo alto y ancho que el recorte de la foto del motor. */
export const CUADRO: Record<ClaveIntegral, string> = { bomba: "8 112 580 310.3", reductor: "-18 90 640 342.4", motor: "340 150 800 428" };
export const ID_CUERPO: Record<Exclude<ClaveIntegral, "motor">, string> = { bomba: "in-bomba", reductor: "in-reductor" };
