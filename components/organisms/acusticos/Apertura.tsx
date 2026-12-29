import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceAcusticos, Servicio } from "@/types/servicio";
import Planta from "./Planta";
import Respaldo from "./Respaldo";

/** Apertura: toda la planta cuelga de un transformador. La primera pregunta dice si vale la pena seguir. */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceAcusticos["apertura"] }) {
  const { breadcrumbs, cta } = service;
  const { respaldo } = apertura;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto grid max-w-7xl px-5 pb-6 pt-30 sm:px-6 lg:grid-cols-[minmax(0,1fr)_35rem] lg:items-center lg:gap-x-10 lg:pb-4 lg:pt-37 xl:grid-cols-[minmax(0,1fr)_38rem]">
        <div className="lg:pb-6">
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
          <h1 className="mt-3 text-[clamp(2.4rem,14.2vw,4.4rem)] font-extrabold uppercase leading-[.95] tracking-[-.045em] lg:mt-4 lg:text-[clamp(3.6rem,6.2vw,5.4rem)]">
            {apertura.titulo} <span className="block text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-3 text-balance text-[min(1.4rem,5.4vw)] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.9rem] lg:leading-tight">
            {apertura.frase[0]} <span className="block">{apertura.frase[1]}</span>
          </p>
          <p className="mt-2 max-w-[30rem] text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.texto}</p>
          <div data-despeja className="mt-4 lg:mt-7">
            {cta && (
              <div className="flex max-w-[26rem] gap-3">
                <a
                  href="#contacto"
                  className="inline-flex min-h-13 flex-1 items-center justify-center whitespace-nowrap rounded-xs bg-secondary px-6 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {apertura.boton}
                </a>
                <a
                  href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(cta.whatsappMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-13 flex-1 items-center justify-center whitespace-nowrap rounded-xs border-2 border-white px-6 text-base font-bold transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {apertura.whatsapp}
                </a>
              </div>
            )}
          </div>
        </div>
        <div className="max-lg:mt-7">
          <Respaldo textos={respaldo} dibujo={<Planta titulo={respaldo.alt} lugar={respaldo.lugar} rotulo={respaldo.rotulo} />} />
        </div>
      </div>
    </header>
  );
}
