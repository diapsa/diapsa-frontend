import Image from "next/image";
import Link from "next/link";
import type { ServiceVibraciones } from "@/types/servicio";
import { CON_LOGO } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import css from "./vibraciones.module.css";

const LIGA = "inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark";

/** En ruta o con sensores, los equipos que se miden y quién ya lo hace. */
export default function Caminos({ caminos, mostrarClientes }: { caminos: ServiceVibraciones["caminos"]; mostrarClientes?: boolean }) {
  const { foto, opciones, enlace, pie } = caminos;
  return (
    <section id="ruta" className="w-full scroll-mt-16 overflow-hidden bg-white pb-6 text-primary [&_h2]:text-balance" aria-labelledby="vb-ruta">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="md:grid md:grid-cols-2 md:items-stretch lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* quien recorre la planta, hasta la orilla de la pantalla */}
          <div className="relative -mx-5 h-64 sm:-mx-6 sm:h-96 md:ml-[calc((100vw-min(100vw,80rem))/-2-1.5rem)] md:mr-0 md:h-auto md:min-h-[24rem]">
            <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 80rem) 55vw, (min-width: 48rem) 52vw, 100vw" className="object-cover object-[45%_40%]" />
          </div>
          <div className="pt-7 md:py-7 md:pl-10 lg:pl-14">
            <Titulo id="vb-ruta" titulo={caminos.titulo} resalte={caminos.resalte} />
            {opciones.map((o, i) => (
              <div key={o.titulo} className={i ? "mt-4 border-t-2 border-primary pt-4" : "mt-5"}>
                <h3 className="text-[1.625rem] font-extrabold leading-none tracking-tight lg:text-[2rem]">{o.titulo}</h3>
                <p className="mt-2 text-lg leading-snug">
                  {o.texto}{" "}
                  {o.enlace && (
                    <Link href={o.enlace.href} prefetch={false} className={LIGA}>
                      {o.enlace.texto}
                    </Link>
                  )}
                </p>
              </div>
            ))}
            <Link href={enlace.href} prefetch={false} className={`mt-4 py-1 text-base ${LIGA}`}>
              {enlace.texto}
            </Link>
          </div>
        </div>
        <div className="mt-6 grid gap-x-12 gap-y-3 text-base leading-snug lg:mt-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:text-[1.0625rem]">
          {/* en celular la lista se pliega; siempre está en el HTML */}
          <details className={`${css.pliega} group`}>
            <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-extrabold focus-visible:outline-3 focus-visible:outline-primary lg:py-0 [&::-webkit-details-marker]:hidden">
              {pie[0].pregunta}
              <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 lg:hidden" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="pb-1">{pie[0].texto}</p>
          </details>
          {pie.slice(1).map((d) => (
            <p key={d.pregunta} className="max-lg:border-t max-lg:border-primary/20 max-lg:pt-3">
              <strong className="font-extrabold">{d.pregunta}</strong> {d.texto}{" "}
              {d.enlace && (
                <Link href={d.enlace.href} prefetch={false} className={LIGA}>
                  {d.enlace.texto}
                </Link>
              )}
            </p>
          ))}
        </div>
        {mostrarClientes && (
          <div className="mt-5 border-t border-primary/20 pt-4">
            <p className="text-base font-bold lg:text-lg">Plantas que ya miden con nosotros</p>
            <ul className="mt-3 grid grid-cols-4 items-center gap-x-6 gap-y-4 sm:grid-cols-6 lg:grid-cols-9">
              {CON_LOGO.map((c) => (
                <li key={c.name} className="flex justify-center">
                  <Image src={c.logo} alt={c.name} width={120} height={40} className="h-8 w-auto max-w-full object-contain opacity-60 brightness-0 lg:h-9" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
