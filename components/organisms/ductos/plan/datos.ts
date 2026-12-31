import { pon } from "../../ultrasonido/textos";
import type { Parte, Plan } from "../memoria";
import T from "./textos.json";

/** Las partes, en el orden en que salen en el dibujo. */
export const PARTES = T.partes.map((p) => ({ ...p, id: p.id as Parte, etapa: p.etapa as "hoy" | "prueba" }));
export const laParte = (id: Parte) => PARTES.find((p) => p.id === id)!;

/** Con qué se empieza en cada parte. Las válvulas y la estación cambian con lo que lleva el ducto. */
export const receta = (id: Parte, { fluido, equipo }: Pick<Plan, "fluido" | "equipo"> = {}) => {
  const { grande, texto } = laParte(id);
  if (id === "valvulas" && fluido) return { grande: T.valvulas[fluido][0], texto: T.valvulas[fluido][1] };
  if (id === "estacion") return { grande, texto: [texto, fluido === "liquido" && T.bombeo, equipo && pon(T.preocupa, "equipo", T.equipos[equipo])].filter(Boolean).join(" ") };
  return { grande, texto };
};
