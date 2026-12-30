"use client";

import { useState, type SyntheticEvent } from "react";
import ContactForm from "../ContactForm";
import { PREGUNTAS, TEXTOS, type PreguntaId } from "./datos";
import { useElegida } from "./memoria";

const T = TEXTOS.formulario;

/**
 * El formulario de siempre, con la pregunta que tocó. En cuanto toca algo del
 * formulario se queda como está: lo que elija después ya no le mueve nada, solo
 * cambia el WhatsApp.
 */
export default function Formulario() {
  const elegida = useElegida();
  const [quieto, setQuieto] = useState<{ id?: PreguntaId }>();
  const deja = (e: SyntheticEvent) => {
    if (!quieto && (e.target as Element).closest("form")) setQuieto({ id: elegida });
  };
  const de = (id?: PreguntaId) => PREGUNTAS.find((q) => q.id === id);
  const anotada = de(quieto ? quieto.id : elegida);
  return (
    <div className="contents" onClick={deja} onInput={deja}>
      <ContactForm mensaje={anotada?.mensaje} cierre={{ titulo: T.titulo, texto: anotada ? T.texto_con_pregunta : T.texto, datos: T.datos, whatsapp: de(elegida)?.whatsapp ?? T.whatsapp_generico }} />
    </div>
  );
}
