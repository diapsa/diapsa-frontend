"use client";

import { useRecuerdo } from "./memoria";

/** La respuesta de la hoja con el mes que se movió arriba. */
export default function Mes({ texto, meses }: { texto: string; meses: string[] }) {
  return texto.replace("{mes}", meses[useRecuerdo().mes - 1]);
}
