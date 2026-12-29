"use client";

import type { ServiceEnergia } from "@/types/servicio";
import { pideFactor, respuestas, type Estado } from "./calculos";
import { EligePlanta, Rango } from "./controles";
import Figura from "./figuras";
import { useRecibo } from "./memoria";
import Recibo from "./Recibo";

/**
 * Quien llega pone su factor de potencia y ve dos respuestas que no siempre van
 * juntas: la del recibo y la del Código de Red. Del Código nunca se dice que
 * cumple, porque con el promedio no se puede saber.
 */
export default function TuRecibo({ apertura, plantas }: { apertura: ServiceEnergia["apertura"]; plantas: ServiceEnergia["plantas"] }) {
  const { planta, factor, puesto, ponFactor } = useRecibo();
  const fp = factor / 100;
  const { recibo, codigo } = respuestas(planta, fp);
  const [dice, apoyo] = apertura.recibo[recibo.clave];
  const [responde, porque] = apertura.codigo[codigo.clave];
  /* a quien se guiaba por otro mínimo se le dice cuál es el suyo */
  const avisa = pideFactor(planta) && factor >= 90 && factor < 97;

  /* con lugar para el renglón más largo: al mover el control nada brinca */
  const respuesta = (nombre: string, estado: Estado, fuerte: string, texto: string, otro?: string) => (
    <div className="flex min-h-[9.5rem] max-[379px]:min-h-[10rem] flex-col gap-1.5 bg-white px-3 py-3 text-primary sm:min-h-[8rem] sm:flex-row sm:items-center sm:gap-3.5 sm:px-4 sm:py-2">
      <p className="flex items-center gap-2 text-base font-semibold leading-tight sm:hidden">
        <Figura estado={estado} className="h-7 w-7" />
        {nombre}
      </p>
      <Figura estado={estado} className="hidden h-12 w-12 sm:block" />
      <p className="leading-tight">
        <span className="block font-semibold leading-tight max-sm:hidden">{nombre}</span>
        <strong className="block text-[1.25rem] font-extrabold leading-[1.1] tracking-tight lg:text-[1.375rem]">{fuerte}</strong>
        <span className="mt-1 block text-base leading-tight">{texto}</span>
        {otro && <span className="block text-base leading-tight max-xl:hidden">{otro}</span>}
      </p>
    </div>
  );
  const ejemplo = (donde: string) => <p className={`bg-secondary px-2 text-[.9375rem] font-bold leading-6 text-primary ${puesto ? "invisible" : ""} ${donde}`}>{apertura.ejemplo}</p>;

  return (
    <div data-despeja className="mt-8 lg:mt-0">
      <div className="flex items-center justify-between gap-x-4">
        <h2 className="en-js text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[1.75rem]">{apertura.herramienta}</h2>
        {ejemplo("max-lg:hidden")}
      </div>
      <p className="en-js mb-1.5 mt-2 text-base font-semibold leading-tight">{apertura.conexion}</p>
      <EligePlanta plantas={plantas} etiqueta={apertura.conexion} />

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)] lg:items-center lg:gap-6">
        <div className="relative mx-auto max-w-[26rem] lg:hidden">
          {ejemplo("absolute right-1 top-0")}
          <Recibo fp={fp} forma="tira" />
        </div>
        <div className="max-lg:hidden">
          <Recibo fp={fp} forma="alta" />
        </div>
        <div className="max-lg:mt-1">
          <label htmlFor="en-factor" className="en-js block text-base font-semibold leading-tight max-lg:sr-only">
            {apertura.factor}
          </label>
          <Rango id="en-factor" valor={factor} min={80} max={100} lee={`${fp.toFixed(2)}. ${apertura.recibo.nombre}: ${dice}. ${apertura.codigo.nombre}: ${responde}`} menos="Bajar el factor de potencia" mas="Subir el factor de potencia" mueve={ponFactor} />
          <div aria-live="polite" className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {respuesta(apertura.recibo.nombre, recibo.estado, dice, apoyo.replace("{p}", recibo.porciento.toFixed(1)), avisa ? apertura.minimo : undefined)}
            {respuesta(apertura.codigo.nombre, codigo.estado, responde, porque)}
            {/* si no caben juntos, el aviso va abajo de las dos, con su renglón apartado */}
            <p className="col-span-full min-h-5 text-base lg:min-h-10 font-semibold leading-tight max-[379px]:text-[.9375rem] xl:hidden">{avisa && apertura.minimo}</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-snug text-white/80">{apertura.rotulo}</p>
      <details className="mt-1">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-white [&::-webkit-details-marker]:hidden">{apertura.ayuda.pregunta}</summary>
        <div className="space-y-2 pb-2 text-base leading-snug">
          {apertura.ayuda.textos.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </details>
    </div>
  );
}
