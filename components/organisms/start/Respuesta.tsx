import datos from "@/data/diapsa-start.json";
import { NBSP } from "../ultrasonido/textos";
import { MESES, type Caso, type Momento } from "./medidas";
import css from "./start.module.css";

const { etiquetas: e } = datos.anio;
const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Lo que contesta la página: hoy, por dónde se empieza y qué no hace falta; en cada mes, qué pasa en la planta y qué pasa en tu caso. */
export default function Respuesta({ caso, momento, alVer, alCotizar, molde }: { caso: Caso; momento: Momento; alVer?: (m: Momento) => void; alCotizar?: () => void; molde?: boolean }) {
  const lugar = MESES.findIndex((m) => m.id === momento);
  const mes = MESES[lugar];
  const sigue = MESES[lugar + 1];
  const boton = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 self-start rounded-xs px-7 text-lg font-bold leading-tight transition-colors lg:min-h-13 ${FOCO}`;
  return (
    <div className={`col-start-1 row-start-1 flex min-w-0 flex-col ${molde ? "invisible" : ""}`} aria-hidden={molde || undefined}>
      <div key={mes?.id ?? caso.id} className={`${molde ? "" : css.entra} flex flex-col pb-3 lg:flex-1 lg:pb-0 ${mes ? "flex-1" : ""}`}>
        {mes && <p className="mb-1.5 text-lg font-bold leading-tight lg:mb-2.5 lg:text-xl lg:leading-tight">{`${mes.mes}, ${mes.etapa.toLowerCase()}`}</p>}
        <p className="text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-.03em] lg:text-[2.25rem] xl:text-[2.875rem] xl:leading-none">{NBSP(mes?.titulo ?? caso.grande)}</p>
        {mes?.letras ? (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 lg:mt-4 lg:grid lg:gap-2.5">
            {mes.letras.map(([letra, dice]) => (
              <li key={letra} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-2 text-pretty first:max-lg:basis-full lg:grid-cols-[2rem_minmax(0,1fr)] lg:gap-3 text-base leading-snug lg:text-lg lg:leading-snug">
                <strong className={`${css.letra} h-7 w-7 text-base lg:h-8 lg:w-8 lg:text-lg`} data-letra={letra}>
                  {letra}
                  <span className="sr-only">: </span>
                </strong>
                <span className="pt-0.5">{dice}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-pretty text-lg leading-snug lg:mt-5 lg:text-xl lg:leading-snug xl:text-[1.375rem] xl:leading-snug">{NBSP(mes?.texto ?? caso.texto)}</p>
        )}
        <dl className={`mt-3 border-l-4 pl-3.5 lg:mb-6 lg:mt-6 lg:pl-4 ${mes ? "border-secondary" : "border-primary/30"}`}>
          <dt className="text-base font-extrabold leading-tight lg:text-lg lg:leading-tight">{mes ? e.tuCaso : e.sobra}</dt>
          <dd className="mt-0.5 text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{NBSP(mes ? caso.meses[mes.id] : caso.sobra)}</dd>
        </dl>
        {!mes && caso.enlace && (
          <a href={caso.enlace.href} tabIndex={molde ? -1 : undefined} className={`-mb-1.5 inline-flex min-h-11 items-center self-start text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark lg:-mt-3 lg:mb-3 ${FOCO}`}>
            {caso.enlace.texto}
          </a>
        )}
      </div>
      {/* fuera de lo que se vuelve a dibujar: al avanzar, el foco se queda en él */}
      {sigue ? (
        <button type="button" data-sigue={molde ? undefined : ""} tabIndex={molde ? -1 : undefined} onClick={() => alVer?.(sigue.id)} className={`${boton} bg-primary text-white hover:bg-secondary hover:text-primary`}>
          {`${e.ver} ${sigue.mes.toLowerCase()}`}
          <svg viewBox="0 0 20 20" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
            <path d="M7.5 3.5L14 10L7.5 16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ) : (
        <a href="#contacto" data-sigue="" onClick={alCotizar} className={`${boton} bg-secondary text-primary hover:bg-primary hover:text-white`}>
          {e.cotizar}
        </a>
      )}
    </div>
  );
}
