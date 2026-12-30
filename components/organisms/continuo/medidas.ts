import type { EquipoContinuo } from "@/types/servicio";

/** Qué enseña el dibujo: la planta entera o uno de sus equipos. */
export type VistaPlanta = EquipoContinuo | "vacio";

/**
 * Lugares sobre el dibujo, en por ciento de su caja de 8:5. Valen igual para la
 * planta 3D y para sus imágenes fijas. Si se mueve
 * una vista en lib/escena-planta.js, se vuelven a sacar.
 */
/** Dónde se toca cada equipo en la vista general: orilla izquierda, arriba, ancho y alto. Los de adelante van al final. */
export const ZONAS: { id: EquipoContinuo; caja: [number, number, number, number]; signo: [number, number] }[] = [
  { id: "banda", caja: [29.9, 12.6, 50.8, 30.7], signo: [58.7, 31.8] },
  { id: "tengo", caja: [12.7, 18.4, 17.2, 25.9], signo: [25.1, 28] },
  { id: "tablero", caja: [34.7, 34.7, 14.4, 22], signo: [40, 39] },
  { id: "bomba", caja: [12.7, 43.3, 22, 20.1], signo: [17.5, 44.7] },
  { id: "transformador", caja: [47.2, 42.3, 18.2, 28.8], signo: [52.9, 46.2] },
  { id: "respaldo", caja: [65.4, 42.3, 25.9, 43.1], signo: [70.2, 47.6] },
];

/** Un letrero: el punto que señala, si queda encima o debajo de él, y qué parte de su ancho va a la izquierda del pico. */
export type Letrero = { x: number; y: number; va: "encima" | "debajo"; corre: number };
/** Las lecturas de cada acercamiento, en el orden del JSON. */
export const LETREROS: Partial<Record<VistaPlanta, Letrero[]>> = {
  bomba: [{ x: 41, y: 33.5, va: "encima", corre: 50 }],
  tablero: [{ x: 37.1, y: 35.5, va: "encima", corre: 50 }],
  transformador: [
    { x: 38.9, y: 55, va: "encima", corre: 66 },
    { x: 62.4, y: 73, va: "debajo", corre: 42 },
  ],
  banda: [{ x: 64.6, y: 54, va: "debajo", corre: 50 }],
  respaldo: [{ x: 48, y: 72, va: "debajo", corre: 34 }],
  tengo: [{ x: 55.3, y: 38, va: "encima", corre: 50 }],
};
/** El letrero de la bomba que descansa. */
export const ESPERA: Letrero = { x: 53.5, y: 30, va: "encima", corre: 9 };

export const cartel = (v: VistaPlanta) => `/images/servicios/monitoreo-continuo/vista-${v}.webp`;
