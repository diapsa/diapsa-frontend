import textos from "./textos.json";

export type Estado = "alarma" | "precaucion" | "observacion" | "bueno";
export type PreguntaId = "primero" | "desde" | "quedo" | "gerencia";

type Base = { id: PreguntaId; pregunta: string; fecha: string; grande: string; texto: string; lector: string; mensaje: string; whatsapp: string };
export type ListaPorAtender = { titulo: string; columnas: string[]; filas: [string, Estado, string][]; resto: string };
type Momento = [string, number, Estado];
export type Recomendacion = { titulo: string; unidad: string; aviso: Momento; recomendacion_rotulo: string; recomendacion: string; dias: number; hoy: Momento; hallazgo_rotulo: string; hallazgo: string };
export type Reinspeccion = { titulo: string; antes: [string, number, Estado]; despues: [string, number, Estado]; unidad: string; hallazgo_rotulo: string; hallazgo: string };
export type PlantaPorEstado = { titulo: string; columnas: string[]; filas: [Estado, number, number][] };

export type Pregunta = Base &
  ({ id: "primero"; pantalla: ListaPorAtender } | { id: "desde"; pantalla: Recomendacion } | { id: "quedo"; pantalla: Reinspeccion } | { id: "gerencia"; pantalla: PlantaPorEstado });

/** Todo el texto de la página vive en textos.json; aquí solo se le ponen tipos. */
export const TEXTOS = textos;
export const PREGUNTAS = textos.preguntas.opciones as unknown as Pregunta[];
export const ESTADOS = textos.preguntas.estados as Record<Estado, string>;
