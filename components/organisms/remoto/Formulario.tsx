"use client";

import { useState, type SyntheticEvent } from "react";
import type { OpcionTiene, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { useElegido } from "./memoria";

/**
 * El formulario de siempre, con lo que dijo que ya tiene instalado. En cuanto
 * toca algo del formulario se queda como está: lo que elija después ya no le
 * mueve nada, solo cambia el WhatsApp.
 */
export default function Formulario({ cta, opciones }: { cta: NonNullable<Servicio["cta"]>; opciones: OpcionTiene[] }) {
  const elegido = useElegido();
  const [quieto, setQuieto] = useState<{ id?: OpcionTiene["id"] }>();
  const deja = (e: SyntheticEvent) => {
    if (!quieto && (e.target as Element).closest("form")) setQuieto({ id: elegido });
  };
  const de = (id?: OpcionTiene["id"]) => opciones.find((o) => o.id === id);
  return (
    <div className="contents" onClick={deja} onInput={deja}>
      <ContactForm mensaje={de(quieto ? quieto.id : elegido)?.mensaje} cierre={{ titulo: cta.title, texto: cta.text, datos: cta.datos, whatsapp: de(elegido)?.whatsapp ?? cta.whatsappMessage }} />
    </div>
  );
}
