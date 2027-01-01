import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceIntegral, Servicio } from "@/types/servicio";
import Papeles from "./Papeles";

/** Cuatro reportes de la misma máquina que no coinciden, encima de la foto. */
export default function Apertura({ service, integral }: { service: Servicio; integral: ServiceIntegral }) {
  const { breadcrumbs, cta } = service;
  const { apertura, juego } = integral;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-7 pt-30 sm:px-6 md:pt-34 lg:grid lg:min-h-[38.75rem] lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-center lg:gap-14 lg:pb-9 lg:pt-38 xl:grid-cols-[minmax(0,1fr)_35rem]">
        <div className="relative z-10">
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {breadcrumbs.map((b, i) => (
                <li key={b.link} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i === breadcrumbs.length - 1 ? (
                    <span aria-current="page">{b.label}</span>
                  ) : (
                    <Link href={b.link} prefetch={false} className="transition-colors hover:text-secondary">
                      {b.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 text-[clamp(1.9rem,10.6vw,4.4rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-5 lg:text-[clamp(3rem,4.7vw,4.125rem)] lg:leading-[.96]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">
            {apertura.frase.split(/(?<=\.) /).map((f) => (
              <span key={f} className="inline-block">
                {f}&nbsp;
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[31rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          {cta && (
            <div className="mt-5 flex max-w-[27rem] gap-3 lg:mt-7">
              <a href="#contacto" className="inline-flex min-h-13 flex-1 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none">
                Cotizar
              </a>
              <a
                href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(cta.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-13 flex-1 items-center justify-center rounded-xs border-2 border-white px-7 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none"
              >
                WhatsApp
              </a>
            </div>
          )}
        </div>
        <div data-despeja className="relative max-lg:-mx-5 max-lg:mt-6 sm:max-lg:-mx-6">
          <Image src={apertura.foto.src} alt={apertura.foto.alt} width={1600} height={1200} priority fetchPriority="high" sizes="(min-width: 80rem) 560px, (min-width: 64rem) 432px, 100vw" className="h-[14.375rem] w-full object-cover object-[40%_35%] sm:max-lg:h-[26rem] lg:h-[23.5rem] lg:object-[50%_30%]" />
          <Papeles m={juego.maquinas[0]} papeles={apertura.papeles} juego={{ estados: juego.estados, tecnicas: juego.tecnicas }} />
        </div>
      </div>
    </header>
  );
}
