import Image from "next/image";
import Link from "next/link";
import type { Servicio, ServiceContinuo } from "@/types/servicio";
import { SITE_CONFIG } from "@/lib/constants";

const CARPETA = "/images/servicios/monitoreo-continuo";

/** La misma bomba, todos los días del mes: uno con la ruta y los demás a oscuras. */
export default function Apertura({ service, apertura: a }: { service: Servicio; apertura: ServiceContinuo["apertura"] }) {
  const boton = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none";
  const rotulo = "absolute whitespace-nowrap px-3 py-2 text-base font-bold leading-none lg:px-4 lg:py-2.5 lg:text-lg lg:leading-none";
  const migas = service.breadcrumbs;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-5 pt-30 sm:px-6 md:pt-34 lg:grid lg:grid-cols-[minmax(0,1fr)_29rem] lg:items-center lg:gap-8 lg:pb-8 lg:pt-36 xl:grid-cols-[minmax(0,1fr)_40rem]">
        <div className="relative z-10">
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {migas.map((m, i) => (
                <li key={m.link} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i < migas.length - 1 ? (
                    <Link href={m.link} prefetch={false} className="transition-colors hover:text-secondary">
                      {m.label}
                    </Link>
                  ) : (
                    <span aria-current="page">{m.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 text-[clamp(2.2rem,11.4vw,4rem)] font-extrabold uppercase leading-[.95] tracking-[-.045em] lg:mt-5 lg:text-[clamp(2.8rem,4.9vw,4.25rem)] lg:leading-[.94]">
            {a.titulo} <span className="block text-secondary">{a.resalte}</span>
          </h1>
          <p className="mt-3 text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">
            {a.frase.map((f) => (
              <span key={f} className="block">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[31rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{a.apoyo}</p>
          <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-7">
            <a href="#contacto" className={`${boton} bg-secondary text-primary hover:bg-white`}>
              {a.botones[0]}
            </a>
            <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(service.cta?.whatsappMessage ?? "")}`} target="_blank" rel="noopener noreferrer" className={`${boton} border-2 border-white hover:bg-white hover:text-primary`}>
              {a.botones[1]}
            </a>
          </div>
        </div>
        <div data-despeja className="max-lg:-mx-5 max-lg:mt-4 sm:max-lg:mx-auto sm:max-lg:max-w-[40rem]">
          <div className="relative aspect-[16/10] lg:aspect-[4/3]">
            <Image src={`${CARPETA}/dias-sin-ruta-celular.webp`} alt={a.alt} fill priority fetchPriority="high" sizes="(min-width: 64rem) 1px, 100vw" className="object-cover lg:hidden" />
            <Image src={`${CARPETA}/dias-sin-ruta.webp`} alt={a.alt} fill priority sizes="(min-width: 80rem) 40rem, (min-width: 64rem) 29rem, 1px" className="object-cover max-lg:hidden" />
            <p className={`${rotulo} bottom-[1%] left-5 bg-secondary text-primary lg:bottom-[5%] lg:left-[5%]`}>{a.dia}</p>
            <p className={`${rotulo} bottom-[1%] right-5 border-2 border-white/80 bg-primary text-white lg:bottom-auto lg:right-0 lg:top-[62%]`}>{a.otros}</p>
          </div>
          <p className="mt-2 text-right text-sm leading-none text-white/90 max-lg:px-5">{a.rotulo}</p>
        </div>
      </div>
    </header>
  );
}
