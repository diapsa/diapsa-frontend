import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceTierras, Servicio } from "@/types/servicio";
import QuitaLaTapa from "./QuitaLaTapa";
import { DibujoDosRegistros, TAPAS } from "./registros";

/**
 * Apertura
 * Dos registros iguales por fuera, sobre la misma línea de terreno. Quien
 * llega les quita la tapa y descubre que lo que falla está enterrado.
 */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceTierras["apertura"] }) {
  const { breadcrumbs, cta, certificacion } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 lg:grid lg:min-h-[min(100svh,47rem)] lg:grid-cols-[minmax(0,1fr)_34rem] xl:grid-cols-[minmax(0,1fr)_40rem] lg:items-center lg:gap-8 lg:pb-4 lg:pt-34">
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
          <h1 className="mt-3 text-[clamp(2.75rem,14vw,3.75rem)] font-extrabold uppercase leading-none tracking-[-.03em] lg:mt-4 lg:text-[clamp(4rem,6.6vw,5.5rem)]">
            {apertura.titulo} <span className="block text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-4 max-w-[27rem] text-lg font-semibold leading-snug sm:text-xl sm:leading-snug lg:mt-5 lg:text-[1.375rem] lg:leading-snug">{apertura.frase}</p>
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
          <p className="mt-3 text-sm font-semibold leading-snug lg:mt-5 lg:text-base">
            {certificacion}{" "}
            <a href={apertura.enlace.href} className="whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
              {apertura.enlace.texto}
            </a>
          </p>
        </div>
        <QuitaLaTapa apertura={apertura} tapas={TAPAS}>
          <DibujoDosRegistros a={apertura.a} b={apertura.b} hastaAqui={apertura.hastaAqui} />
        </QuitaLaTapa>
      </div>
    </header>
  );
}
