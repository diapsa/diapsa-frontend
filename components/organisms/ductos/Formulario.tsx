"use client";

import { useState, type SyntheticEvent } from "react";
import datos from "@/data/seguridad-de-ductos.json";
import ContactForm from "../ContactForm";
import { nota, usePlan, type Plan } from "./memoria";

const { cta } = datos;

/**
 * El formulario de siempre, con el plan que armó ya escrito. En cuanto toca
 * algo del formulario se queda como está: lo que agregue después ya no le
 * mueve nada, solo cambia el WhatsApp.
 */
export default function Formulario() {
  const plan = usePlan();
  const [quieto, setQuieto] = useState<Plan>();
  const deja = (e: SyntheticEvent) => {
    if (!quieto && (e.target as Element).closest("form")) setQuieto(plan);
  };
  const escrito = nota(quieto ?? plan);
  const ahora = nota(plan);
  return (
    <div className="contents" onClick={deja} onInput={deja}>
      <ContactForm mensaje={escrito} cierre={{ titulo: cta.titulo, texto: escrito ? cta.conNota : cta.texto, datos: cta.datos, whatsapp: ahora ? `Hola. ${ahora}` : cta.whatsapp }} />
    </div>
  );
}
