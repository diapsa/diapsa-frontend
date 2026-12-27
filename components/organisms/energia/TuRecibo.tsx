"use client";

import type { ServiceEnergia } from "@/types/servicio";
import { pideFactor, respuestas, type Estado } from "./calculos";
import { EligePlanta, Rango } from "./controles";
import Figura from "./figuras";
import { useRecibo } from "./memoria";
import Recibo from "./Recibo";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2";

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
  const avisa = pideFactor(planta) && factor >= 90 && factor < 97;

  const respuesta = (nombre: string, estado: Estado, fuerte: string, texto: string, liga?: string) => (
    <div className="flex gap-x-3 gap-y-1 bg-white px-3 py-2.5 text-primary max-lg:min-h-[8.5rem] max-lg:flex-col sm:px-4 lg:py-2 lg:first:min-h-[5.1rem] lg:last:min-h-[6.6rem] lg:items-center">
      <p className="flex items-center gap-2 text-[.9375rem] font-semibold leading-tight lg:hidden">
        <Figura estado={estado} className="h-7 w-7" />
        {nombre}
      </p>
      <Figura estado={estado} className="hidden h-12 w-12 lg:block" />
      <p className="leading-tight">
        <span className="block font-semibold max-lg:hidden">{nombre}</span>
        <strong className="block text-[1.1875rem] font-extrabold leading-[1.1] tracking-tight lg:text-[1.375rem]">{fuerte}</strong>
        <span className="mt-0.5 block text-[.9375rem] leading-tight">
          {texto}{" "}
          {liga && (
            <a href="#codigo" className={`${LIGA} inline-block focus-visible:outline-primary`}>
              {liga}
            </a>
          )}
        </span>
      </p>
    </div>
  );

  return (
    <div data-despeja className="mt-7 lg:mt-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[1.75rem]">{apertura.herramienta}</h2>
        <p className={`bg-secondary px-2 text-[.9375rem] font-bold leading-6 text-primary max-lg:hidden ${puesto ? "invisible" : ""}`}>{apertura.ejemplo}</p>
      </div>
      <p className="mb-1.5 mt-2 text-base font-semibold leading-tight">{apertura.conexion}</p>
      <EligePlanta plantas={plantas} etiqueta={apertura.conexion} />
      <details className="group mt-1">
        <summary className="inline-flex min-h-9 cursor-pointer list-none items-center text-[.9375rem] font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-white [&::-webkit-details-marker]:hidden">{apertura.ayuda.pregunta}</summary>
        <p className="pb-2 text-base leading-snug">{apertura.ayuda.texto}</p>
      </details>

      <div className="mt-1 lg:grid lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)] lg:items-center lg:gap-6">
        <div className="relative mx-auto max-w-[26rem] lg:hidden">
          {!puesto && <p className="absolute right-1 top-0 bg-secondary px-2 text-[.9375rem] font-bold leading-6 text-primary">{apertura.ejemplo}</p>}
          <Recibo fp={fp} forma="tira" />
        </div>
        <div className="max-lg:hidden">
          <Recibo fp={fp} forma="alta" />
        </div>
        <div>
          <label htmlFor="en-factor" className="block text-base font-semibold leading-tight max-lg:sr-only">
            {apertura.factor}
          </label>
          <div className="mt-1">
            <Rango id="en-factor" valor={factor} min={80} max={100} lee={`${fp.toFixed(2)}. ${apertura.recibo.nombre}: ${dice}. ${apertura.codigo.nombre}: ${responde}`} menos="Bajar el factor de potencia" mas="Subir el factor de potencia" mueve={ponFactor} />
          </div>
          {/* el aviso ocupa el lugar de la explicación: nada brinca */}
          <p className="mb-2 mt-1 min-h-[2.6rem] text-[.9375rem] leading-snug lg:min-h-[2.8rem]">
            {avisa ? (
              <>
                <strong className="font-extrabold text-secondary">{apertura.aviso.fuerte}</strong> {apertura.aviso.texto}
              </>
            ) : (
              apertura.factorEs
            )}
          </p>
          <div aria-live="polite" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {respuesta(apertura.recibo.nombre, recibo.estado, dice, apoyo.replace("{p}", recibo.porciento.toFixed(1)))}
            {respuesta(apertura.codigo.nombre, codigo.estado, responde, porque, codigo.clave === "noPide" ? apertura.verCuales : undefined)}
          </div>
        </div>
      </div>
      <a href="#reverso" className={`mt-2 inline-flex min-h-11 items-center gap-2 text-lg hover:text-secondary focus-visible:outline-white lg:mt-1 ${LIGA}`}>
        {apertura.sigue}
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-secondary" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5V19M6 13L12 19L18 13" />
        </svg>
      </a>
      <p className="text-sm leading-snug text-white/80">{apertura.rotulo}</p>
    </div>
  );
}
