import Image from "next/image";
import Link from "next/link";
import datos from "@/data/diapsa-start.json";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";

/** El caso real, en dos líneas, y quién ya mide. */
export default function CasoReal() {
  const { caso: c } = datos;
  return (
    <section id="caso" aria-labelledby="st-caso" className="w-full scroll-mt-16 bg-[#dfe9f0] pb-8 pt-9 text-primary lg:pb-9 lg:pt-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:grid lg:grid-cols-[30rem_minmax(0,1fr)] lg:items-center lg:gap-12">
          <div className="relative aspect-[4/3] max-lg:-mx-5 sm:max-lg:mx-0">
            <Image src={c.foto.src} alt={c.foto.alt} fill sizes="(min-width: 64rem) 30rem, 100vw" className="object-cover" />
          </div>
          <div className="max-lg:mt-5">
            <p className="text-lg font-bold leading-tight">{c.antetitulo}</p>
            <div className="mt-1.5">
              <Titulo id="st-caso" titulo={c.titulo} resalte={c.resalte.replaceAll(" ", "\u00a0")} />
            </div>
            {c.texto.map((t) => (
              <p key={t} className="mt-3 max-w-[36rem] text-pretty text-lg leading-snug lg:mt-4 lg:text-xl lg:leading-snug">
                {t}
              </p>
            ))}
            <Link href={c.href} prefetch={false} className="mt-3 inline-flex min-h-11 items-center text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mt-4">
              {c.enlace}
            </Link>
          </div>
        </div>
        <Clientes titulo={c.clientes} />
      </div>
    </section>
  );
}
