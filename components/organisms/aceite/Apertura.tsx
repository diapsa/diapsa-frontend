import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceAceite, Servicio } from "@/types/servicio";
import css from "./aceite.module.css";

/** La etiqueta de cartón con su cordón. La misma que después cuelga del frasco con la respuesta. */
function Etiqueta({ dice: [arriba, abajo], sigue }: { dice: [string, string]; sigue: string }) {
  return (
    <div className={`${css.etiqueta} absolute bottom-4 left-10 z-10 w-[15.25rem] text-primary drop-shadow-[0_8px_18px_rgb(0_20_34/.5)] sm:left-8 lg:-left-6 lg:bottom-7 lg:w-[18.5rem] xl:-left-12 xl:w-[21.5rem]`}>
      <div className="bg-white pb-1 pl-10 pr-3 pt-2.5 [clip-path:polygon(1.1rem_0,100%_0,100%_100%,1.1rem_100%,0_calc(100%-1.1rem),0_1.1rem)] lg:pb-2 lg:pl-14 lg:pr-5 lg:pt-4">
        <p className="text-base font-extrabold leading-tight tracking-tight lg:text-[1.1875rem] xl:text-[1.4375rem] xl:leading-[1.15]">
          {arriba} <span className="block text-secondary-dark">{abajo}</span>
        </p>
        <a href="#frasco" className="inline-flex min-h-11 items-center text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:text-lg">
          {sigue}
        </a>
      </div>
      {/* el ojal y su cordón, que sale por la orilla */}
      <svg viewBox="0 0 90 96" className="pointer-events-none absolute left-[-2.3rem] top-1/2 h-[4.5rem] w-[4.2rem] -translate-y-[70%] lg:left-[-3.1rem] lg:h-24 lg:w-[5.6rem]" fill="none" aria-hidden="true">
        <circle cx="74" cy="67" r="8" fill="#dbe6ed" stroke="var(--primary)" strokeWidth="4" />
        <path d="M74 67C48 74 14 62 10 36C7 14 30 4 40 20C49 35 52 56 74 67" stroke="var(--secondary)" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** Ya tocan las horas y el aceite va para la cubeta. Antes de tirarlo, la pregunta. */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceAceite["apertura"] }) {
  const { breadcrumbs, cta } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pt-30 sm:px-6 md:pt-34 lg:grid lg:min-h-[38.75rem] lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-center lg:gap-20 lg:pb-7 lg:pt-38 xl:grid-cols-[minmax(0,1fr)_35rem]">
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
          <h1 className="mt-3 text-[clamp(2.6rem,14.6vw,4.4rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-5 lg:text-[clamp(3.6rem,6.2vw,5.375rem)] lg:leading-[.96]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">{apertura.frase}</p>
          <p className="mt-2 max-w-[34rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          {cta && (
            <div className="mt-5 flex max-w-[27rem] gap-3 lg:mt-7">
              <a
                href="#contacto"
                className="inline-flex min-h-13 flex-1 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none"
              >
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
          <Image
            src={apertura.foto.src}
            alt={apertura.foto.alt}
            width={700}
            height={648}
            priority
            fetchPriority="high"
            sizes="(min-width: 80rem) 560px, (min-width: 64rem) 432px, 100vw"
            className="h-72 w-full object-cover object-bottom sm:max-lg:h-[30rem] lg:h-[27.5rem] lg:object-[50%_55%]"
          />
          <Etiqueta dice={apertura.etiqueta} sigue={apertura.sigue} />
        </div>
      </div>
    </header>
  );
}
