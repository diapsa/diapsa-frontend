import Image from "next/image";
import Link from "next/link";
import type { ServiceContinuo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";

/** Cuatro técnicas, una foto cada una y todas a la vez. El pie dice cuál se queda puesta y cuáles son medición a mano. */
export default function Campo({ campo: c, clientes }: { campo: ServiceContinuo["campo"]; clientes?: boolean }) {
  return (
    <section id="campo" aria-labelledby="ct-campo" className="w-full scroll-mt-16 bg-[#dfe9f0] py-8 text-primary lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ct-campo" titulo={c.titulo} resalte={c.resalte} />
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 max-lg:-mx-2 lg:mt-6 lg:grid-cols-4 lg:gap-x-5">
          {c.fotos.map((f) => (
            <li key={f.src}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xs bg-primary/10">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 80rem) 19rem, (min-width: 64rem) 24vw, 48vw" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-pretty text-[.9375rem] font-bold leading-tight lg:text-base lg:leading-tight">{f.pie}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-pretty text-lg leading-snug lg:mt-6 lg:text-xl lg:leading-snug">
          {c.idap.texto}{" "}
          <Link href={c.idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {c.idap.enlace}
          </Link>
          , {c.idap.fin}
        </p>
        {clientes && <Clientes titulo={c.clientes} />}
      </div>
    </section>
  );
}
