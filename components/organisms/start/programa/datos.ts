import textos from "./textos.json";

export type Quien = "diapsa" | "juntos" | "gente";
export type Tramo = { quien: Quien; de: number; a: number; texto: string };
export type Tarea = { id: string; nombre: string; grande: string; tramos: Tramo[]; pones: string };

/** Lo que se toca dentro de una hoja: cada cosa trae lo que contesta la nota. */
type Contesta = { nota: string; texto: string };
export type Nivel = "1" | "2" | "3";
export type Estado = "Bien" | "Precaución" | "Pendiente";
type Base = { etapa: string; titulo: string; detalle: string };
export type HojaPractica = Base & { id: "practica"; niveles: Record<Nivel, string>; columna: string; persona: string; tecnicas: (Contesta & { id: string; nombre: string })[]; filas: number[][] };
export type HojaLista = Base & { id: "lista"; columnas: string[]; filas: (Contesta & { letra: string; equipo: string; mide: string; cada: string })[]; pie: string[]; cuentas: [string, number][][]; junto: string };
export type Parada = Contesta & { equipo: string; punto: string; tecnica: string; grafica: string; unidad: string; lecturas: [number, number | null][]; limite?: number; limiteTexto?: string; estado: Estado };
export type HojaRuta = Base & { id: "ruta"; miden: string; mes: string; paradas: Parada[] };
export type Indicador = Contesta & { nombre: string; valor: number; meta: number; estado: string; total: number; hechos: number; cuenta: string };
export type HojaTablero = Base & { id: "tablero"; meta: string; abre: number; indicadores: Indicador[]; pie: string };
export type Hoja = HojaPractica | HojaLista | HojaRuta | HojaTablero;
/** Lo que recibe cada hoja: qué está tocado y a quién avisar. */
export type Tocable<H> = { hoja: H; tocado: number; alTocar: (i: number) => void };

export const R = textos.relevo;
export const TAREAS = R.tareas as Tarea[];
export const M = textos.mesa;
export const HOJAS = M.hojas as unknown as Hoja[];

/** Lo que contesta la nota, en el orden en que se toca cada hoja. */
export const respuestas = (h: Hoja): Contesta[] => (h.id === "practica" ? h.tecnicas : h.id === "lista" ? h.filas : h.id === "ruta" ? h.paradas : h.indicadores);
/** "Meses 3 a 5"; si son dos seguidos, "Meses 1 y 2". */
export const tramo = (t: Tramo) => (t.a - t.de === 1 ? R.par : R.tramo).replace("{a}", String(t.de)).replace("{b}", String(t.a));
export const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";
