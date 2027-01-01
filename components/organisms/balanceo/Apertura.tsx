import Link from "next/link";
import FotoApertura from "@/components/atoms/FotoApertura";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceBalanceo, Servicio } from "@/types/servicio";
import css from "./balanceo.module.css";

/** Una vibración pareja, más larga que la pantalla para que pueda correr. */
const ONDA = `M0 40${Array.from({ length: 36 }, (_, k) => `q15 ${k % 2 ? -46 : -72} 30 0q15 ${k % 2 ? 42 : 66} 30 0`).join("")}`;

/**
 * Apertura
 * Un analista midiendo un motor que trabaja, y sobre el borde el trazo de lo
 * que mide. Ese mismo trazo sale plano al final, en la ficha de resultado.
 */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: ServiceBalanceo["apertura"] }) {
  const { breadcrumbs, cta, certificacion } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <FotoApertura src={apertura.foto.src} celular="/images/servicios/alineacion-balanceo/apertura-celular.webp" alt={apertura.foto.alt} sizes="(min-width: 64rem) 100vw, 170vw" className="object-cover object-[78%_50%] lg:object-[50%_30%]" />
      <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary/85 via-45% to-primary/5 to-80% lg:bg-gradient-to-r lg:from-primary lg:via-primary/75 lg:via-32% lg:to-transparent lg:to-62%" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 hidden h-36 bg-gradient-to-b from-primary to-transparent lg:block" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-[40rem] max-w-7xl flex-col px-5 pb-28 pt-32 sm:px-6 lg:min-h-[min(calc(100svh-6rem),44rem)] lg:justify-center lg:pb-24 lg:pt-39">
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
        <h1 className="mt-3 text-[clamp(2.4rem,11.6vw,3.5rem)] font-extrabold uppercase leading-[.94] tracking-[-.03em] lg:mt-5 lg:text-[clamp(3.75rem,5.4vw,5.25rem)]">
          Alineación <span className="block text-secondary">y Balanceo</span>
        </h1>
        <p className="mt-4 max-w-[27rem] text-xl font-semibold leading-snug lg:mt-5 lg:text-[1.625rem]">{apertura.frase}</p>
        {cta && (
          <div className="mt-6 flex max-w-[27rem] gap-3 lg:mt-7">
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
        <p className="mt-5 max-w-[25rem] text-base leading-snug lg:max-w-none">
          {apertura.desmontada.pregunta}{" "}
          <a href="#piezas-de-taller" className="inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
            {apertura.desmontada.enlace}
          </a>
        </p>
        {certificacion && <p className="mt-5 hidden text-base font-semibold lg:block">{certificacion}</p>}
      </div>

      <svg className="absolute bottom-3 left-0 h-20 w-[2100px] max-w-none" viewBox="0 0 2100 80" fill="none" aria-hidden="true">
        <g className={css.onda}>
          <path d={ONDA} stroke="var(--primary)" strokeWidth="9" strokeLinejoin="round" opacity=".55" />
          <path d={ONDA} stroke="var(--secondary)" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      </svg>
    </header>
  );
}
