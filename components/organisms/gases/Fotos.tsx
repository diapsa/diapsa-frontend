import Image from "next/image";
import type { ServiceGases } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";

/** Dos transformadores de verdad, vistos por fuera. */
export default function Fotos({ fotos }: { fotos: ServiceGases["fotos"] }) {
  return (
    <section id="fotos" aria-labelledby="gs-fotos" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-x-2 gap-y-4 px-5 sm:px-6 lg:gap-8 lg:grid-cols-[minmax(0,1fr)_19rem_19rem] xl:grid-cols-[minmax(0,1fr)_23rem_23rem]">
        <div className="max-lg:col-span-2 text-balance [&_h2>span]:inline-block">
          <Titulo id="gs-fotos" titulo={fotos.titulo} resalte={fotos.resalte} claro />
        </div>
        {fotos.lista.map((f) => (
          <Image key={f.src} data-despeja src={f.src} alt={f.alt} width={800} height={600} sizes="(min-width: 64rem) 400px, 48vw" className="aspect-[4/3] w-full object-cover" />
        ))}
      </div>
    </section>
  );
}
