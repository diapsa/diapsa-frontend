import Image from "next/image";
import Link from "next/link";
import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EligeEquipo from "./EligeEquipo";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Qué se revisa en la planta de quien lee, equipo por equipo, y cómo se hace sin riesgo. */
export default function TuEquipo({ equipos }: { equipos: ServiceTermo["equipos"] }) {
  const { lecturas, seguridad, tambien } = equipos;
  return (
    <section id="equipos" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:py-9 [&_h2]:text-balance" aria-labelledby="tm-equipos-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-equipos-t" titulo={equipos.titulo} resalte={equipos.resalte} claro />
        <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{equipos.texto}</p>
        <EligeEquipo equipos={equipos} />

        <div className="mt-7 border-t border-white/25 pt-5 lg:mt-6">
          <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{lecturas.titulo}</h3>
          {/* en celular se deslizan: grandes, sin alargar la página */}
          <ul data-despeja tabIndex={0} aria-label={lecturas.titulo} className="mt-3 grid gap-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:-mx-5 max-lg:auto-cols-[min(82%,24rem)] max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-5 max-lg:grid-flow-col max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-3 sm:max-lg:-mx-6 sm:max-lg:px-6 lg:grid-cols-3 lg:gap-5">
            {lecturas.fotos.map((f) => (
              <li key={f.src} className="snap-start">
                <figure>
                  <Image src={f.src} alt={f.alt} width={900} height={675} sizes="(min-width: 64rem) 25rem, 82vw" className="block aspect-[4/3] w-full object-cover object-left" />
                  <figcaption className="mt-2 text-base font-semibold leading-snug xl:text-[1.0625rem] xl:leading-snug">
                    <strong className="block text-[1.75rem] font-extrabold leading-none tracking-[-.03em] text-secondary lg:text-[2.125rem]">{f.pie[0]}</strong> {f.pie[1]}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-base leading-snug lg:mt-3">
            <span className="font-semibold">{lecturas.nota}</span> <span className="text-sm text-white/80 max-lg:block">{lecturas.rotulo}</span>
          </p>
        </div>

        <div data-despeja className="mt-6 items-center gap-x-8 border-t border-white/25 pt-5 lg:grid lg:grid-cols-[17rem_minmax(0,1.25fr)_minmax(0,1fr)]">
          <Image src={seguridad.foto.src} alt={seguridad.foto.alt} width={570} height={380} sizes="(min-width: 64rem) 17rem, 100vw" className="block aspect-[3/2] w-full object-cover" />
          <div className="text-base leading-snug max-lg:mt-3 lg:text-lg lg:leading-snug">
            <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{seguridad.titulo}</h3>
            <p className="mt-1.5">
              {seguridad.texto}{" "}
              <Link href={seguridad.enlace.href} prefetch={false} className={`${LIGA} inline-block`}>
                {seguridad.enlace.texto}
              </Link>
            </p>
          </div>
          <div className="text-base leading-snug max-lg:mt-4 max-lg:border-t max-lg:border-white/25 max-lg:pt-3 lg:border-l lg:border-white/25 lg:pl-8">
            <h3 className="text-lg font-extrabold leading-tight tracking-tight lg:text-xl">{tambien.titulo}</h3>
            <ul>
              {tambien.opciones.map((o) => (
                <li key={o.href} className="mt-1.5">
                  <Link href={o.href} prefetch={false} className={LIGA}>
                    {o.texto}
                  </Link>
                  , {o.para}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
