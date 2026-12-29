import type { ServiceAcusticos } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import DosAnios from "./DosAnios";

/** Entre una prueba y otra: cuánto tiempo se decide sin saber. */
export default function Cambio({ cambio }: { cambio: ServiceAcusticos["cambio"] }) {
  const { limite } = cambio;
  return (
    <section id="cambio" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:scroll-mt-20 lg:py-11 max-lg:[&_h2>span]:inline-block" aria-labelledby="au-cambio-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="au-cambio-t" titulo={cambio.titulo} resalte={cambio.resalte} />
        <p className="mt-3 text-lg leading-snug lg:text-xl lg:leading-snug">{cambio.texto}</p>
        <DosAnios cambio={cambio} />
        <p className="mt-6 max-w-[52rem] border-l-4 border-secondary pl-4 text-lg leading-snug lg:mt-8 lg:text-xl lg:leading-snug">
          <strong className="font-extrabold">{limite[0]}</strong> {limite[1]}
        </p>
        <p className="mt-3 text-sm leading-snug text-gray-600">{cambio.rotulo}</p>
      </div>
    </section>
  );
}
