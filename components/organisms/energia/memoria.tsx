"use client";

import { useSyncExternalStore } from "react";
import type { ServiceEnergia } from "@/types/servicio";
import type { Planta } from "./calculos";

interface Recuerdo {
  planta: Planta;
  /** Factor de potencia del recibo, en centésimas. */
  factor: number;
  /** Si ya puso los suyos: antes, son un ejemplo. */
  puesto: boolean;
}

/**
 * Lo que la página recuerda: cómo está conectada la planta y qué trae su recibo.
 * Vive fuera de los componentes porque el formulario del cierre, que está fuera
 * de este cuerpo, también lo usa. En el servidor nunca cambia.
 */
const EJEMPLO: Recuerdo = { planta: "media1mw", factor: 97, puesto: false };
let recuerdo = EJEMPLO;
const oyentes = new Set<() => void>();
const pon = (cambio: Partial<Recuerdo>) => {
  recuerdo = { ...recuerdo, ...cambio, puesto: true };
  oyentes.forEach((avisa) => avisa());
};
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};
const ponPlanta = (planta: Planta) => pon({ planta });
const ponFactor = (factor: number) => pon({ factor });

export const useRecibo = () => ({ ...useSyncExternalStore(oye, () => recuerdo, () => EJEMPLO), ponPlanta, ponFactor });

/** Cambia {planta} y {factor} por lo que puso; si no ha puesto nada, no hay texto. */
export function useConRecibo(plantas: ServiceEnergia["plantas"]) {
  const { planta, factor, puesto } = useRecibo();
  const suya = plantas.find((p) => p.id === planta)?.mensaje ?? "";
  return (plantilla: string) => (puesto ? plantilla.replace("{planta}", suya).replace("{factor}", (factor / 100).toFixed(2)) : undefined);
}
