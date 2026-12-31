import type { Parte } from "../memoria";
import textos from "./textos.json";

export type Evento = "excava" | "entra" | "fuga" | "suelo";
export type Modo = "patrulla" | "vigilancia";
/** Cada evento es una parte del plan: `parte` es lo que agrega su botón. */
export type DatosEvento = Omit<(typeof textos)["eventos"][number], "id" | "parte"> & { id: Evento; parte: Parte };

export const TEXTOS = textos;
export const EVENTOS = textos.eventos as DatosEvento[];
