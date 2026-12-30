"use client";

import type { Servicio, ServiceIntegral } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useNota } from "./memoria";

/** El formulario de siempre, con la máquina que eligió ya escrita. */
export default function Formulario({ cta, formulario }: { cta: NonNullable<Servicio["cta"]>; formulario: ServiceIntegral["formulario"] }) {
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
