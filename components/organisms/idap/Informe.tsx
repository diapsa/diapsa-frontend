import Image from "next/image";
import { leadMagnet } from "@/lib/lead-magnets";
import Titulo from "../balanceo/Titulo";
import DescargaRecurso from "../DescargaRecurso";
import { TEXTOS } from "./datos";

const T = TEXTOS.informe;

/** Una página de informe a la vista y el formulario que manda uno de ejemplo por correo. */
export default function Informe() {
  const recurso = leadMagnet(T.recurso);
  if (!recurso) return null;
  return (
    <section id={T.id} aria-labelledby="id-informe" className="w-full scroll-mt-16 bg-[#dfe9f0] py-9 text-primary lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 [&_h2>span]:inline-block lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center lg:gap-10 xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-14">
        <figure className="max-lg:hidden">
          <Image src={T.imagen.src} alt={T.imagen.alt} width={T.imagen.ancho} height={T.imagen.alto} sizes="(min-width: 80rem) 46rem, 36rem" className="h-auto w-full bg-white shadow-[0_24px_50px_-24px_rgba(0,46,70,.55)]" />
          <figcaption className="mt-4 text-base leading-snug">{T.pie}</figcaption>
        </figure>
        <div>
          <Titulo id="id-informe" titulo={T.titulo} resalte={T.resalte} />
          <p className="mt-3 text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{T.texto}</p>
          {/* en celular solo la ficha del equipo, su estado y su prioridad, sin nada cortado */}
          <figure className="mt-4 lg:hidden">
            <div className="relative aspect-[693/450] overflow-hidden bg-white sm:aspect-[1213/560]">
              <Image src={T.imagen.src} alt={T.imagen.alt} width={T.imagen.ancho} height={T.imagen.alto} sizes="(min-width: 40rem) 100vw, 175vw" className="absolute right-0 top-0 h-auto w-[175%] max-w-none sm:w-full" />
            </div>
            <figcaption className="mt-2 text-base leading-snug">{T.pie}</figcaption>
          </figure>
          <div className="mt-5 bg-white p-5">
            <DescargaRecurso recurso={recurso} interes={T.interes} variante="formulario" />
          </div>
        </div>
      </div>
    </section>
  );
}
