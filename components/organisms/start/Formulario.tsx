"use client";

import { useState, type SyntheticEvent } from "react";
import datos from "@/data/diapsa-start.json";
import ContactForm from "../ContactForm";
import { CASOS, type CasoId } from "./medidas";
import { useElegido } from "./memoria";

/**
 * El formulario de siempre, con el caso que tocó ya escrito. En cuanto toca
 * algo del formulario se queda como está: lo que elija después ya no le mueve
 * nada, solo cambia el WhatsApp.
 */
export default function Formulario() {
  const { cta } = datos;
  const elegido = useElegido();
  const [quieto, setQuieto] = useState<{ id?: CasoId }>();
  const deja = (e: SyntheticEvent) => {
    if (!quieto && (e.target as Element).closest("form")) setQuieto({ id: elegido });
  };
  const de = (id?: CasoId) => CASOS.find((c) => c.id === id);
  return (
    <div className="contents" onClick={deja} onInput={deja}>
      <ContactForm mensaje={de(quieto ? quieto.id : elegido)?.mensaje} cierre={{ titulo: cta.title, texto: cta.text, datos: cta.datos, whatsapp: de(elegido)?.whatsapp ?? cta.whatsappMessage }} />
    </div>
  );
}
