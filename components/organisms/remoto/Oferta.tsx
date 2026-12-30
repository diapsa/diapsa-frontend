import Image from "next/image";
import Link from "next/link";
import type { ServiceRemoto } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";
import { NBSP } from "../ultrasonido/textos";
import Tienes from "./Tienes";

/** Qué se queda, qué ponemos y qué pone la planta; y la pregunta de lo que ya tiene. */
export default function Oferta({ oferta: o, clientes }: { oferta: ServiceRemoto["oferta"]; clientes?: boolean }) {
  const enlaces = o.tienes.opciones.flatMap((x) => x.enlaces ?? []);
  return (
    <section id="oferta" aria-labelledby="rm-oferta" className="w-full scroll-mt-16 bg-[#dfe9f0] py-9 text-primary lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
          <Titulo id="rm-oferta" titulo={o.titulo} resalte={o.resalte} />
          <p className="text-lg leading-snug lg:mb-1">
            {o.idap.texto}{" "}
            <Link href={o.idap.href} prefetch={false} className="inline-flex min-h-11 items-center whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {o.idap.enlace}
            </Link>
          </p>
        </div>
        <ul className="mt-4 grid gap-x-7 gap-y-6 md:grid-cols-3 lg:mt-6">
          {o.columnas.map((c) => (
            <li key={c.titulo}>
              <div className="relative aspect-[16/10] overflow-hidden md:aspect-[4/3]">
                <Image src={c.foto.src} alt={c.foto.alt} fill sizes="(min-width: 80rem) 25rem, (min-width: 48rem) 32vw, 100vw" className="object-cover" />
              </div>
              <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight lg:mt-4 lg:text-[1.75rem] lg:leading-tight">{c.titulo}</h3>
              <p className="mt-1 text-pretty text-lg leading-snug">{NBSP(c.texto)}</p>
            </li>
          ))}
        </ul>
        <Tienes tienes={o.tienes} />
        <noscript>
          <p className="mt-5 text-lg font-bold">
            {enlaces.map((e) => (
              <a key={e.href} href={e.href} className="mr-6 inline-flex min-h-11 items-center underline">
                {e.texto}
              </a>
            ))}
          </p>
        </noscript>
        {clientes && <Clientes titulo={o.clientes} />}
      </div>
    </section>
  );
}
