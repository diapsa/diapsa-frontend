"use client";

import type { ServiceEnergia, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useConRecibo } from "./memoria";

/** El formulario de siempre, pero sin volver a preguntar lo que ya se puso arriba. */
export default function Formulario({ energia, cta }: { energia: Pick<ServiceEnergia, "formulario" | "mensaje" | "plantas">; cta: NonNullable<Servicio["cta"]> }) {
  const conRecibo = useConRecibo(energia.plantas);
  const mensaje = conRecibo(energia.formulario.mensaje);
  return (
    <ContactForm
      mensaje={mensaje && mensaje.charAt(0).toUpperCase() + mensaje.slice(1)}
      cierre={{
        titulo: cta.title,
        texto: mensaje ? energia.formulario.texto : cta.text,
        datos: cta.datos,
        whatsapp: conRecibo(energia.mensaje) ?? cta.whatsappMessage,
      }}
    />
  );
}
