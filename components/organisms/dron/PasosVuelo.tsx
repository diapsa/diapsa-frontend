import Image from "next/image";
import Link from "next/link";
import FotosDespues from "@/components/atoms/FotosDespues";
import { FOTOS_DESPUES } from "@/lib/fotos-despues";
import ClipDron from "./ClipDron";
import type { ServiceDron } from "@/types/servicio";

/**
 * PasosVuelo
 * La inspección en cuatro tomas reales, a la misma altura y sin recuadros:
 * el plan, el vuelo, el calor y el detalle. El rótulo va arriba para no tapar
 * lo que importa. Cada una carga una de las
 * ventajas del servicio. En celular se recorren con el dedo.
 */

// Cuánto ancho le toca a cada toma en computadora; la primera es vertical.
const ANCHOS = ["lg:grow-[.8]", "lg:grow", "lg:grow-[1.25]", "lg:grow-[1.25]"];

export default function PasosVuelo({ vuelo }: { vuelo: ServiceDron["vuelo"] }) {
  return (
    <section className="w-full bg-white py-10 lg:py-14" aria-labelledby="dron-vuelo">
      <div className="mx-auto max-w-7xl">
        <h2 id="dron-vuelo" className="px-5 text-[2.2rem] font-extrabold uppercase leading-[.98] tracking-[-.025em] text-primary sm:px-6 lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
          {vuelo.titulo} <span className="text-secondary">{vuelo.resalte}</span>
        </h2>
        <ol className={`mt-6 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 sm:scroll-px-6 lg:scroll-px-0 sm:px-6 lg:mt-8 lg:overflow-visible lg:pb-0 ${FOTOS_DESPUES}`}>
          {vuelo.pasos.map((p, i) => (
            <li key={p.nombre} className={`w-[74vw] max-w-[20rem] shrink-0 snap-start lg:w-0 lg:max-w-none lg:shrink lg:basis-0 ${ANCHOS[i]}`}>
              <div className="relative h-[21rem] overflow-hidden bg-primary lg:h-[24rem]">
                {p.clip ? (
                  <ClipDron clip={p.clip} sizes="(min-width: 64rem) 25vw, 74vw" encuadre={p.encuadre} />
                ) : (
                  p.foto && (
                    <Image src={p.foto.src} alt={p.foto.alt} fill sizes="(min-width: 64rem) 34vw, 95vw" className="object-cover" style={{ objectPosition: p.encuadre }} />
                  )
                )}
                <p className="absolute left-0 top-0 bg-primary px-4 py-2 text-lg font-extrabold leading-tight text-white">
                  <span className="mr-2 text-secondary">{i + 1}</span>
                  {p.nombre}
                </p>
              </div>
              <h3 className="mt-4 text-[1.375rem] font-extrabold leading-tight tracking-tight text-primary">{p.titulo}</h3>
              <p className="mt-1.5 pr-4 text-base leading-snug text-gray-600 lg:text-[1.0625rem]">{p.texto}</p>
            </li>
          ))}
        </ol>
        <FotosDespues />
        <p className="mt-6 px-5 text-base leading-snug text-primary sm:px-6 lg:mt-8 lg:text-lg">
          {vuelo.aPie.texto}{" "}
          <Link href={vuelo.aPie.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
            {vuelo.aPie.enlace}
          </Link>
        </p>
      </div>
    </section>
  );
}
