"use client";

import type { ServiceArcoElectrico, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useNota } from "./memoria";

/** El formulario de siempre, con el tablero que tocó ya escrito. */
export default function Formulario({ cta, formulario }: { cta: NonNullable<Servicio["cta"]>; formulario: ServiceArcoElectrico["formulario"] }) {
  const nota = useNota();
  return (
    <ContactForm
      mensaje={nota}
      cierre={{
        titulo: cta.title,
        texto: nota ? formulario.texto : cta.text,
        datos: cta.datos,
        whatsapp: nota ? `Hola. ${nota}` : cta.whatsappMessage,
      }}
    />
  );
}
