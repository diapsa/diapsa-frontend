import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceTermo, Servicio } from "@/types/servicio";
import PasaCamara from "./PasaCamara";

/** Apertura: la pregunta de quien tiene poco paro y una conexión real que no podía esperar. */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceTermo["apertura"] }) {
  const { breadcrumbs, cta } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto grid max-w-7xl px-5 pb-7 pt-30 sm:px-6 lg:min-h-[min(100svh,47rem)] lg:grid-cols-[minmax(0,1fr)_33rem] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-10 lg:pb-5 lg:pt-34 xl:grid-cols-[minmax(0,1fr)_38rem]">
        <div className="lg:row-start-2">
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
          <h1 className="mt-3 text-[clamp(2.4rem,12.4vw,3.9rem)] font-extrabold uppercase leading-none tracking-[-.045em] lg:mt-4 lg:text-[clamp(3.6rem,5.75vw,4.9rem)]">
            {apertura.titulo} <span className="block text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-3 text-[1.5rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[2.125rem] lg:leading-tight">
            {apertura.frase[0]} <span className="block">{apertura.frase[1]}</span>
          </p>
          <p className="mt-2 max-w-[31rem] text-balance text-lg leading-snug text-white/90 lg:text-xl lg:leading-snug">{apertura.texto}</p>
          {/* antes de la foto: en el celular se puede cotizar sin bajar */}
          {cta && (
            <div className="mt-4 flex max-w-[31rem] flex-wrap gap-3 lg:mt-6">
              <a
                href="#contacto"
                className="inline-flex min-h-13 flex-1 items-center justify-center whitespace-nowrap rounded-xs bg-secondary px-4 text-base font-bold text-primary sm:px-6 transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {apertura.boton}
              </a>
              <a
                href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(cta.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-13 items-center justify-center whitespace-pre rounded-xs border-2 border-white px-4 max-[22rem]:flex-1 sm:flex-1 sm:px-6 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="max-sm:hidden">{apertura.whatsapp[0]} </span>
                {apertura.whatsapp[1]}
              </a>
            </div>
          )}
        </div>
        <div className="max-lg:mt-5 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
          <PasaCamara apertura={apertura} />
        </div>
        <div className="mt-4 lg:row-start-3 lg:mt-5">
          <ul className="text-base font-semibold leading-snug">
            {apertura.datos.map((d) => (
              <li key={d} className="flex gap-2.5 py-0.5">
                <span className="mt-[.5em] h-1.5 w-1.5 shrink-0 bg-secondary" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
