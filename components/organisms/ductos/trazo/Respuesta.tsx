import { NBSP } from "../../ultrasonido/textos";
import Agregar from "../Agregar";
import comun from "../ductos.module.css";
import Etapa from "../Etapa";
import { TEXTOS, type DatosEvento, type Modo } from "./tipos";

const { etiquetas, aLinea } = TEXTOS;

/** Quién lo nota, qué le llega y qué se hace. `molde` solo aparta el lugar. */
export default function Respuesta({ evento: e, modo, molde, alVer }: { evento: DatosEvento; modo: Modo; molde?: boolean; alVer?: () => void }) {
  const vigila = modo === "vigilancia";
  const v = e.vigilancia;
  const renglones = [
    [etiquetas.quien, ...v.quien],
    [etiquetas.llega, "", v.llega],
    [etiquetas.hace, "", v.hace],
  ];
  return (
    <div aria-hidden={molde || undefined} className={`col-start-1 row-start-1 flex min-w-0 flex-col pt-4 lg:pt-6 ${molde ? "invisible max-lg:hidden" : ""}`}>
      <div key={modo + e.id} data-ventana={molde ? undefined : ""} className={`scroll-mt-18 ${molde ? "" : comun.entra}`}>
        <p className={`text-balance text-[1.875rem] font-extrabold leading-[1.04] tracking-[-.03em] max-[22rem]:text-2xl ${vigila ? "lg:text-[2.25rem]" : "lg:text-[2.75rem] lg:leading-none"}`}>{NBSP(e[modo].grande)}</p>
        {vigila ? (
          <dl className="mt-3 divide-y divide-primary/20 border-y border-primary/20 text-[1.0625rem] leading-snug lg:mt-4">
            {renglones.map(([que, fuerte, dice]) => (
              <div key={que} className="grid grid-cols-[6.25rem_minmax(0,1fr)] gap-x-2 py-2 max-[22rem]:grid-cols-1">
                <dt className="text-base leading-[1.4]">{que}</dt>
                <dd className="text-pretty">
                  {fuerte && <strong className="font-extrabold">{fuerte} </strong>}
                  {NBSP(dice)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2.5 text-pretty text-lg leading-snug lg:mt-4 lg:text-[1.375rem] lg:leading-snug">{NBSP(e.patrulla.texto)}</p>
        )}
      </div>
      {vigila ? (
        <div className="mt-4 flex flex-col gap-3 sm:max-lg:flex-row sm:max-lg:items-center sm:max-lg:justify-between lg:mt-auto lg:pt-4">
          <Etapa de="prueba" className="self-start sm:max-lg:self-auto" />
          {/* el molde solo aparta el alto del botón */}
          {molde ? <span className="h-13" /> : <Agregar key={e.id} parte={e.parte} />}
        </div>
      ) : (
        <button
          type="button"
          onClick={alVer}
          className="mt-4 inline-flex max-md:hidden min-h-13 cursor-pointer items-center justify-center gap-3 rounded-xs bg-primary px-7 text-lg font-bold text-white transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mt-7 lg:self-start"
        >
          {aLinea}
          <svg viewBox="0 0 20 20" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
            <path d="M7.5 3.5L14 10L7.5 16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
