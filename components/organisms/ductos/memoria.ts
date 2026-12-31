"use client";

import { useSyncExternalStore } from "react";

export type Parte = "estacion" | "valvulas" | "cruce" | "via" | "largo";
export type Fluido = "natural" | "otro" | "liquido";
export type Equipo = "ventilador" | "aceite" | "aire" | "tablero";
/** Solo lo que la persona agregó con un botón. Lo que la página enseña de entrada, o lo que solo se mira, no cuenta. */
export type Plan = { fluido?: Fluido; partes: Parte[]; primera?: Parte; equipo?: Equipo };

/** Las palabras del mensaje. El CMS rechaza más de 255 letras y el plan completo ya ocupa 193: no alargarlas. */
export const PARTES: Record<Parte, string> = {
  estacion: "estación",
  valvulas: "válvulas",
  cruce: "cruce con camino u obra",
  via: "entrada de vehículos",
  largo: "tramo largo",
};
const FLUIDOS: Record<Fluido, string> = { natural: "gas natural", otro: "otro gas", liquido: "líquido" };
const EQUIPOS: Record<Equipo, string> = { ventilador: "el ventilador del enfriador", aceite: "la bomba de lubricación", aire: "el compresor de aire", tablero: "el tablero eléctrico" };
const ORDEN = Object.keys(PARTES) as Parte[];

const VACIO: Plan = { partes: [] };
let plan = VACIO;
const oyentes = new Set<() => void>();
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};
const cambia = (nuevo: Plan) => {
  plan = nuevo;
  oyentes.forEach((f) => f());
};

export const usePlan = () =>
  useSyncExternalStore(
    oye,
    () => plan,
    () => VACIO,
  );

/** Pone una parte sin repetirla. El equipo solo cuenta con la estación, y el último que se toca es el que queda. */
export const agrega = (parte: Parte, equipo?: Equipo) =>
  cambia({ ...plan, partes: plan.partes.includes(parte) ? plan.partes : [...plan.partes, parte], equipo: (parte === "estacion" && equipo) || plan.equipo });

/** Pone o quita. Al quitar se va también lo que dependía de esa parte. */
export const alterna = (parte: Parte) => {
  if (!plan.partes.includes(parte)) return agrega(parte);
  cambia({
    ...plan,
    partes: plan.partes.filter((p) => p !== parte),
    primera: plan.primera === parte ? undefined : plan.primera,
    equipo: parte === "estacion" ? undefined : plan.equipo,
  });
};

export const pon = (algo: Pick<Plan, "fluido" | "primera">) => cambia({ ...plan, ...algo });

/** Por cuál se empieza: la que la persona puso primero y luego siempre el mismo orden. */
export const ordena = ({ partes, primera }: Plan): Parte[] => {
  const van = ORDEN.filter((p) => partes.includes(p));
  return primera && van.includes(primera) ? [primera, ...van.filter((p) => p !== primera)] : van;
};

const lista = (t: string[]) => (t.length > 1 ? `${t.slice(0, -1).join(", ")} y ${t.at(-1)}` : t[0]);

/** El plan dicho en primera persona, para el formulario y WhatsApp. */
export const nota = (p: Plan): string | undefined => {
  const [primera, ...otras] = ordena(p).map((id) => PARTES[id]);
  return (
    [
      p.fluido && `Mi ducto lleva ${FLUIDOS[p.fluido]}.`,
      primera && `Quiero empezar por: ${primera}.`,
      otras.length > 0 && `Después: ${lista(otras)}.`,
      p.equipo && p.partes.includes("estacion") && `En la estación me preocupa ${EQUIPOS[p.equipo]}.`,
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
};
