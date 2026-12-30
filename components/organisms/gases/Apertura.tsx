import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceGases, Servicio } from "@/types/servicio";
import { Cerrado } from "./Escena";
import Hojas from "./Hojas";

/** El tanque cerrado, impecable por fuera, y un calendario que solo sabe cómo estaba en julio. */
export default function Apertura({ service, gases }: { service: Servicio; gases: ServiceGases }) {
  const { breadcrumbs, cta } = service;
  const { apertura, calendario } = gases;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 md:pt-34 lg:grid lg:min-h-[38.75rem] lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-center lg:gap-12 lg:pb-7 lg:pt-36 xl:grid-cols-[minmax(0,1fr)_35rem]">
        <div className="relative z-10">
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {breadcrumbs.map((b, i) => (
                <li key={b.link} className={`flex gap-x-2 ${i === breadcrumbs.length - 1 ? "max-sm:sr-only" : ""}`}>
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
          <h1 className="mt-3 text-balance text-[clamp(1.75rem,9.7vw,4.2rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-5 lg:text-[clamp(2.8rem,4.5vw,4rem)] lg:leading-[.96]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-3 text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">
            {apertura.frase.split(/(?<=\.) /).map((f) => (
              <span key={f} className="block">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[31rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          {cta && (
            <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-7">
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
        <div data-despeja className="mx-auto w-full max-w-[35rem] max-lg:mt-5">
          <Cerrado alt={apertura.alt} className="w-full" />
          <div className="-mt-[24%] lg:-mt-[27%]">
            <Hojas meses={calendario.meses.slice(0, 4).map(({ nombre, corto }) => ({ nombre, corto }))} hojas={apertura.hojas} />
          </div>
        </div>
      </div>
    </header>
  );
}
