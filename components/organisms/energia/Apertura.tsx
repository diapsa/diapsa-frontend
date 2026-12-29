import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceEnergia, Servicio } from "@/types/servicio";
import { Escribe } from "./controles";
import TuRecibo from "./TuRecibo";

/** Apertura: qué se lleva quien llega, y su propio recibo para probarlo. */
export default function Apertura({ service, energia }: { service: Servicio; energia: ServiceEnergia }) {
  const { breadcrumbs, cta } = service;
  const { apertura, mensaje, plantas, formulario } = energia;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 lg:grid lg:min-h-[min(100svh,47rem)] lg:grid-cols-[minmax(0,1fr)_34rem] lg:items-start lg:gap-10 lg:pb-5 lg:pt-36 xl:grid-cols-[minmax(0,1fr)_40rem]">
        <div className="lg:pt-10">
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
          <h1 className="mt-3 text-[clamp(2.6rem,13.4vw,3.9rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-4 lg:text-[clamp(3.6rem,5.75vw,5.25rem)]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-3 max-w-[31rem] text-balance text-[1.5rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">{apertura.frase}</p>
          <p className="mt-2 max-w-[31rem] text-balance text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.texto}</p>
          {cta && (
            <div className="mt-4 flex max-w-[31rem] flex-wrap gap-3 lg:mt-6">
              <a
                href="#contacto"
                className="inline-flex min-h-13 flex-1 items-center justify-center whitespace-nowrap rounded-xs bg-secondary px-4 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6"
              >
                {apertura.boton}
              </a>
              <Escribe
                base={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`}
                energia={{ mensaje, plantas, formulario }}
                general={cta.whatsappMessage}
                className="inline-flex min-h-13 items-center justify-center whitespace-pre rounded-xs border-2 border-white px-4 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-[22rem]:flex-1 sm:flex-1 sm:px-6"
              >
                <span className="max-sm:hidden">{apertura.whatsapp[0]} </span>
                {apertura.whatsapp[1]}
              </Escribe>
            </div>
          )}
        </div>
        <TuRecibo apertura={apertura} plantas={plantas} />
      </div>
    </header>
  );
}
