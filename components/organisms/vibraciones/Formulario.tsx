"use client";

import type { ServiceVibraciones, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useSospecha } from "./memoria";

/** El formulario de siempre, con la falla que tocó ya escrita. */
export default function Formulario({ cta, formulario }: { cta: NonNullable<Servicio["cta"]>; formulario: ServiceVibraciones["formulario"] }) {
  const sospecha = useSospecha();
  const nota = sospecha && formulario.nota.replace("{falla}", sospecha);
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
