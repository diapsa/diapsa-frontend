"use client";

import type { ServiceEnergia, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useNota } from "./memoria";

/** El formulario de siempre, pero sin volver a preguntar lo que ya se puso arriba. */
export default function Formulario({ energia, cta }: { energia: Pick<ServiceEnergia, "formulario" | "mensaje" | "plantas">; cta: NonNullable<Servicio["cta"]> }) {
  const nota = useNota(energia);
  return (
    <ContactForm
      mensaje={nota || undefined}
      cierre={{
        titulo: cta.title,
        texto: nota ? energia.formulario.texto : cta.text,
        datos: cta.datos,
        whatsapp: nota ? `${energia.mensaje} ${nota}` : cta.whatsappMessage,
      }}
    />
  );
}
