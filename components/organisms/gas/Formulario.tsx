"use client";

import datos from "@/data/deteccion-gas.json";
import ContactForm from "../ContactForm";
import { decide } from "./decide";
import { useEleccion } from "./memoria";

/** El formulario de gas de siempre, con lo que eligió arriba ya escrito y su PPCIEM ya puesto; las dos cosas se pueden cambiar. Mientras no diga qué instalación es, se le pregunta también qué gas usa. */
export default function Formulario() {
  const e = useEleccion();
  const { nota, whatsapp, ppciem } = decide(e);
  const { titulo, texto, conNota } = datos.cta;
  return <ContactForm gas ppciem={ppciem} mensaje={nota} cierre={{ titulo, texto: e.base ? conNota : texto, whatsapp }} />;
}
