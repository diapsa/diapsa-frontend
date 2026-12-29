import Link from "next/link";
import type { ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { EscenaCasoArriba } from "./caso";
import SeAlinea from "./SeAlinea";

/** El motor de la apertura, visto desde arriba, con el final dicho en el título. De ese caso no hay medidas, así que no se pone ninguna. */
export default function CasoReal({ caso }: { caso: ServiceVibraciones["caso"] }) {
  return (
    <section id="caso" className="w-full scroll-mt-16 bg-white py-9 text-primary max-lg:[&_h2]:text-balance" aria-labelledby="vb-caso-titulo">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-caso-titulo" titulo={caso.titulo} resalte={caso.resalte} />
        <div className="mt-4 gap-x-12 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_minmax(0,38rem)] xl:gap-x-16">
          <p className="text-pretty text-lg font-medium leading-snug lg:text-[1.375rem] lg:leading-snug">
            <span className="mr-2.5 inline-block bg-secondary px-2 text-base font-extrabold">{caso.etiqueta}</span>
            {caso.texto}
          </p>
          <div data-despeja className="max-lg:my-5 max-sm:-mx-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <SeAlinea>
              <EscenaCasoArriba titulo={caso.alt} letreros={caso.letreros} />
            </SeAlinea>
            <p className="mt-1 text-sm leading-snug text-gray-600 max-sm:px-2">{caso.rotulo}</p>
          </div>
          <div className="lg:mt-7">
            <div className="border-l-4 border-secondary pl-4 lg:pl-5">
              <p className="text-balance text-2xl font-extrabold leading-[1.15] tracking-[-.025em] lg:text-[1.75rem] xl:text-[2rem] lg:leading-[1.12]">
                {caso.resuelve.map((r) => (
                  <span key={r} className="block">{r} </span>
                ))}
              </p>
              <p className="mt-2.5 text-base lg:mt-3 lg:text-lg leading-snug">
                {caso.pruebas.map((p) =>
                  p.href ? (
                    <Link key={p.texto} href={p.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      {p.texto}
                    </Link>
                  ) : (
                    p.texto
                  ),
                )}
              </p>
            </div>
            <figure className="mt-6 border-t-4 border-secondary pt-4 lg:mt-9 lg:pt-6">
              <blockquote className="text-balance text-2xl font-extrabold leading-[1.15] tracking-[-.025em] lg:text-[1.75rem] xl:text-[2rem] lg:leading-[1.12]">“{caso.frase}”</blockquote>
              <figcaption className="mt-2 text-base leading-snug lg:mt-3 lg:text-lg">{caso.credito}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
