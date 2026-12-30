import type { AlarmaNoche, ServiceRemoto } from "@/types/servicio";
import { NBSP } from "../ultrasonido/textos";
import css from "./remoto.module.css";

type Props = {
  guardia: ServiceRemoto["guardia"];
  alarma: AlarmaNoche;
  dicho?: "si" | "no";
  sigue?: AlarmaNoche;
  fin?: boolean;
  /** Solo aparta el lugar. */
  molde?: boolean;
  doble?: (e: { timeStamp: number }) => boolean;
  alContestar?: (d: "si" | "no") => void;
  alSeguir?: () => void;
  alRepetir?: () => void;
};

const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Lo que dice la página de cada alarma: primero la pregunta, luego qué era y qué se hizo, y al final cómo terminó la noche. */
export default function Respuesta({ guardia: g, alarma: a, dicho, sigue, fin, molde, doble, alContestar, alSeguir, alRepetir }: Props) {
  const grande = "text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-.03em] lg:text-[2.375rem] lg:leading-none xl:text-[2.625rem] xl:leading-none";
  return (
    <div className={`col-start-1 row-start-1 flex flex-col ${molde ? "invisible max-lg:hidden" : ""}`} aria-hidden={molde || undefined}>
      <div key={fin ? "fin" : `${a.id}${dicho ? "-abierta" : ""}`} className={`${molde ? "" : css.entra} flex flex-1 flex-col ${dicho && !fin ? "" : "lg:justify-center"}`}>
        {fin ? (
          <>
            <p className="text-balance text-[2.5rem] font-extrabold leading-[.98] tracking-[-.035em] lg:text-[3.375rem] lg:leading-[.96]">
              <span className="block">{g.final.grande.split(". ")[0]}. </span>
              <span className="block text-secondary">{g.final.grande.split(". ")[1]}</span>
            </p>
            <p className="mt-3 text-pretty text-lg leading-snug lg:mt-5 lg:text-xl lg:leading-snug">{NBSP(g.final.texto)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-7">
              <a href="#contacto" data-sigue className={`inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-9 text-lg font-bold text-primary transition-colors hover:bg-white ${FOCO}`}>
                {g.final.boton}
              </a>
              <a href={g.final.enlace.href} className={`inline-flex min-h-11 items-center text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary ${FOCO}`}>
                {g.final.enlace.texto}
              </a>
            </div>
            <button type="button" onClick={alRepetir} className={`mt-2 inline-flex min-h-11 cursor-pointer items-center self-start text-base font-semibold text-white/90 hover:text-secondary lg:mt-5 ${FOCO}`}>
              {g.repetir}
            </button>
          </>
        ) : !dicho ? (
          <div role="group" aria-label={`${a.hora}, ${a.equipo}. ${g.pregunta}`}>
            <p className="text-lg leading-tight lg:text-xl lg:leading-tight">
              <strong className="font-extrabold">{a.equipo}</strong>
              <span className="block text-base text-white/90 max-lg:hidden lg:mt-1">{a.origen}</span>
            </p>
            <p className="mt-1.5 text-pretty text-xl font-bold leading-snug lg:mt-4 lg:text-2xl lg:leading-snug">{NBSP(a.midio)}</p>
            <p className={`${grande} mt-3 text-secondary lg:mt-7 lg:text-[2.75rem] xl:text-[3rem]`}>{g.pregunta}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:mt-6">
              {(["si", "no"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  data-sigue={d === "si" ? "" : undefined}
                  onClick={(e) => !doble?.(e) && alContestar?.(d)}
                  className={`min-h-14 cursor-pointer rounded-xs border-2 border-white bg-white text-2xl font-extrabold leading-none text-primary transition-colors hover:border-secondary hover:bg-secondary lg:min-h-18 lg:text-3xl lg:leading-none ${FOCO}`}
                >
                  {g[d]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <p className="text-pretty text-lg leading-snug">{NBSP(a[dicho])}</p>
            <p className={`${grande} mt-1 text-secondary lg:mt-2`}>{NBSP(a.grande)}</p>
            <dl className="mt-3 grid gap-2.5 lg:mb-6 lg:mt-5 lg:gap-4">
              {(["como", "hizo"] as const).map((k) => (
                <div key={k} className={k === "hizo" ? "border-l-4 border-secondary pl-3 lg:pl-4" : "border-l-4 border-white/40 pl-3 lg:pl-4"}>
                  <dt className="text-base font-extrabold leading-tight lg:text-lg lg:leading-tight">{g.etiquetas[k]}</dt>
                  <dd className="mt-0.5 text-pretty text-[1.0625rem] leading-snug lg:mt-1 lg:text-xl lg:leading-snug">{NBSP(a[k])}</dd>
                </div>
              ))}
            </dl>
            <button type="button" data-sigue={molde ? undefined : ""} tabIndex={molde ? -1 : undefined} onClick={(e) => !doble?.(e) && alSeguir?.()} className={`mt-4 inline-flex min-h-13 cursor-pointer items-center justify-center gap-3 rounded-xs bg-white px-6 text-lg font-bold leading-tight text-primary transition-colors hover:bg-secondary lg:mt-auto lg:self-start ${FOCO}`}>
              {sigue ? `${g.siguiente} ${sigue.hora}` : g.cierre}
              <svg viewBox="0 0 20 20" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
                <path d="M7.5 3.5L14 10L7.5 16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
