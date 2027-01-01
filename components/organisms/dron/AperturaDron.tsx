import Link from "next/link";
import FotoApertura from "@/components/atoms/FotoApertura";
import ClipDron from "./ClipDron";
import { SITE_CONFIG } from "@/lib/constants";
import type { Servicio, ServiceDron } from "@/types/servicio";

/**
 * AperturaDron
 * El mismo equipo visto dos veces: la foto que tomó el dron, a todo lo ancho,
 * y el despegue grabado desde el piso. El cielo de la foto deja el lugar del
 * título; el velo azul solo está para que se lea. En computadora la apertura no
 * llena la pantalla, para que se asome la primera imagen térmica.
 */
export default function AperturaDron({ service, apertura }: { service: Servicio; apertura: ServiceDron["apertura"] }) {
  const { header, breadcrumbs, cta, certificacion } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <FotoApertura
        src={apertura.foto.src}
        celular="/images/servicios/termografia-con-drones/campo/equipo-alto-celular.webp"
        alt={apertura.foto.alt}
        sizes="(min-width: 64rem) 100vw, 150vw"
        className="object-cover object-[33%_50%] lg:object-[50%_35%]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-primary via-primary/80 via-45% to-primary/10 to-75% lg:bg-gradient-to-r lg:from-primary/95 lg:via-primary/60 lg:via-35% lg:to-transparent lg:to-65%"
        aria-hidden="true"
      />
      {/* El renglón de la dirección, arriba del menú, se lee sobre el cielo claro */}
      <div className="absolute inset-x-0 top-0 hidden h-36 bg-gradient-to-b from-primary to-transparent lg:block" aria-hidden="true" />

      <div className="relative mx-auto flex max-w-7xl flex-col px-5 pb-5 pt-32 sm:px-6 lg:min-h-[min(calc(100svh-9rem),50rem)] lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pb-8 lg:pt-39">
        <div className="max-w-[36rem]">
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
          <h1 className="mt-3 text-[clamp(2.4rem,11.2vw,3.5rem)] font-extrabold uppercase leading-[.94] tracking-[-.03em] lg:mt-5 lg:text-[clamp(3.75rem,5.4vw,5.25rem)]">
            {header.title.replace(/ con drones$/i, "")} <span className="block text-secondary">con drones</span>
          </h1>
          <p className="mt-4 max-w-[27rem] text-lg leading-snug lg:mt-5 lg:text-[1.375rem]">{apertura.frase}</p>
          {cta && (
            <div className="mt-5 flex gap-3 lg:mt-7">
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
          {certificacion && <p className="mt-4 hidden text-base font-semibold lg:block">{certificacion}</p>}
        </div>

        <div className="mt-5 flex flex-row-reverse items-start justify-between gap-4 lg:mt-0 lg:block">
          <p className="max-w-[8.5rem] bg-primary px-3 py-2 text-sm font-semibold leading-snug lg:absolute lg:bottom-0 lg:left-6 lg:max-w-none lg:text-base">
            {apertura.rotuloFoto}
          </p>
          <figure className="w-[42%] max-w-[12rem] shrink-0 bg-white p-1.5 shadow-[0_24px_60px_-12px_rgba(0,14,24,.75)] lg:w-[min(18.25rem,30svh)] lg:max-w-none lg:p-2">
            <div className="relative aspect-[400/712] overflow-hidden">
              <ClipDron clip={apertura.clip} sizes="(min-width: 64rem) 292px, 42vw" prioridad />
            </div>
            <figcaption className="px-1 pt-1.5 text-sm font-semibold leading-snug text-primary lg:pt-2 lg:text-base">
              {apertura.clip.pie}
            </figcaption>
          </figure>
        </div>
      </div>
    </header>
  );
}
