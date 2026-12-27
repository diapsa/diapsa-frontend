import Image from "next/image";
import Link from "next/link";
import type { ServiceEnergia } from "@/types/servicio";
import { CON_LOGO } from "../balanceo/Prueba";
import css from "./energia.module.css";

const LIGA = "inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** El estudio que se aprovecha en la misma visita, dónde se mide, qué se encuentra y quién ya lo hace. */
export default function Pie({ pie, mostrarClientes }: { pie: ServiceEnergia["pie"]; mostrarClientes?: boolean }) {
  const { arco, dudas } = pie;
  return (
    <section className="w-full bg-white py-6 text-primary lg:py-6" aria-labelledby="en-arco">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="items-center gap-x-12 lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
          <h2 id="en-arco" className="text-[1.5rem] font-extrabold leading-tight tracking-tight lg:text-[2.25rem] lg:leading-tight">
            {arco.titulo} <span className="whitespace-nowrap">{arco.resalte}</span>
          </h2>
          <p className="mt-1 text-base leading-snug lg:mt-0 lg:text-lg">
            {arco.texto}{" "}
            <Link href={arco.enlace.href} prefetch={false} className={LIGA}>
              {arco.enlace.texto}
            </Link>
          </p>
        </div>
        <div className="mt-4 grid gap-x-10 text-base leading-snug lg:grid-cols-[6fr_6fr_4fr] lg:border-t-2 lg:border-primary lg:pt-4">
          {dudas.map((d) =>
            d.enlace ? (
              <p key={d.pregunta} className="border-t border-primary/20 py-3 lg:border-0 lg:py-0">
                <strong className="block text-lg font-extrabold leading-tight tracking-tight lg:mb-1">{d.pregunta}</strong> {d.texto}{" "}
                <Link href={d.enlace.href} prefetch={false} className={LIGA}>
                  {d.enlace.texto}
                </Link>
              </p>
            ) : (
              /* en celular la lista se pliega; siempre está en el HTML */
              <details key={d.pregunta} className={`${css.pliega} group border-t border-primary/20 lg:border-0`}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-lg font-extrabold leading-tight tracking-tight focus-visible:outline-3 focus-visible:outline-primary lg:mb-1 lg:min-h-0 [&::-webkit-details-marker]:hidden">
                  {d.pregunta}
                  <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 lg:hidden" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="max-lg:pb-3">{d.texto}</p>
              </details>
            ),
          )}
        </div>
        {mostrarClientes && (
          <div className="items-center gap-x-10 border-t border-primary/20 pt-3 lg:mt-4 lg:grid lg:grid-cols-[9.5rem_minmax(0,1fr)] lg:pt-4">
            <p className="text-base font-bold leading-tight lg:text-lg lg:leading-tight">Plantas que ya miden con nosotros</p>
            <ul tabIndex={0} aria-label="Plantas que ya miden con nosotros" className="mt-3 grid items-center gap-y-3 lg:mt-0 max-lg:-mx-5 max-lg:auto-cols-[5.5rem] max-lg:grid-flow-col max-lg:grid-rows-2 max-lg:gap-x-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-3 focus-visible:outline-3 focus-visible:outline-primary lg:grid-cols-9 lg:gap-x-6">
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
