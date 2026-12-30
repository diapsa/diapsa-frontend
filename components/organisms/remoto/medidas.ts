import type { AlarmaRemoto } from "@/types/servicio";

/** Qué enseña el dibujo: la planta entera o la máquina de una alarma. */
export type VistaGuardia = AlarmaRemoto | "planta";

/**
 * Lugares sobre el dibujo, en por ciento de su caja de 8:5. Valen igual para la
 * escena 3D y para sus imágenes fijas. Si se mueve una vista en
 * lib/escena-guardia.js, se vuelven a sacar.
 *
 * `luz` es donde se enciende el aviso, `hora` el centro de su letrero y `caja`
 * dónde se toca la máquina: orilla izquierda, arriba, ancho y alto.
 */
export const LUGARES: Record<AlarmaRemoto, { luz: [number, number]; hora: [number, number]; caja: [number, number, number, number] }> = {
  despegado: { luz: [44.8, 39.5], hora: [45, 30.5], caja: [39, 34, 27, 12] },
  par: { luz: [25.2, 51], hora: [29, 40.5], caja: [25.5, 40, 16.5, 23] },
  arranque: { luz: [55.3, 49.5], hora: [57.5, 41], caja: [45, 46, 18, 17] },
  tablero: { luz: [15.1, 62], hora: [11.5, 46.5], caja: [0, 51, 25.5, 32] },
  ventilador: { luz: [70.7, 55.5], hora: [72.5, 47], caja: [60, 53, 40, 30] },
};

/** Dónde se escribe la temperatura de cada fase: la caliente arriba de su ventana y las otras dos abajo. */
export const FASES: [number, number][] = [[45.2, 66.5], [50.2, 41.5], [55.2, 66.5]];

export const cartel = (v: VistaGuardia) => `/images/servicios/diagnostico-remoto/guardia-${v}.webp`;
