import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceCamaras, ServiceRiel, Servicio } from "@/types/servicio";
import EntreRondas from "./EntreRondas";

/**
 * Apertura
 * La ronda en un pasillo de tableros cerrados y, sobre el borde, la
 * temperatura que sigue subiendo cuando el termógrafo ya se fue, con la cámara
 * fija que la ve. Quien llega contesta qué le preocupa y cae en su equipo.
 * `riel` parte la opción de la banda en dos: sus poleas o toda.
 */
export default function Apertura({ service, apertura, riel }: { service: Servicio; apertura: ServiceCamaras["apertura"]; riel?: ServiceRiel["enApertura"] }) {
  const { breadcrumbs, cta, certificacion } = service;
  const opciones = apertura.opciones.flatMap((o) => (riel && o.href === "#equipo-banda" ? [{ ...o, texto: riel.poleas }, riel.toda] : [o]));
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-5 pt-32 sm:min-h-[46rem] sm:px-6 sm:pb-40 lg:min-h-[min(100svh,47rem)] lg:justify-center lg:pb-34 lg:pt-39">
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
        <h1 className="mt-3 max-w-[9em] text-[clamp(2.4rem,11.6vw,3.5rem)] font-extrabold uppercase leading-[.94] tracking-[-.03em] lg:mt-4 lg:text-[clamp(3.25rem,5vw,4.25rem)]">
          {apertura.titulo} <span className="text-secondary">{apertura.resalte}</span>
        </h1>
        <p className="mt-4 max-w-[27rem] text-xl font-semibold leading-snug lg:text-2xl lg:leading-snug">{apertura.frase}</p>
        {cta && (
          <div className="mt-6 flex max-w-[27rem] gap-3">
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
        <p className="mt-5 flex max-w-[27rem] flex-wrap lg:max-w-[40rem] items-baseline gap-x-3 gap-y-1 text-[.9375rem] sm:gap-x-4 sm:text-base">
          <span className="w-full">{apertura.pregunta}</span>
          {opciones.map((o) => (
            <a key={o.href} href={o.href} className="inline-block py-1 font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
              {o.texto}
            </a>
          ))}
        </p>
        {certificacion && <p className="mt-3 hidden text-base font-semibold xl:block">{certificacion}</p>}
      </div>

      {/* La foto: en celular va debajo del texto; en lo demás, al fondo a la derecha */}
      <div className="relative h-44 sm:absolute sm:inset-y-0 sm:left-auto sm:right-0 sm:h-auto sm:w-[68%]">
        <Image src={apertura.foto.src} alt={apertura.foto.alt} fill priority fetchPriority="high" sizes="(min-width: 64rem) 72vw, (min-width: 40rem) 137vw, 100vw" className="object-cover object-[50%_72%] sm:object-[0%_36%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary/0 via-30% to-transparent sm:bg-gradient-to-r sm:via-primary/45 sm:via-24% sm:to-transparent sm:to-55%" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-primary to-transparent sm:h-52 sm:via-primary/75 sm:via-45%" aria-hidden="true" />
      </div>
      <div className="absolute inset-x-0 top-0 hidden h-36 bg-gradient-to-b from-primary to-transparent lg:block" aria-hidden="true" />
      <EntreRondas trazo={apertura.trazo} />
    </header>
  );
}
