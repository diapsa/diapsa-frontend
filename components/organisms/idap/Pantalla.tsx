import Image from "next/image";
import { TEXTOS, type Pregunta } from "./datos";
import Lista from "./Lista";
import PorEstado from "./PorEstado";
import Reparacion from "./Reparacion";
import Tendencia from "./Tendencia";
import css from "./idap.module.css";

/** La pantalla de IDAP recreada: la misma ventana, con lo que contesta cada pregunta. */
export default function Pantalla({ pregunta: q }: { pregunta: Pregunta }) {
  return (
    <div role="group" aria-label={TEXTOS.preguntas.aria_pantalla} className={`${css.ventana} flex flex-col bg-white text-primary`}>
      <div className="flex items-center justify-between gap-4 bg-[#0d1a38] px-3 py-2 text-white sm:px-4 sm:py-2.5">
        <Image src="/images/idap/idap-bco.png" alt="IDAP" width={84} height={25} className="h-5.5 w-auto sm:h-6" />
        <p className="text-base font-semibold leading-none">{q.fecha}</p>
      </div>
      <div key={q.id} className={`${css.cuerpo} flex flex-1 flex-col pb-3 pt-2.5 sm:pb-4 sm:pt-4`}>
        <p className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 px-3 text-lg font-extrabold leading-tight tracking-tight sm:mb-3 sm:px-4 sm:text-2xl sm:leading-tight">
          {q.pantalla.titulo}
          {q.id === "desde" && <span className="text-base font-semibold tracking-normal">{q.pantalla.subtitulo}</span>}
        </p>
        {q.id === "primero" && <Lista pantalla={q.pantalla} />}
        {q.id === "desde" && (
          <>
            <Tendencia forma="ancha" pantalla={q.pantalla} className="max-md:hidden lg:max-[68.75rem]:hidden" />
            <Tendencia forma="media" pantalla={q.pantalla} className="max-sm:hidden md:max-lg:hidden min-[68.75rem]:hidden" />
            <Tendencia forma="alta" pantalla={q.pantalla} className="sm:hidden" />
            <p className="px-3 pt-1 text-right text-sm leading-none text-primary/85 sm:px-4">{q.pantalla.nota_limites}</p>
          </>
        )}
        {q.id === "quedo" && <Reparacion pantalla={q.pantalla} />}
        {q.id === "gerencia" && <PorEstado pantalla={q.pantalla} />}
      </div>
    </div>
  );
}
