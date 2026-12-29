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
  /** Si movió el factor. Sin eso, el del ejemplo no se anota como suyo. */
  conFactor: boolean;
  /** Lo que le está pasando, como se anota. */
  problema?: string;
}

/**
 * Lo que la página recuerda: cómo está conectada la planta, qué trae su recibo y
 * qué le pasa. Vive fuera de los componentes porque el formulario del cierre, que
 * está fuera de este cuerpo, también lo usa. En el servidor nunca cambia.
 */
const EJEMPLO: Recuerdo = { planta: "media1mw", factor: 97, puesto: false, conFactor: false };
let recuerdo = EJEMPLO;
const oyentes = new Set<() => void>();
const pon = (cambio: Partial<Recuerdo>) => {
  recuerdo = { ...recuerdo, ...cambio };
  oyentes.forEach((avisa) => avisa());
};
const oye = (avisa: () => void) => {
  oyentes.add(avisa);
  return () => void oyentes.delete(avisa);
};
const ponPlanta = (planta: Planta) => pon({ planta, puesto: true });
const ponFactor = (factor: number) => pon({ factor, puesto: true, conFactor: true });
export const ponProblema = (problema: string) => pon({ problema });

export const useRecibo = () => ({ ...useSyncExternalStore(oye, () => recuerdo, () => EJEMPLO), ponPlanta, ponFactor });

/** Las partes que puso, ya escritas; si no ha tocado nada, no hay nota. */
export function useNota({ plantas, formulario: { notas } }: Pick<ServiceEnergia, "plantas" | "formulario">) {
  const { planta, factor, puesto, conFactor, problema } = useRecibo();
  const suya = plantas.find((p) => p.id === planta)?.mensaje ?? "";
  return [
    puesto && notas.planta.replace("{planta}", suya),
    conFactor && notas.factor.replace("{factor}", (factor / 100).toFixed(2)),
    problema && notas.problema.replace("{problema}", problema),
  ].filter(Boolean).join(" ");
}
