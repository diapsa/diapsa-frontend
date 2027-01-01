import Image from "next/image";
import Link from "next/link";
import type { Servicio, ServiceRemoto } from "@/types/servicio";
import { SITE_CONFIG } from "@/lib/constants";
import { NBSP } from "../ultrasonido/textos";

const CARPETA = "/images/servicios/diagnostico-remoto";

/** Las 2:40 de la mañana: la alarma en la pantalla, la silla vacía y nadie en la planta. */
export default function Apertura({ service, apertura: a }: { service: Servicio; apertura: ServiceRemoto["apertura"] }) {
  const boton = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none";
  const migas = service.breadcrumbs;
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 md:pt-34 lg:grid lg:grid-cols-[minmax(0,1fr)_29rem] lg:items-center lg:gap-x-8 lg:pb-9 lg:pt-34 xl:grid-cols-[minmax(0,1fr)_42rem]">
        <div className="relative z-10">
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {migas.slice(0, -1).map((m, i) => (
                <li key={m.link} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <Link href={m.link} prefetch={false} className="transition-colors hover:text-secondary">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 text-[clamp(2rem,10.4vw,4rem)] font-extrabold uppercase leading-[.95] tracking-[-.045em] lg:mt-5 lg:text-[clamp(2.6rem,4.5vw,4rem)] lg:leading-[.94]">
            {a.titulo} <span className="text-secondary">{a.resalte}</span>
          </h1>
          <p className="mt-3 text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.75rem] lg:leading-tight">
            {a.frase.map((f) => (
              <span key={f} className="block text-balance">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[29rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{a.apoyo}</p>
          <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-6">
            <a href="#contacto" className={`${boton} bg-secondary text-primary hover:bg-white`}>
              {a.botones.cotizar}
            </a>
            <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(a.whatsappMessage)}`} target="_blank" rel="noopener noreferrer" className={`${boton} border-2 border-white hover:bg-white hover:text-primary`}>
              {a.botones.whatsapp}
            </a>
          </div>
        </div>
        <div data-despeja className="max-lg:-mx-5 max-lg:mt-4 sm:max-lg:mx-auto sm:max-lg:max-w-[40rem] xl:-mr-6">
          <div className="relative aspect-[16/10] lg:aspect-[4/3]">
            <Image src={`${CARPETA}/alarma-0240-celular.webp`} alt={a.lector} fill priority fetchPriority="high" sizes="(min-width: 64rem) 1px, 100vw" className="object-cover lg:hidden" />
            <Image src={`${CARPETA}/alarma-0240.webp`} alt={a.lector} fill priority sizes="(min-width: 80rem) 42rem, (min-width: 64rem) 29rem, 1px" className="object-cover max-lg:hidden" />
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-x-8 gap-y-2 lg:col-span-2 lg:mt-1 lg:flex-row lg:items-center lg:justify-between">
          <p className="order-1 text-right text-sm leading-none text-white/90 lg:order-2">{a.rotulo}</p>
          <p className="order-2 text-pretty text-base font-semibold leading-snug lg:order-1 lg:text-lg lg:leading-snug">{NBSP(a.dato.replace("Categoría III", "Categoría\u00a0III"))}</p>
        </div>
      </div>
    </header>
  );
}
