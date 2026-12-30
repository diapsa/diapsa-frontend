import Image from "next/image";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";
import { NBSP } from "../ultrasonido/textos";
import { TEXTOS } from "./datos";

const T = TEXTOS.llenado;

/** De dónde sale lo que se ve en la pantalla: tres pasos junto a una medición de campo. */
export default function Llenado() {
  return (
    <section id={T.id} aria-labelledby="id-llenado" className="w-full scroll-mt-16 bg-[#002338] text-white">
      <div className="lg:grid lg:min-h-[36rem] lg:grid-cols-[minmax(0,56fr)_minmax(0,44fr)] 2xl:min-h-[40rem]">
        <div className="relative max-lg:aspect-[4/3]">
          <Image src={T.foto.src_celular} alt={T.foto.alt} fill sizes="(min-width: 64rem) 1px, 100vw" className="object-cover lg:hidden" />
          <Image src={T.foto.src} alt={T.foto.alt} fill sizes="(min-width: 64rem) 56vw, 1px" className="object-cover max-lg:hidden" />
        </div>
        <div className="flex flex-col justify-center px-5 py-8 sm:px-6 lg:py-12 lg:pl-12 lg:pr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] [&_h2>span]:inline-block">
          <Titulo id="id-llenado" titulo={T.titulo} resalte={T.resalte} claro />
          <ol className="mt-5 grid gap-5 lg:mt-8 lg:gap-7">
            {T.pasos.map(([titulo, texto], i) => (
              <li key={titulo} className="grid grid-cols-[3.25rem_minmax(0,1fr)] lg:grid-cols-[4.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="text-[3.25rem] font-extrabold leading-[.85] tracking-[-.05em] text-secondary lg:text-[4.25rem] lg:leading-[.85]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:text-[1.625rem] lg:leading-tight">{titulo}</h3>
                  <p className="mt-1 text-pretty text-lg leading-snug text-white/90">{NBSP(texto)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="bg-white text-primary">
        <div className="mx-auto max-w-7xl px-5 pb-3 pt-6 sm:px-6 lg:py-7 [&>div]:mt-0 [&>div]:border-0 [&>div]:pt-0">
          <Clientes titulo={T.logotipos} />
        </div>
      </div>
    </section>
  );
}
