import Image from "next/image";
import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import MueveEscala from "./MueveEscala";

/** El giro de la página: dos termogramas reales que engañan y un tablero para comprobarlo. */
export default function NoEsElRojo({ escala }: { escala: ServiceTermo["escala"] }) {
  return (
    <section id="escala" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:pb-7 lg:pt-9 [&_h2]:text-balance [&_h2>span]:block" aria-labelledby="tm-escala-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="items-center gap-x-10 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <Titulo id="tm-escala-t" titulo={escala.titulo} resalte={escala.resalte} claro />
            <p className="mt-3 text-lg leading-snug text-white/90 lg:text-xl lg:leading-snug">{escala.texto}</p>
          </div>
          <div className="max-lg:mt-4">
            <div className="grid grid-cols-2 gap-3">
              {escala.par.map((f) => (
                <figure key={f.src}>
                  <Image src={f.src} alt={f.alt} width={624} height={390} sizes="(min-width: 64rem) 18rem, 50vw" className="block aspect-[8/5] w-full object-cover object-[60%_62%] lg:aspect-[16/9]" />
                  <figcaption className="mt-1.5 text-base font-semibold leading-tight lg:text-lg lg:leading-tight">
                    {f.pie[0]} <strong className="whitespace-nowrap font-extrabold text-secondary">{f.pie[1]}</strong>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-1.5 text-sm leading-snug text-white/80">{escala.parRotulo}</p>
          </div>
        </div>
        <MueveEscala escala={escala} />
        <p className="mt-2 text-sm leading-snug text-white/80 lg:-mt-6 lg:w-1/2">{escala.rotulo}</p>
      </div>
    </section>
  );
}
