import Image from "next/image";
import Link from "next/link";
import type { ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import AlVer from "../sensores/AlVer";
import Medicion from "./Medicion";

/** Cómo se mide: las doce lecturas dibujadas y, junto a ellas, la gente que las toma. */
export default function Mide({ medicion }: { medicion: ServiceVibraciones["medicion"] }) {
  const { fotos, quien, cuenta, enlace } = medicion;
  return (
    <section id="medicion" className="w-full scroll-mt-16 overflow-hidden bg-white py-10 text-primary lg:py-8 [&_h2]:text-balance" aria-labelledby="vb-medicion">
      <div className="mx-auto max-w-7xl gap-x-8 px-5 sm:px-6 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-x-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,33rem)_minmax(0,1fr)]">
        <div>
          <Titulo id="vb-medicion" titulo={medicion.titulo} resalte={medicion.resalte} />
          <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{medicion.texto}</p>
          <AlVer className="mx-auto mt-3 max-w-[25rem]">
            <Medicion titulo={medicion.alt} />
          </AlVer>
          <p className="mt-2 text-lg leading-tight">
            {cuenta[0]} = <strong className="whitespace-nowrap text-[2rem] font-extrabold leading-none tracking-tight">{cuenta[1]}</strong>
          </p>
          <p className="mt-1 text-sm text-gray-600">{medicion.rotulo}</p>
        </div>
        <div className="mt-6 flex flex-col md:mt-0">
          {/* las fotos llegan hasta la orilla de la pantalla */}
          <div className="grid grid-cols-2 gap-2 max-md:-mx-5 md:max-lg:-mr-6 lg:-mr-[calc((100vw-min(100vw,80rem))/2+1.5rem)] lg:max-w-[64rem] lg:grow lg:grid-cols-[minmax(0,1.95fr)_minmax(0,1fr)] lg:grid-rows-2">
            <Image src={fotos.mide.src} alt={fotos.mide.alt} width={1024} height={722} sizes="(min-width: 64rem) 560px, (min-width: 48rem) 50vw, 100vw" className="col-span-2 h-72 w-full object-cover object-[45%_35%] sm:max-md:h-[26rem] lg:col-span-1 lg:row-span-2 lg:h-full lg:min-h-[24rem]" />
            <Image src={fotos.registra.src} alt={fotos.registra.alt} width={1024} height={768} sizes="(min-width: 64rem) 330px, 50vw" className="h-44 w-full object-cover object-[45%_50%] sm:max-md:h-64 lg:h-full" />
            <Image src={fotos.lee.src} alt={fotos.lee.alt} width={936} height={702} sizes="(min-width: 64rem) 330px, 50vw" className="h-44 w-full object-cover object-[20%_40%] sm:max-md:h-64 lg:h-full" />
          </div>
          <ol data-despeja className="mt-5 space-y-2.5">
            {medicion.cuidados.map((c, i) => (
              <li key={c.fuerte} className="flex gap-4 text-lg leading-snug">
                <span className="w-5 shrink-0 text-[2.125rem] font-extrabold leading-[.8] tracking-tight text-secondary-dark" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong className="font-extrabold">{c.fuerte}</strong> {c.texto}
                </span>
              </li>
            ))}
          </ol>
          <p data-despeja className="mt-4 border-t-2 border-primary pt-3 text-lg leading-snug">
            <strong className="font-extrabold">{quien.fuerte}</strong> {quien.texto}{" "}
            <Link href={enlace.href} prefetch={false} className="inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
              {enlace.texto}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
