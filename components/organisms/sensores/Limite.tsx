import Link from "next/link";
import type { ServiceSensores } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import MueveLimite from "./MueveLimite";

/** El límite: la misma semana, ahora con la perilla en la mano. Ningún límite parejo deja solo la falla. */
export default function Limite({ limite, equipo }: { limite: ServiceSensores["limite"]; equipo: string }) {
  const { norma, puente } = limite;
  return (
    <section id="limite" className="w-full scroll-mt-16 bg-white py-10 lg:pb-10 lg:pt-10" aria-labelledby="sv-limite">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:[&_h2>span]:whitespace-nowrap">
        <Titulo id="sv-limite" titulo={limite.titulo} resalte={limite.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{limite.texto}</p>
        <MueveLimite limite={limite} equipo={equipo} />
        <ul className="mt-5 grid gap-x-8 gap-y-3 border-t-2 border-primary pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {limite.ideas.map((i) => (
            <li key={i.pregunta} className="text-base leading-snug text-gray-700">
              <strong className="block text-lg font-extrabold leading-snug text-primary">{i.pregunta}</strong> {i.texto}
            </li>
          ))}
          <li className="text-base leading-snug text-gray-700">
            <strong className="block text-lg font-extrabold leading-snug text-primary">{norma.pregunta}</strong> {norma.texto}
          </li>
        </ul>
        {norma.enlace && (
          <p className="mt-3 text-base leading-snug">
            <Link href={norma.enlace.href} prefetch={false} className="font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
              {norma.enlace.texto}
            </Link>
          </p>
        )}
        <p className="mt-5 text-balance text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:mt-6 lg:text-[2rem] lg:leading-tight">
          <span className="text-primary/60">{puente.antes}</span> <span className="lg:whitespace-nowrap">{puente.fin}</span>
        </p>
      </div>
    </section>
  );
}
