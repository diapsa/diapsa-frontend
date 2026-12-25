import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import { mensajeWhatsApp } from "@/lib/servicio-por-ruta";

/**
 * HeroCondicion
 * Apertura de /servicios/monitoreo-condicion (2026-12-25). Sustituye al
 * encabezado general, que enseñaba una foto oscurecida y ningún botón: ahora
 * la foto de campo se ve completa y cotizar está a la vista desde el inicio.
 * La franja negra de arriba es la que ocupa el menú fijo.
 */

const RUTA = "/servicios/monitoreo-condicion";

const DATOS = [
  "Medimos con tus equipos en operación",
  "Analistas certificados ISO 18436-2 y 18436-7",
  "Cada hallazgo con su severidad y qué hacer",
];

export default function HeroCondicion({ migas }: { migas: { label: string; link: string }[] }) {
  const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp(RUTA) ?? "")}`;
  return (
    <header className="relative w-full border-b-2 border-secondary bg-white pt-[116px] lg:border-b-4 lg:pt-[131px]">
      <div className="absolute inset-x-0 top-0 h-[116px] bg-black lg:h-[131px]" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:py-12">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 text-xs text-tertiary sm:text-sm">
              {migas.map((m, i) => (
                <li key={m.link} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i === migas.length - 1 ? (
                    <span className="font-semibold text-primary">{m.label}</span>
                  ) : (
                    <Link href={m.link} prefetch={false} className="hover:text-primary hover:underline">
                      {m.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] text-primary sm:text-5xl xl:text-6xl">
            Monitoreo de Condición
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-tertiary lg:text-xl">
            Conoce el estado real de tus equipos y programa la reparación antes del paro.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="#contacto"
              className="inline-flex items-center justify-center rounded-xs bg-secondary px-7 py-3.5 font-bold text-primary shadow-md transition-colors hover:bg-primary hover:text-white"
            >
              Cotizar mi ruta
            </a>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xs border-2 border-primary px-7 py-3 font-bold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              Escribir por WhatsApp
            </a>
          </div>
          <ul className="mt-7 flex flex-col gap-2.5">
            {DATOS.map((d) => (
              <li key={d} className="flex items-start gap-2.5 font-semibold leading-snug text-primary">
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {d}
              </li>
            ))}
          </ul>
        </div>

        {/* Tres fotos nuestras: vibraciones, termografía y ultrasonido */}
        <div className="grid grid-cols-3 grid-rows-[auto_auto] gap-2 sm:gap-3">
          <div className="relative col-span-3 aspect-[16/10] overflow-hidden rounded-lg">
            <Image
              src="/images/gallery/campo/vibracion-motor-bomba-ruta.webp"
              alt="Analista de DIAPSA midiendo la vibración de un motor en operación"
              fill
              priority
              sizes="(min-width: 1280px) 590px, (min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
          </div>
          {[
            { src: "/images/servicios/diagnostico-integral/termograma-motor.webp", alt: "Termograma de un motor con el punto caliente marcado" },
            { src: "/images/servicios/analisis-de-ultrasonido/acustica-en-planta.webp", alt: "Analista de DIAPSA con una cámara acústica en planta" },
            { src: "/images/servicios/analisis-de-aceite/muestreo-motor-azul.webp", alt: "Analista de DIAPSA tomando una muestra de aceite" },
          ].map((f) => (
            <div key={f.src} className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 16vw, 33vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
