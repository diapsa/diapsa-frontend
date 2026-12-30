import type { ServiceRemoto } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import AlVer from "../sensores/AlVer";
import { NBSP } from "../ultrasonido/textos";
import Grafica from "./Grafica";
import { Signo, type Forma } from "./signos";
import css from "./remoto.module.css";

const DE: Forma[] = ["llamada", "lupa", "visita", "palomita"];

/** La única que ameritó llamada, de la madrugada a la máquina corregida. */
export default function Caso({ caso: c }: { caso: ServiceRemoto["caso"] }) {
  const [pregunta, respuesta] = c.espera.split("? ");
  return (
    <section id="caso" aria-labelledby="rm-caso" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <Titulo id="rm-caso" titulo={c.titulo} resalte={c.resalte} />
          <p className="text-sm leading-none text-primary/85 lg:mb-2">{c.rotulo}</p>
        </div>
        <AlVer className="mt-5 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_24.5rem] lg:items-center lg:gap-10">
          <div>
            <Grafica forma="ancha" grafica={c.grafica} className="max-md:hidden lg:max-xl:hidden" />
            <Grafica forma="media" grafica={c.grafica} className="max-sm:hidden md:max-lg:hidden xl:hidden" />
            <Grafica forma="alta" grafica={c.grafica} className="sm:hidden" />
          </div>
          <div className="max-lg:mt-4 max-lg:sm:flex max-lg:sm:items-center max-lg:sm:gap-8">
            <p className="sr-only">{c.resultado.lector}</p>
            <p aria-hidden="true" className="flex items-baseline font-extrabold leading-none tracking-[-.05em]">
              <span className="text-[clamp(2.75rem,14.3vw,3.5rem)] text-primary/70 lg:text-[4.25rem]">{c.resultado.antes}</span>
              <svg viewBox="0 0 40 30" className="mx-[2.5vw] h-7 w-9 shrink-0 max-[22rem]:w-7 sm:mx-2.5 self-center lg:mx-3 lg:h-8 lg:w-10">
                <path d="M3 15H35M24 4L36 15L24 26" fill="none" stroke="#fc9f01" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={`${css.hito} text-[clamp(4rem,21.5vw,5.25rem)] lg:text-[6.25rem]`} style={{ "--cuando": "1.4s" } as React.CSSProperties}>
                {c.resultado.despues}
              </span>
              <span className="ml-1.5 whitespace-nowrap text-lg tracking-tight lg:text-xl">{c.resultado.unidad}</span>
            </p>
            <p className="mt-2 text-pretty text-lg leading-snug lg:mt-5 lg:text-xl lg:leading-snug">
              <strong className="block font-extrabold">{pregunta}?</strong> {NBSP(respuesta)}
            </p>
          </div>
        </AlVer>
        <ol className="mt-6 grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4">
          {c.pasos.map((p, i) => (
            <li key={p.titulo} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3.5 lg:flex lg:flex-col lg:border-t-3 lg:border-primary lg:pt-4">
              <span className={`grid h-11 w-11 place-items-center rounded-full ${i === 0 ? "bg-secondary text-primary" : "bg-primary text-white"}`}>
                <Signo de={DE[i]} className="h-6 w-6" />
              </span>
              <div className="lg:mt-3">
                <p className="text-base leading-tight">{p.dia}</p>
                <h3 className="mt-0.5 text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-1 lg:text-2xl lg:leading-tight">{p.titulo}</h3>
                <p className="mt-1 text-pretty text-[1.0625rem] leading-snug lg:mt-1.5">{NBSP(p.texto)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-pretty text-base font-semibold leading-snug lg:mt-7">{NBSP(c.nota)}</p>
      </div>
    </section>
  );
}
