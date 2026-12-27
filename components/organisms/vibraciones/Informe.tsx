import Link from "next/link";
import type { ServiceVibraciones } from "@/types/servicio";
import { CIFRAS } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import HojaAbierta from "./HojaAbierta";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark";

/** Lo que se recibe, cuándo llega y dónde se queda. */
export default function Informe({ informe }: { informe: ServiceVibraciones["informe"] }) {
  const { pie } = informe;
  return (
    <section id="informe" className="w-full scroll-mt-16 bg-[#e8f1f8] py-10 text-primary lg:py-8 [&_h2]:text-balance" aria-labelledby="vb-informe">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-informe" titulo={informe.titulo} resalte={informe.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{informe.texto}</p>
        <HojaAbierta informe={informe} />
        <div className="mt-3 flex justify-between gap-x-8 gap-y-1 max-lg:flex-col">
          <p className="text-sm leading-snug text-gray-600">{informe.rotulo}</p>
          <Link href="/casos-exito" prefetch={false} className={`self-start text-base max-lg:py-1.5 ${LIGA}`}>
            Ver casos de éxito
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-x-10 gap-y-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-base leading-snug">
            <strong className="block font-extrabold">{pie.fuerte}</strong> {pie.texto}{" "}
            <Link href={pie.enlace.href} prefetch={false} className={`inline-block ${LIGA}`}>
              {pie.enlace.texto}
            </Link>
          </p>
          <dl className="flex justify-between gap-x-4 lg:justify-start lg:gap-x-8">
            {CIFRAS.map(([valor, texto]) => (
              <div key={texto} className="flex flex-col-reverse justify-end lg:flex-row-reverse lg:items-center lg:gap-3">
                <dt className="mt-1 max-w-[6rem] text-sm leading-tight lg:mt-0 lg:text-base lg:leading-tight">{texto}</dt>
                <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight lg:text-[2.25rem]">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
