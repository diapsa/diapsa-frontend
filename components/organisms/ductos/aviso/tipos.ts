import type { Parte } from "../memoria";
import textos from "./textos.json";

export type Dueno = keyof (typeof textos)["duenos"];
export type Dia = {
  id: string;
  nombre: string;
  detalle: string;
  etapa: "hoy" | "prueba";
  parte: Parte;
  hora: string;
  que: string;
  donde: string;
  noSabe: string;
  pregunta: string;
  opciones: { dice: string; grande: string; texto: string }[];
  pasos: { de: Dueno; dice: string }[];
  foto: { src: string; lugar: string; alt: string; pie: string; sello?: string; lupa?: { src: string; alt: string } };
  enlace?: { texto: string; href: string };
};

export const TEXTOS = textos;
export const DIAS = textos.dias as Dia[];
/** En los tres días, el segundo paso es el que depende de lo que se decida. */
export const DECIDE = 1;
