import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceVibraciones, Servicio } from "@/types/servicio";
import { EscenaCaso } from "./caso";
import Decide from "./Decide";

/**
 * Apertura
 * Un motor suena raro y el nuevo ya está en su tarima. Quien llega decide; su
 * respuesta vuelve en el desenlace.
 */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceVibraciones["apertura"] }) {
  const { breadcrumbs, cta, certificacion } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 lg:grid lg:min-h-[min(100svh,47rem)] lg:grid-cols-[minmax(0,1fr)_30rem] lg:items-center lg:gap-8 lg:pb-4 lg:pt-34 xl:grid-cols-[minmax(0,1fr)_35rem]">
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
          <h1 className="mt-3 text-[clamp(2.1rem,11.1vw,3.4rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-4 lg:text-[clamp(3.1rem,5.3vw,4.75rem)]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">{apertura.frase}</p>
          <p className="mt-2 max-w-[31rem] text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          {cta && (
            <div className="mt-5 flex max-w-[27rem] gap-3">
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
          <p className="mt-4 text-sm font-semibold leading-snug lg:mt-5 lg:text-base">{certificacion}</p>
        </div>
        <Decide apertura={apertura}>
          <EscenaCaso titulo={apertura.alt} />
        </Decide>
      </div>
    </header>
  );
}
