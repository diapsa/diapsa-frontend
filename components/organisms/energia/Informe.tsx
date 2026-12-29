import Image from "next/image";
import Link from "next/link";
import type { ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";
import { SoloMedia } from "./controles";
import Mediciones from "./Mediciones";
import css from "./energia.module.css";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

const ConLiga = ({ r }: { r: ServiceEnergia["informe"]["idap"] }) => (
  <p>
    {r.antes}
    <Link href={r.href} prefetch={false} className={LIGA}>
      {r.texto}
    </Link>
    {r.sigue}
  </p>
);

/** Con qué se queda: primero qué corregir y qué no comprar. Las mediciones van plegadas, para su ingeniero. */
export default function Informe({ informe, mostrarClientes }: { informe: ServiceEnergia["informe"]; mostrarClientes?: boolean }) {
  const { corrige, compra, foto } = informe;
  return (
    <section id="informe" className="w-full scroll-mt-16 bg-white py-9 text-primary [&_h2]:text-balance" aria-labelledby="en-informe">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div data-despeja className={css.dosIdeas}>
          <Titulo id="en-informe" titulo={informe.titulo} resalte={informe.resalte} />
        </div>
        <div data-despeja className="mt-5 border-2 border-t-[10px] border-primary lg:mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 px-4 pb-3.5 pt-3 lg:px-6">
            <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{informe.hoja}</h3>
            <p className="text-base leading-snug text-gray-600">{informe.planta}</p>
            <SoloMedia className="mt-2 w-full border-l-4 border-secondary pl-3 text-base leading-snug">{informe.menos}</SoloMedia>
          </div>
          <div className="border-t border-primary/20 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="px-4 py-5 lg:px-6 lg:py-7">
              <h4 className="text-lg font-bold leading-tight text-secondary-dark lg:text-xl">{corrige.titulo}</h4>
              <ol className="mt-3 space-y-4 lg:mt-4">
                {corrige.lista.map((c, i) => (
                  <li key={c.fuerte} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 lg:grid-cols-[3rem_minmax(0,1fr)] lg:gap-x-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xl font-extrabold leading-none text-white lg:h-11 lg:w-11 lg:text-2xl lg:leading-none" aria-hidden="true">
                      {i + 1}
                    </span>
                    <p className="text-base leading-snug lg:text-lg lg:leading-snug">
                      <strong className="block text-balance text-[1.375rem] font-extrabold leading-[1.15] tracking-tight lg:text-[1.625rem] lg:leading-[1.15]">{c.fuerte}</strong> {c.texto}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="bg-secondary px-4 py-5 lg:px-6 lg:py-7">
              <h4 className="text-lg font-bold leading-tight lg:text-xl">{compra.titulo}</h4>
              <p className="mt-3 text-balance text-[1.75rem] font-extrabold leading-[1.1] tracking-[-.03em] lg:mt-4 lg:text-[2.625rem] lg:leading-[1.05]">{compra.fuerte}</p>
              <p className="mt-3 text-balance text-lg font-medium leading-snug lg:mt-5 lg:text-xl lg:leading-snug">{compra.texto}</p>
            </div>
          </div>
          <Mediciones mediciones={informe.mediciones} />
        </div>
        <p className="mt-2 text-sm leading-snug text-gray-600">{informe.rotulo}</p>

        <div data-despeja className="mt-6 grid items-center gap-x-8 gap-y-4 lg:grid-cols-[19rem_minmax(0,1fr)_auto]">
          <Image src={foto.src} alt={foto.alt} width={520} height={404} sizes="(min-width: 64rem) 304px, 92vw" className="h-[11.25rem] w-full object-cover object-top lg:h-[10.5rem]" />
          <div className="space-y-2 text-pretty text-base leading-snug lg:text-lg lg:leading-snug">
            <p className="text-lg font-extrabold leading-snug tracking-tight lg:text-xl">{informe.semana}</p>
            <ConLiga r={informe.idap} />
            <ConLiga r={informe.arco} />
          </div>
          <a
            href="#contacto"
            className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {informe.cotiza}
          </a>
        </div>
        {mostrarClientes && <Clientes titulo={informe.clientes} />}
      </div>
    </section>
  );
}
