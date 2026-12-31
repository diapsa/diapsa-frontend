import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import { ESTADOS, TEXTOS } from "../datos";
import { Signo } from "../signos";
import css from "./apertura.module.css";
import { deHoy, EQUIPOS, junta, T } from "./equipos";
import Planta from "./Planta";

const RUTAS = ["/", "/servicios"];
const BOTON = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-4 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark";

/** Una planta que se toca: la ventana de IDAP contesta cómo está el equipo, desde cuándo y qué sigue. */
export default function Apertura() {
  return (
    <header className={`${css.apertura} relative w-full overflow-hidden text-primary`}>
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-29 sm:px-6 md:pt-32 lg:pb-3.5 lg:pt-36.5">
        <nav aria-label="Migas de pan">
          <ol className="flex flex-wrap gap-x-2 text-sm font-medium leading-tight">
            {TEXTOS.apertura.migas.map((m, i) => (
              <li key={m} className="flex gap-x-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {RUTAS[i] ? (
                  <Link href={RUTAS[i]} prefetch={false} className="underline-offset-4 hover:underline">
                    {m}
                  </Link>
                ) : (
                  <span aria-current="page">{m}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div>
            <h1 className="mt-2 flex items-center gap-3.5 font-extrabold uppercase lg:mt-2.5 lg:gap-4">
              <span className="text-[2.875rem] leading-[.86] tracking-[-.05em] lg:text-[3.375rem] lg:leading-[.86]">{T.h1} </span>
              <span className="max-w-[17rem] text-balance border-l-4 border-secondary pl-3.5 text-base leading-[1.06] tracking-[-.015em] lg:max-w-[20rem] lg:pl-4 lg:text-lg lg:leading-[1.06]">{T.h1b}</span>
            </h1>
            <p className={`${css.pregunta} mt-3.5 text-balance font-extrabold lg:mt-3 lg:whitespace-nowrap`}>
              {T.pregunta} <span className={css.raya}>{T.resalte}</span>
            </p>
          </div>
          <div className="max-lg:mt-3 max-lg:max-w-[28rem]">
            <p className="text-balance text-lg leading-snug lg:text-xl lg:leading-[1.28]">{T.apoyo}</p>
            <div className="mt-3.5 flex gap-3 lg:mt-2.5">
              <a href={T.botones.cotizar.href} className={`${BOTON} bg-secondary hover:bg-primary hover:text-white`}>
                {T.botones.cotizar.texto}
              </a>
              <a
                href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(T.botones.whatsapp.mensaje)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BOTON} border-2 border-primary hover:bg-primary hover:text-white`}
              >
                {T.botones.whatsapp.texto}
              </a>
            </div>
          </div>
        </div>
        <Planta />
        <noscript>
          <ul className="mt-6 grid gap-5 text-lg leading-snug sm:grid-cols-2">
            {EQUIPOS.slice(1).map((e) => (
              <li key={e.id} className="border-t-2 border-primary pt-3">
                <span className="flex items-center gap-2 font-bold">
                  <Signo de={deHoy(e)[1]} />
                  {e.nombre}, {ESTADOS[deHoy(e)[1]]}
                </span>
                {junta(e.sigue)}
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </header>
  );
}
