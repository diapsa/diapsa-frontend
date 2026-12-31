import Image from "next/image";
import Aviso from "./Aviso";
import { TEXTOS, type Pregunta } from "./datos";
import Lista from "./Lista";
import PorEstado from "./PorEstado";
import Reparacion from "./Reparacion";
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
        <p className="mb-2 px-3 text-lg font-extrabold leading-tight tracking-tight sm:mb-3 sm:px-4 sm:text-2xl sm:leading-tight">
          {q.pantalla.titulo}
        </p>
        {q.id === "primero" && <Lista pantalla={q.pantalla} />}
        {q.id === "desde" && <Aviso pantalla={q.pantalla} />}
        {q.id === "quedo" && <Reparacion pantalla={q.pantalla} />}
        {q.id === "gerencia" && <PorEstado pantalla={q.pantalla} />}
      </div>
    </div>
  );
}
