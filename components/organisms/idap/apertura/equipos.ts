import type { Estado } from "../datos";
import textos from "./textos.json";

export const T = textos;

export type EquipoId = "bomba-b" | "bomba-a" | "tablero" | "ventilador" | "banda";
export type Equipo = Omit<(typeof textos.equipos)[number], "id" | "lecturas"> & { id: EquipoId; lecturas: [number, Estado][] };

export const EQUIPOS = textos.equipos as unknown as Equipo[];
export const CUENTA = textos.cuenta as [Estado, number][];
export const deHoy = (e: Equipo) => e.lecturas[e.lecturas.length - 1];

/** Ninguna letra suelta se separa de su bomba ni se queda sola al final del renglón. */
export const junta = (t: string) => t.replace(/ (A|B|y|a|2|4)(?=[ .,]|$)/g, "\u00a0$1");

/**
 * Dónde cae cada equipo en la foto, en porcentaje: primero la de computadora y
 * luego la de celular. "pin" es la punta de su letrero; "centro", hacia dónde se
 * acerca la cámara y qué tan cerca hay que tocar.
 */
type Punto = [number, number];
export const LUGAR: Record<EquipoId, { pin: Punto; pinChico: Punto; centro: Punto; centroChico: Punto }> = {
  "bomba-b": { pin: [28, 59.5], pinChico: [29.5, 60.5], centro: [36, 77], centroChico: [40, 77] },
  "bomba-a": { pin: [35.5, 48], pinChico: [61.5, 53], centro: [47, 61], centroChico: [55, 58] },
  tablero: { pin: [21, 21], pinChico: [16.5, 20], centro: [21, 35], centroChico: [16, 34] },
  ventilador: { pin: [44, 24], pinChico: [45, 20.5], centro: [55, 34], centroChico: [58, 27] },
  banda: { pin: [70.6, 29.5], pinChico: [77, 28.5], centro: [76, 40], centroChico: [86, 37] },
};
