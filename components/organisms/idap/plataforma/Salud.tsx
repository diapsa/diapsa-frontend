import { useState } from "react";
import { ESTADOS } from "../datos";
import { Signo } from "../signos";
import { cuantos, llena, P, ZONAS } from "./datos";
import { Aparta, Cabeza, flechas } from "./Piezas";
import css from "./plataforma.module.css";

const T = P.salud;

/** Las fallas de los diez hallazgos y, al tocar una, en qué zonas y en qué equipos se repite. */
export default function Salud({ anuncia }: { anuncia: (t: string) => void }) {
  const [falla, setFalla] = useState(0);
  const deEsta = (n: number) => ZONAS.flatMap((z) => z.hallazgos).filter((x) => x.falla === n);

  return (
    <>
      <Cabeza frases={T.fallas} abierta={falla} />
      <div className="grid gap-2.5 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className={`${css.encabezado} max-sm:sr-only`}>{T.titulo}</p>
          <div role="group" aria-label={T.aria_fallas} onKeyDown={flechas} className="grid grid-cols-2 gap-1 lg:grid-cols-1 lg:gap-0 lg:border-t lg:border-primary/20">
            {T.fallas.map((f, n) => (
              <button
                key={f.falla}
                type="button"
                aria-pressed={n === falla}
                onClick={() => {
                  setFalla(n);
                  anuncia(`${f.grande} ${f.texto} ${deEsta(n).map((x) => `${x.equipo}, ${ESTADOS[x.estado]}.`).join(" ")}`);
                }}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-2.5 py-0.5 text-left text-base font-bold leading-[1.05] transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark max-lg:rounded-xs max-lg:border-2 lg:min-h-[3.375rem] lg:border-b lg:px-4 lg:text-lg ${n === falla ? "border-primary bg-primary text-white" : "border-primary/40 bg-white hover:bg-[#dfe9f0] lg:border-primary/20"}`}
              >
                {f.falla}
                <span className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex gap-1 max-lg:hidden">
                    {deEsta(n).map((x) => (
                      <span key={x.equipo} className={`h-5 w-4 ${n === falla ? "bg-secondary" : "bg-[#7fa0b4]"}`} />
                    ))}
                  </span>
                  <span className="text-xl font-extrabold leading-none lg:w-4 lg:text-right lg:text-2xl lg:leading-none">{cuantos(n)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className={`${css.encabezado} max-sm:sr-only`}>{T.zonas}</p>
          <ul className="xl:border-t xl:border-primary/20">
            {ZONAS.map((z) => {
              const marcados = z.hallazgos.filter((x) => x.falla === falla);
              return (
                <li key={z.zona} className={css.zona}>
                  <p className="flex items-baseline justify-between gap-2 max-xl:mb-1 max-xl:text-[.9375rem] max-xl:leading-none xl:block xl:text-base xl:leading-tight">
                    <span className="font-bold">{z.zona}</span>
                    <span className="xl:block">{llena(T.cuenta, { a: z.hallazgos.length, b: z.equipos })}</span>
                  </p>
                  <div aria-hidden="true" className={css.tramos}>
                    {Array.from({ length: z.equipos }, (_, n) => {
                      const x = z.hallazgos.find((y) => y.lugar === n);
                      const marcado = x && x.falla === falla;
                      return (
                        <span key={n} data-estado={x?.estado} className={`${css.tramo} ${marcado ? css.marcado : ""}`}>
                          {x && <Signo de={x.estado} className={`h-5 w-5 xl:h-6.5 xl:w-6.5 ${marcado ? "" : css.apagado}`} />}
                        </span>
                      );
                    })}
                  </div>
                  <p className="grid content-center gap-0.5 text-base font-bold leading-[1.1] max-xl:hidden">
                    {marcados.map((x) => (
                      <span key={x.equipo}>
                        {x.equipo}
                      </span>
                    ))}
                  </p>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 border-t-3 border-secondary-dark pt-1.5 xl:hidden">
            <Aparta abierta={falla} opciones={T.fallas.map((_, n) => <p key={n} className="text-pretty text-base font-bold leading-tight">{deEsta(n).map((x) => x.equipo.replace(/ /g, "\u00a0")).join(", ")}</p>)} />
          </div>
        </div>
      </div>
    </>
  );
}
