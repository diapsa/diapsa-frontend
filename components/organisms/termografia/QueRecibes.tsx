import Image from "next/image";
import Link from "next/link";
import type { ServiceTermo } from "@/types/servicio";
import { CIFRAS, CON_LOGO } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import HojaInforme from "./HojaInforme";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Qué recibe, para qué le sirve ante quien se lo pide y quién ya lo hace. */
export default function QueRecibes({ informe, mostrarClientes }: { informe: ServiceTermo["informe"]; mostrarClientes?: boolean }) {
  const { normas, curso } = informe;
  return (
    <section id="informe" className="w-full scroll-mt-16 bg-white pb-7 pt-9 lg:pb-5 text-primary lg:pt-9 [&_h2]:text-balance" aria-labelledby="tm-informe-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-informe-t" titulo={informe.titulo} resalte={informe.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{informe.texto}</p>
        <div className="mt-5 lg:mt-4">
          <HojaInforme informe={informe} />
        </div>
        <p className="mt-2 text-sm leading-snug text-gray-600">{informe.rotulo}</p>

        <ul className="mt-5 grid gap-x-8 lg:mt-4 gap-y-2 border-t-2 border-primary pt-4 lg:grid-cols-3">
          {informe.datos.map((d) => (
            <li key={d.fuerte} className="text-base leading-snug lg:text-lg lg:leading-snug">
              <strong className="block text-xl font-extrabold leading-tight tracking-tight lg:text-[1.75rem] lg:leading-tight">
                {d.href ? (
                  <Link href={d.href} prefetch={false} className="underline decoration-secondary decoration-4 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    {d.fuerte}
                  </Link>
                ) : (
                  d.fuerte
                )}
              </strong>{" "}
              {d.texto}
            </li>
          ))}
        </ul>

        <div data-despeja className="mt-5 gap-x-8 border-t border-primary/20 pt-4 lg:mt-4 lg:grid lg:grid-cols-3">
          <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:max-w-[16rem] lg:text-[1.5rem] lg:leading-tight">{normas.titulo}</h3>
          {normas.textos.map((n) => (
            <p key={n} className="mt-2 text-base leading-snug lg:mt-0.5">{n}</p>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-x-4 lg:mt-4 gap-y-4 border-t border-primary/20 pt-4 lg:grid-cols-[auto_auto_auto_minmax(0,1fr)] lg:items-center lg:gap-x-9">
          {CIFRAS.map(([n, que]) => (
            <p key={que} className="text-sm font-semibold leading-tight lg:max-w-32 lg:text-base lg:leading-tight">
              <strong className="block text-[1.5rem] font-extrabold leading-none tracking-[-.04em] lg:text-[2.25rem]">{n}</strong> {que}
            </p>
          ))}
          <div className="text-base leading-snug max-lg:col-span-3 lg:border-l lg:border-primary/20 lg:pl-9">
            <p className="font-bold">{informe.respaldo.join(". ")}.</p>
            <p className="mt-1">
              {curso.pregunta}{" "}
              {curso.enlace && (
                <Link href={curso.enlace.href} prefetch={false} className={`${LIGA} inline-block`}>
                  {curso.enlace.texto}
                </Link>
              )}
            </p>
          </div>
        </div>

        {mostrarClientes && (
          <div className="mt-5 items-center gap-x-10 border-t lg:mt-4 border-primary/20 pt-4 lg:grid lg:grid-cols-[9.5rem_minmax(0,1fr)]">
            <p className="text-base font-bold leading-tight lg:text-lg lg:leading-tight">Plantas que ya miden con nosotros</p>
            <ul tabIndex={0} aria-label="Plantas que ya miden con nosotros" className="mt-3 grid items-center gap-y-3 focus-visible:outline-3 focus-visible:outline-primary max-lg:-mx-5 max-lg:auto-cols-[5.5rem] max-lg:grid-flow-col max-lg:grid-rows-2 max-lg:gap-x-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-3 lg:mt-0 lg:grid-cols-9 lg:gap-x-6">
              {CON_LOGO.map((c) => (
                <li key={c.name} className="flex justify-center">
                  <Image src={c.logo} alt={c.name} width={120} height={40} className="h-8 w-auto max-w-full object-contain opacity-60 brightness-0 lg:h-9" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
