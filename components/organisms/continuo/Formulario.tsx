"use client";

import { useState, type SyntheticEvent } from "react";
import type { EquipoContinuo, Servicio, ServiceContinuo } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useElegido } from "./memoria";

/**
 * El formulario de siempre, con el equipo que tocó ya escrito y sus servicios
 * ya marcados. En cuanto toca algo del formulario se queda como está: lo que
 * elija después en la planta ya no le mueve nada, solo cambia el WhatsApp.
 */
export default function Formulario({ cta, continuo }: { cta: NonNullable<Servicio["cta"]>; continuo: Pick<ServiceContinuo, "formulario" | "notas"> }) {
  const elegido = useElegido();
  const [quieto, setQuieto] = useState<{ id?: EquipoContinuo }>();
  const deja = (e: SyntheticEvent) => {
    if (!quieto && (e.target as Element).closest("form")) setQuieto({ id: elegido });
  };
  const va = elegido && continuo.notas[elegido];
  const enForma = quieto ? quieto.id : elegido;
  const escrito = enForma && continuo.notas[enForma];
  return (
    <div className="contents" onClick={deja} onInput={deja}>
      <ContactForm
        mensaje={escrito?.nota}
        interes={escrito?.interes}
        cierre={{
          titulo: cta.title,
          texto: escrito ? continuo.formulario.texto : cta.text,
          datos: cta.datos,
          whatsapp: va ? `Hola. ${va.nota}` : cta.whatsappMessage,
        }}
      />
    </div>
  );
}
