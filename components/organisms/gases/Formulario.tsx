"use client";

import type { Servicio, ServiceGases } from "@/types/servicio";
import Precaucion from "../acusticos/Precaucion";
import ContactForm from "../ContactForm";
import { useRecuerdo } from "./memoria";

/** El formulario de siempre, con lo que tocó de su transformador ya escrito. Si ya mostró gases, lo urgente va antes que la cotización. */
export default function Formulario({ cta, gases }: { cta: NonNullable<Servicio["cta"]>; gases: { formulario: ServiceGases["formulario"]; urge: string } }) {
  const { nota, tocadas } = useRecuerdo();
  return (
    <>
      {tocadas.includes("gases") && (
        <div data-despeja className="relative z-[1] -mb-6 bg-black pt-7 text-white lg:-mb-9 lg:pt-9">
          {/* al bajar a cotizar, la cabecera fija no tapa lo urgente; solo en esta página */}
          <style>{"#contacto{scroll-margin-top:3.5rem}@media(min-width:64rem){#contacto{scroll-margin-top:4.5rem}}"}</style>
          <p className="mx-auto flex max-w-7xl items-center gap-4 px-6 text-pretty text-lg font-bold leading-snug">
            <span className="flex items-center gap-4 border-y-2 border-secondary py-3">
              <Precaucion className="h-10 w-10 max-lg:self-start" />
              <span>{gases.urge}</span>
            </span>
          </p>
        </div>
      )}
      <ContactForm
        mensaje={nota}
        cierre={{
          titulo: cta.title,
          texto: nota ? gases.formulario.texto : cta.text,
          datos: cta.datos,
          whatsapp: nota ? `Hola. ${nota}` : cta.whatsappMessage,
        }}
      />
    </>
  );
}
