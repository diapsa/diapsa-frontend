"use client";

import type { ServiceAcusticos, Servicio } from "@/types/servicio";
import ContactForm from "../ContactForm";
import { recuerda, useMensaje, useRecuerdo } from "./memoria";

/** El formulario de siempre, con lo que trajo a cada quien ya escrito. */
export default function Formulario({ cta, formulario }: { cta: NonNullable<Servicio["cta"]>; formulario: ServiceAcusticos["formulario"] }) {
  const { motivo } = useRecuerdo();
  const mensaje = useMensaje(formulario);
  const llegada = "#contacto{scroll-margin-top:5.5rem}@media(min-width:64rem){#contacto{scroll-margin-top:6.25rem}}";
  return (
    <div data-despeja>
      {/* al llegar por un botón, la cabecera fija no tapa la pregunta; solo en esta página */}
      <style>{llegada}</style>
      <div className="au-js relative z-[1] bg-black -mb-9 pt-7 text-white lg:-mb-12 lg:pt-9">
        <div className="mx-auto max-w-7xl px-6">
          <p id="au-motivo" className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{formulario.pregunta}</p>
          <div role="group" aria-labelledby="au-motivo" className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {formulario.motivos.map((m, i) => (
              <button
                key={m.boton}
                type="button"
                aria-pressed={motivo === i}
                onClick={() => recuerda({ motivo: motivo === i ? undefined : i })}
                className={`min-h-14 cursor-pointer rounded-xs border-2 px-3 py-2 text-left text-base font-bold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-4 ${motivo === i ? "border-white bg-white text-primary" : "border-white/50 hover:border-white hover:bg-white/10"}`}
              >
                {m.boton}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="text-base leading-snug text-white/90 [&:not(:empty)]:mt-3 lg:min-h-9 lg:pt-3 lg:[&:not(:empty)]:mt-0">
            {mensaje && (
              <>
                <strong className="font-extrabold text-secondary">{formulario.anotado}</strong> {mensaje}
              </>
            )}
            {/* un crujido desde dentro no espera a que contestemos */}
            {motivo === 0 && <span className="mt-2 block border-l-4 border-secondary pl-3 font-bold text-white">{formulario.urgente}</span>}
          </p>
        </div>
      </div>
      <ContactForm
        mensaje={mensaje}
        cierre={{ titulo: cta.title, texto: cta.text, datos: cta.datos, whatsapp: mensaje ? `${cta.whatsappMessage}. ${mensaje}` : cta.whatsappMessage }}
      />
    </div>
  );
}
