import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceArcoElectrico, Servicio } from "@/types/servicio";
import css from "./arco.module.css";
import { Franja } from "./piezas";

type Datos = ServiceArcoElectrico["apertura"];

/** La calcomanía en blanco. La misma que más abajo ya trae las respuestas. */
function Calcomania({ etiqueta, sigue }: Pick<Datos, "etiqueta" | "sigue">) {
  return (
    <div className={`${css.calcomania} absolute bottom-1.5 right-3 z-10 w-[13rem] border-2 border-primary bg-white text-primary shadow-[0_10px_22px_rgb(0_20_34/.45)] lg:-bottom-4 lg:right-4 lg:w-[16rem] xl:-right-5 xl:w-[17.5rem]`}>
      <Franja className="gap-2 px-2.5 py-1 text-lg lg:px-3.5 lg:py-1.5 lg:text-2xl">{etiqueta.titulo}</Franja>
      <div className="px-2.5 pb-0.5 pt-2 lg:px-3.5 lg:pb-1 lg:pt-3">
        {etiqueta.renglones.map((r) => (
          <p key={r} className="flex items-end gap-2 text-base font-extrabold leading-tight tracking-tight not-first:mt-1.5 lg:text-lg lg:leading-tight lg:not-first:mt-2.5">
            {r}
            {/* la raya, sin contestar */}
            <span aria-hidden="true" className="mb-1 h-0 flex-1 border-b-2 border-primary/50" />
          </p>
        ))}
        <a href="#tableros" className="inline-flex min-h-11 items-center text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:text-lg">
          {sigue}
        </a>
      </div>
    </div>
  );
}

/** La puerta solo dice que hay peligro. Con qué se abre, nadie lo sabe. */
export default function Apertura({ service, apertura }: { service: Servicio; apertura: Datos }) {
  const { breadcrumbs, cta } = service;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pt-30 sm:px-6 md:pt-34 lg:grid lg:min-h-[38.75rem] lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-center lg:gap-14 lg:pb-9 lg:pt-38 xl:grid-cols-[minmax(0,1fr)_35rem]">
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
          <h1 className="mt-3 text-[clamp(1.9rem,10.6vw,4.4rem)] font-extrabold uppercase leading-none tracking-[-.04em] lg:mt-5 lg:text-[clamp(3rem,5.2vw,4.5rem)] lg:leading-[.96]">
            {apertura.titulo} <span className="block whitespace-nowrap text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">{apertura.frase}</p>
          <p className="mt-2 max-w-[34rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          {cta && (
            <div className="mt-5 flex max-w-[27rem] gap-3 lg:mt-7">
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
        </div>
        <div data-despeja className="relative max-lg:-mx-5 max-lg:mt-6 max-lg:pb-8 sm:max-lg:-mx-6">
          <Image
            src={apertura.foto.src}
            alt={apertura.foto.alt}
            width={750}
            height={694}
            priority
            fetchPriority="high"
            sizes="(min-width: 80rem) 560px, (min-width: 64rem) 432px, 100vw"
            className="h-[22rem] w-full object-cover object-[50%_40%] sm:max-lg:h-[32rem] lg:h-[27.5rem] lg:object-[50%_72%]"
          />
          <Calcomania etiqueta={apertura.etiqueta} sigue={apertura.sigue} />
        </div>
      </div>
    </header>
  );
}
