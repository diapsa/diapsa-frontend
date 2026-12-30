"use client";

import type { Servicio, ServiceUltrasonido } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useNota } from "./memoria";

/** El formulario de siempre, con lo que le preocupa ya escrito. */
export default function Formulario({ cta, formulario }: { cta: NonNullable<Servicio["cta"]>; formulario: ServiceUltrasonido["formulario"] }) {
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
