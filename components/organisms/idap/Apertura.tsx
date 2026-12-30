import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import { TEXTOS } from "./datos";
import Planta from "./Planta";

const T = TEXTOS.apertura;
const RUTAS = ["/", "/servicios"];

/** El informe que se pierde, y la planta con el estado de cada equipo a la vista. */
export default function Apertura() {
  const boton = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none";
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 md:pt-34 lg:grid lg:grid-cols-[minmax(0,1fr)_33rem] lg:items-center lg:pb-7 lg:pt-33 xl:grid-cols-[minmax(0,1fr)_45rem]">
        <div className="relative z-10">
          {/* por encima del título: su letra es tan alta que taparía estos enlaces */}
          <nav aria-label="Migas de pan" className="relative z-10">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {T.migas.map((m, i) => (
                <li key={m} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {RUTAS[i] ? (
                    <Link href={RUTAS[i]} prefetch={false} className="transition-colors hover:text-secondary">
                      {m}
                    </Link>
                  ) : (
                    <span aria-current="page">{m}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 font-extrabold uppercase lg:mt-5">
            <span className="block text-[clamp(4.5rem,25vw,6.5rem)] -ml-1 leading-[.8] tracking-[-.055em] text-secondary lg:-ml-1.5 lg:text-[clamp(7rem,10vw,8.5rem)] lg:leading-[.8]">{T.h1} </span>
            <span className="mt-3 block text-balance text-[1.625rem] leading-[1.02] tracking-[-.03em] lg:mt-5 lg:text-[2.125rem] lg:leading-none">{T.h1b}</span>
          </h1>
          <p className="mt-3.5 max-w-[31rem] text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.75rem] lg:leading-tight">
            {T.frase.split(/(?<=\.) /).map((f) => (
              <span key={f} className="block text-balance">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[29rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{T.apoyo}</p>
          <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-6">
            <a href={T.botones.cotizar.href} className={`${boton} bg-secondary text-primary hover:bg-white`}>
              {T.botones.cotizar.texto}
            </a>
            <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(T.botones.whatsapp.mensaje)}`} target="_blank" rel="noopener noreferrer" className={`${boton} border-2 border-white hover:bg-white hover:text-primary`}>
              {T.botones.whatsapp.texto}
            </a>
          </div>
        </div>
        <Planta />
        <div data-despeja className="mt-3 flex flex-col gap-x-8 gap-y-2 lg:col-span-2 lg:mt-5 lg:flex-row xl:mt-1 lg:items-center lg:justify-between">
          <p className="text-pretty text-base font-semibold leading-snug lg:text-lg lg:leading-snug">{T.pie}</p>
          <p className="shrink-0 text-sm leading-none text-white/90">{T.rotulo}</p>
        </div>
      </div>
    </header>
  );
}
