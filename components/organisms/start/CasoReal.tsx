import Image from "next/image";
import Link from "next/link";
import datos from "@/data/diapsa-start.json";
import Titulo from "../balanceo/Titulo";
import Clientes from "../termografia/Clientes";

const { caso: c } = datos;

const Lado = ({ nombre, puntos, hecho }: { nombre: string; puntos: string[]; hecho?: boolean }) => (
  <div>
    <h3 className={`border-b-4 pb-2 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight ${hecho ? "border-secondary text-secondary" : "border-white/40"}`}>{nombre}</h3>
    <ul>
      {puntos.map((t) => (
        <li key={t} className="flex gap-3 border-b border-white/25 py-2.5 text-lg leading-snug sm:min-h-18 sm:items-center lg:min-h-20 lg:text-xl lg:leading-snug">
          {hecho && (
            <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-secondary" aria-hidden="true">
              <path d="M4 12.8l5.4 5.4L20.4 6.4" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <span className="text-balance">{t}</span>
        </li>
      ))}
    </ul>
  </div>
);

/** El caso real: cómo estaba la planta, qué se hizo con START y quién más mide. */
export default function CasoReal() {
  return (
    <section id="caso" aria-labelledby="st-caso" className="w-full scroll-mt-16 bg-primary text-white">
      <div className="lg:grid lg:min-h-[33rem] lg:grid-cols-[minmax(0,47fr)_minmax(0,53fr)]">
        <div className="relative max-lg:aspect-[4/3] sm:max-lg:aspect-[16/9]">
          <Image src={c.foto.src} alt={c.foto.alt} fill sizes="(min-width: 64rem) 47vw, 100vw" className="object-cover object-[45%_40%]" />
        </div>
        <div className="flex flex-col justify-center px-5 py-8 sm:px-6 lg:py-10 lg:pl-12 lg:pr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] [&_h2>span]:inline-block">
          <p className="mb-2 text-lg font-bold leading-tight">{c.antetitulo}</p>
          <Titulo id="st-caso" titulo={c.titulo} resalte={c.resalte} claro />
          <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-8 lg:mt-7">
            <Lado {...c.antes} />
            <Lado {...c.despues} hecho />
          </div>
          <Link href={c.href} prefetch={false} className="mt-4 inline-flex min-h-11 items-center self-start text-lg font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary">
            {c.enlace}
          </Link>
        </div>
      </div>
      <div className="bg-[#dfe9f0] text-primary">
        <div className="mx-auto max-w-7xl px-5 pb-3 pt-6 sm:px-6 lg:py-7 [&>div]:mt-0 [&>div]:border-0 [&>div]:pt-0">
          <Clientes titulo={c.clientes} />
        </div>
      </div>
    </section>
  );
}
