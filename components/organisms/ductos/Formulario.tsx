"use client";

import datos from "@/data/seguridad-de-ductos.json";
import ContactForm from "../ContactForm";
import comun from "./ductos.module.css";
import { nota, usePlan } from "./memoria";

const { cta } = datos;

/**
 * El formulario de siempre, con el plan que armó ya escrito. El plan se puede
 * seguir cambiando; en cuanto la persona escribe en el mensaje, el formulario
 * deja lo suyo y ya no se lo mueve.
 */
export default function Formulario() {
  const escrito = nota(usePlan());
  return (
    <div data-escrito={escrito ? "" : undefined} className={comun.formulario}>
      <ContactForm mensaje={escrito} cierre={{ titulo: escrito ? cta.tituloConNota : cta.titulo, texto: escrito ? cta.conNota : cta.texto, datos: cta.datos, whatsapp: escrito ? `Hola. ${escrito}` : cta.whatsapp }} />
    </div>
  );
}
