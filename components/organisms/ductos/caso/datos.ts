import type { Estado } from "../../idap/datos";
import T from "./textos.json";

export type Visita = "primera" | "segunda";
export type Grupo = "bien" | "nueva" | "baja" | "sigue" | "alarma";

export const VISITAS = T.visitas as { id: Visita; boton: string; cuenta: number[]; grande: string; texto: string }[];
export const GRUPOS = T.grupos as { id: Grupo; n: number; dice: string; grande: string; texto: string }[];
/** En el orden de T.estados. */
export const ESTADOS: Estado[] = ["bueno", "precaucion", "alarma"];

/** Cómo estaba y cómo quedó cada grupo. */
export const PASO: Record<Grupo, [antes: Estado, despues: Estado]> = {
  bien: ["bueno", "bueno"],
  nueva: ["bueno", "precaucion"],
  baja: ["precaucion", "bueno"],
  sigue: ["precaucion", "precaucion"],
  alarma: ["precaucion", "alarma"],
};

/** Un lugar por equipo, el mismo en las dos visitas. `turno`: cuándo le toca voltearse, solo a los que cambiaron. */
let turno = 0;
export const EQUIPOS = (Object.keys(PASO) as Grupo[]).flatMap((grupo) =>
  Array.from({ length: GRUPOS.find((g) => g.id === grupo)!.n }, () => ({ grupo, turno: PASO[grupo][0] === PASO[grupo][1] ? undefined : turno++ })),
);
