import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceEnergia, Servicio } from "@/types/servicio";
import { CIFRAS } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import { Escribe } from "./controles";
import Hoja from "./Hoja";

const LIGA = "inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Cómo se mide y lo que se recibe: el mismo mes del recibo, ahora con sus horas, su causa y su orden. */
export default function Informe({ energia, cta }: { energia: ServiceEnergia; cta: Servicio["cta"] }) {
  const { informe } = energia;
  const { foto, letreros, pie } = informe;
  const letrero = ([fuerte, texto]: [string, string], donde: string) => (
    <p className={`absolute bg-primary px-2.5 py-1 text-[.9375rem] leading-tight text-white ${donde}`}>
      <strong className="block font-extrabold">{fuerte}</strong> {texto}
    </p>
  );
  return (
    <section id="informe" className="w-full scroll-mt-16 bg-[#e8f1f8] pb-6 pt-6 text-primary lg:pb-5 lg:pt-5 [&_h2]:text-balance" aria-labelledby="en-informe">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="en-informe" titulo={informe.titulo} resalte={informe.resalte} />
        <div className="mt-4 items-center gap-x-12 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <div data-despeja className="relative max-md:mx-auto max-md:max-w-[32.5rem]">
            <Image src={foto.src} alt={foto.alt} width={520} height={404} sizes="(min-width: 80rem) 530px, (min-width: 48rem) 42vw, 90vw" className="aspect-[520/290] w-full object-cover object-top" />
            {/* de cada letrero a lo suyo */}
            <svg viewBox="0 0 520 290" className="absolute inset-0 h-full w-full" fill="none" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
              <path d="M96 236V214M446 158V84" />
              <circle cx="96" cy="209" r="5" fill="var(--secondary)" />
              <circle cx="446" cy="80" r="5" fill="var(--secondary)" />
            </svg>
            {letrero(letreros[0], "bottom-[4%] left-[3%]")}
            {letrero(letreros[1], "right-[3%] top-[52%]")}
          </div>
          <ol data-despeja className="mt-2 md:mt-0">
            {informe.pasos.map((p, i) => (
              <li key={p.fuerte} className={`flex gap-3 py-2.5 text-base leading-snug lg:gap-4 lg:text-xl lg:leading-snug ${i ? "border-t border-primary/25" : ""}`}>
                <span className="w-7 shrink-0 text-[2.25rem] font-extrabold leading-[.95] tracking-tight" aria-hidden="true">
                  {i + 1}
                </span>
                <p>
                  <strong className="font-extrabold">{p.fuerte}</strong> {p.texto}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <Hoja informe={informe} />
        <p className="mt-2.5 text-sm leading-snug text-gray-600">{informe.rotulo}</p>

        <div data-despeja className="mt-3 grid items-center gap-x-10 lg:mt-2.5 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <p className="text-base leading-snug lg:col-span-3">
            {pie.texto} {pie.historial}{" "}
            <Link href={pie.enlace.href} prefetch={false} className={LIGA}>
              {pie.enlace.texto}
            </Link>
          </p>
          <Escribe
            base={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`}
            energia={{ mensaje: energia.mensaje, plantas: energia.plantas }}
            general={cta?.whatsappMessage ?? ""}
            className="mt-3.5 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 py-2 text-center text-base font-bold leading-tight text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:order-1 lg:mt-3"
          >
            {informe.cotiza}
          </Escribe>
          <dl className="mt-4 flex justify-between gap-x-4 lg:mt-3 lg:justify-start lg:gap-x-5 xl:gap-x-10">
            {CIFRAS.map(([valor, texto]) => (
              <div key={texto} className="flex flex-col-reverse justify-end lg:flex-row-reverse lg:items-center lg:gap-3">
                <dt className="mt-1 max-w-[6rem] text-sm leading-tight lg:mt-0 xl:text-base xl:leading-tight">{texto}</dt>
                <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight lg:text-[1.625rem] xl:text-[2.25rem]">{valor}</dd>
              </div>
            ))}
          </dl>
          <Link href="/casos-exito" prefetch={false} className={`justify-self-start pt-3 ${LIGA}`}>
            Ver casos de éxito
          </Link>
        </div>
      </div>
    </section>
  );
}
