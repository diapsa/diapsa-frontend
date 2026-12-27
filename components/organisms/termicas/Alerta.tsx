import Image from "next/image";
import Link from "next/link";
import type { ServiceCamaras } from "@/types/servicio";
import { CIFRAS, CON_LOGO } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";

const LIGA = "inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary";

/**
 * Alerta
 * Lo que llega cuando algo se calienta: el punto visto por la cámara, qué es
 * y qué hacer. De ahí sale a tu gente, a tu PLC o a los dos.
 */
export default function Alerta({ alerta, mostrarClientes }: { alerta: ServiceCamaras["alerta"]; mostrarClientes?: boolean }) {
  const { ficha, destinos, despues } = alerta;
  return (
    <section id="alerta" className="w-full scroll-mt-16" aria-labelledby="cam-alerta">
      <div className="bg-primary py-10 text-white lg:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="cam-alerta" titulo={alerta.titulo} resalte={alerta.resalte} claro />
          <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{alerta.texto}</p>

          <div className="mt-6 grid grid-cols-1 gap-y-8 lg:mt-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="bg-white text-primary shadow-[0_24px_60px_-20px_rgba(0,14,24,.8)]">
              <div className="flex items-start justify-between gap-4 border-b-4 border-secondary px-4 py-4 lg:px-7">
                <div>
                  <p className="text-base font-bold leading-tight text-gray-600">
                    {ficha.hora} · {ficha.etiqueta}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{ficha.equipo}</h3>
                </div>
                <p className="bg-[#c2410c] px-3 py-1.5 text-base font-bold leading-tight text-white">{ficha.estado}</p>
              </div>
              <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 px-4 pt-5 sm:grid-cols-[11rem_minmax(0,1fr)] lg:gap-x-7 lg:px-7">
                {/* el mismo tablero que se eligió arriba, de cerca */}
                <svg viewBox="298 84 166 212" className="h-auto w-full" role="img" aria-label="La conexión de en medio, caliente, vista por la cámara">
                  <rect x="298" y="84" width="166" height="212" fill="#eaf2f9" />
                  <use href="#tc-tablero" />
                  <use href="#tc-tablero-ve" />
                </svg>
                <div>
                  <p className="flex flex-wrap items-baseline gap-x-2.5 leading-none">
                    <span className="text-[1.75rem] font-extrabold tracking-tight text-gray-600 lg:text-[2.5rem]">{ficha.de}</span>
                    <span className="sr-only">a</span>
                    <svg viewBox="0 0 34 20" className="h-4 w-7 self-center lg:h-5 lg:w-9" fill="none" stroke="var(--secondary)" strokeWidth="4" aria-hidden="true">
                      <path d="M0 10H30M21 2l9 8-9 8" />
                    </svg>
                    <span className="whitespace-nowrap text-[2.5rem] font-extrabold tracking-tight text-[#c2410c] lg:text-[4rem]">{ficha.a}</span>
                  </p>
                  <p className="mt-1 text-base font-semibold text-gray-600">{ficha.tiempo}</p>
                  <p className="mt-3 text-base leading-snug max-sm:hidden lg:text-lg lg:leading-snug">
                    <strong className="block font-extrabold">Qué es</strong>
                    {ficha.que}
                  </p>
                </div>
              </div>
              <p className="mt-4 px-4 text-base leading-snug sm:hidden">
                <strong className="block font-extrabold">Qué es</strong>
                {ficha.que}
              </p>
              <div className="px-4 pb-5 pt-4 lg:px-7">
                <h4 className="text-base font-extrabold leading-snug lg:text-lg">Qué hacer</h4>
                <ol className="mt-2 space-y-2">
                  {ficha.acciones.map((a, i) => (
                    <li key={a} className="flex gap-3 text-base leading-snug lg:text-[1.0625rem]">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-primary text-sm font-extrabold text-white">{i + 1}</span>
                      <span className="pt-0.5">{a}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="border-t border-gray-200 px-4 py-3 text-sm leading-snug text-gray-600 lg:px-7">
                <strong className="font-bold text-primary">{ficha.firma}.</strong> {ficha.rotulo}
              </p>
            </div>

            {/* De la alerta salen los dos caminos */}
            <div className="flex flex-col lg:pl-16">
              <ul className="relative space-y-6 pl-8 before:absolute before:bottom-[calc(100%-.5rem)] before:left-[7px] before:h-8 before:w-1 before:bg-secondary lg:pl-0 lg:before:hidden">
                {destinos.map((d, i) => (
                  <li key={d.id} className="relative">
                    <span
                      className={`absolute -left-8 top-2 border-secondary max-lg:left-[-1.5625rem] lg:-left-16 lg:top-3.5 lg:h-0 lg:w-11 lg:border-t-4 ${i ? "" : "max-lg:h-[calc(100%+1.5rem)] max-lg:border-l-4 lg:before:absolute lg:before:-left-0 lg:before:hidden"}`}
                      aria-hidden="true"
                    />
                    <span className="absolute -left-8 top-1.5 h-[18px] w-[18px] rounded-full border-4 border-secondary bg-primary lg:-left-7 lg:top-1.5" aria-hidden="true" />
                    <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight">{d.titulo}</h3>
                    <p className="mt-1 text-base leading-snug text-white/90 lg:text-[1.0625rem]">
                      {d.texto}{" "}
                      {d.enlace && (
                        <Link href={d.enlace.href} prefetch={false} className={`${LIGA} text-white`}>
                          {d.enlace.texto}
                        </Link>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="relative mt-7 min-h-[13rem] flex-1 overflow-hidden">
                <Image src={despues.foto.src} alt={despues.foto.alt} fill sizes="(min-width: 64rem) 31rem, 100vw" className="object-cover object-[50%_38%]" />
              </div>
              <p className="mt-3 text-base leading-snug lg:text-[1.0625rem]">
                <strong className="font-extrabold">{despues.titulo}</strong> {despues.texto}{" "}
                <Link href={despues.enlace.href} prefetch={false} className={LIGA}>
                  {despues.enlace.texto}
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-x-10 gap-y-4 border-t border-white/25 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <dl className="flex justify-between gap-x-4 lg:justify-start lg:gap-x-12">
              {CIFRAS.map(([valor, texto]) => (
                <div key={texto} className="flex flex-col-reverse justify-end lg:flex-row-reverse lg:items-center lg:gap-3">
                  <dt className="mt-1 max-w-[6rem] text-sm leading-tight lg:mt-0 lg:text-base lg:leading-tight">{texto}</dt>
                  <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight text-secondary lg:text-[2.25rem]">{valor}</dd>
                </div>
              ))}
            </dl>
            <Link href="/casos-exito" prefetch={false} className={`${LIGA} self-start py-2 lg:self-auto`}>
              Ver casos de éxito
            </Link>
          </div>
        </div>
      </div>

      {mostrarClientes && (
        <div className="bg-white py-7 lg:py-8">
          <div className="mx-auto max-w-7xl px-5 sm:px-6">
            <p className="text-base font-bold text-primary lg:text-lg">Plantas que ya miden con nosotros</p>
            <ul className="mt-4 grid grid-cols-4 items-center gap-x-6 gap-y-5 sm:grid-cols-6 lg:grid-cols-9">
              {CON_LOGO.map((c) => (
                <li key={c.name} className="flex justify-center">
                  <Image src={c.logo} alt={c.name} width={120} height={40} className="h-8 w-auto max-w-full object-contain opacity-60 brightness-0 lg:h-9" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
