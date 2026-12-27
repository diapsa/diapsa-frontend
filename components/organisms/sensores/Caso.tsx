import Image from "next/image";
import Link from "next/link";
import type { ServiceSensores, ServiceTendenciaIntervencion } from "@/types/servicio";
import { CIFRAS, CON_LOGO } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import AlVer from "./AlVer";
import CasoPiso from "./CasoPiso";
import Sello from "./sellos";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
/** Hasta aquí un cambio se cuenta como que quedó igual, en %. */
const IGUAL = 4;

/** Caso: el mismo piso antes y después de repararlo, medido por el sensor que ya estaba ahí. */
export default function Caso({ caso, tendencia, mostrarClientes }: { caso: ServiceSensores["caso"]; tendencia: ServiceTendenciaIntervencion; mostrarClientes?: boolean }) {
  const { serie, antes, despues, canales } = tendencia;
  const datos = { serie, antes, despues, cambio: caso.cambio, titulo: `Vibración promedio por día: ${antes.toFixed(1)} mm/s antes de reparar el piso y ${despues.toFixed(1)} después. ${caso.cambio.join(" ")}.` };
  return (
    <section id="caso" className="w-full scroll-mt-16" aria-labelledby="sv-caso">
      <div className="bg-primary py-10 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div>
              <p className="text-base font-bold text-white/90 lg:text-lg">{tendencia.etiqueta}</p>
              <Titulo id="sv-caso" titulo={caso.titulo} resalte={caso.resalte} claro />
              <p className="mt-3 max-w-[46rem] text-lg leading-snug text-white/90">{tendencia.texto}</p>
              <AlVer className="mt-5">
                <div className="mx-auto max-w-[32rem] xl:hidden">
                  <CasoPiso forma="alta" {...datos} />
                </div>
                <div className="hidden xl:block">
                  <CasoPiso {...datos} />
                </div>
              </AlVer>
              <p className="mt-2 text-sm leading-snug text-white/85">
                {caso.leyenda} {tendencia.nota}
              </p>
            </div>
            <div className="flex flex-col">
              <div className="relative h-52 overflow-hidden lg:h-auto lg:flex-1">
                <Image src={caso.foto.src} alt={caso.foto.alt} fill sizes="(min-width: 64rem) 384px, 100vw" className="object-cover object-[35%_42%]" />
              </div>
              <ul className="mt-2 divide-y divide-white/25" data-despeja="">
                {caso.resultados.map((r) => (
                  <li key={r.cifra} className="py-3">
                    <p className="flex items-center gap-3 text-[2.25rem] font-extrabold leading-none tracking-tight lg:text-[2.5rem]">
                      <Sello clase={r.mal ? "mal" : "bien"} className="h-8 w-8" />
                      {r.cifra}
                    </p>
                    <p className="mt-1 text-base leading-snug lg:text-lg lg:leading-snug">{r.texto}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <details className="group mt-5 border-y border-white/25">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2 text-base font-bold focus-visible:outline-3 focus-visible:outline-secondary lg:text-lg [&::-webkit-details-marker]:hidden">
              {caso.plegable}
              <span aria-hidden="true" className="text-2xl font-extrabold leading-none text-secondary transition-transform duration-200 group-open:rotate-45">
                +
              </span>
            </summary>
            <table className="w-full text-left text-base leading-tight lg:max-w-[48rem]">
              <thead>
                <tr className="text-sm font-semibold text-white/85">
                  <th scope="col" className="py-2 pr-2 font-semibold">Punto</th>
                  <th scope="col" className="py-2 pr-2 text-right font-semibold">Antes, mm/s</th>
                  <th scope="col" className="py-2 pr-2 text-right font-semibold">Después</th>
                  <th scope="col" className="py-2 text-right font-semibold">Cambio</th>
                </tr>
              </thead>
              <tbody>
                {canales.map((c) => (
                  <tr key={c.nombre} className="border-t border-white/15">
                    <th scope="row" className="py-1.5 pr-2 font-semibold">{c.nombre}</th>
                    <td className="py-1.5 pr-2 text-right tabular-nums">{c.antes.toFixed(2)}</td>
                    <td className="py-1.5 pr-2 text-right tabular-nums">{c.despues.toFixed(2)}</td>
                    <td className="py-1.5 text-right font-bold">{Math.abs(c.cambio) <= IGUAL ? "Igual" : `${c.cambio < 0 ? "Bajó" : "Subió"} ${Math.abs(c.cambio)} %`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pb-5 pt-3 text-base leading-snug text-white/90 lg:max-w-[48rem]">
              {caso.criterio} {tendencia.lectura}
            </p>
          </details>

          <div className="mt-5 flex flex-col gap-x-10 gap-y-5 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-base leading-snug lg:text-lg lg:leading-snug">
              {caso.historial.pregunta} {caso.historial.texto}{" "}
              {caso.historial.enlace && (
                <Link href={caso.historial.enlace.href} prefetch={false} className={LIGA}>
                  {caso.historial.enlace.texto}
                </Link>
              )}
              <Link href="/casos-exito" prefetch={false} className={`${LIGA} mt-1.5 block w-fit`}>
                Ver casos de éxito
              </Link>
            </p>
            <dl className="flex justify-between gap-x-4 lg:justify-start lg:gap-x-9">
              {CIFRAS.map(([valor, texto]) => (
                <div key={texto} className="flex flex-col-reverse justify-end lg:flex-row-reverse lg:items-center lg:gap-3">
                  <dt className="mt-1 max-w-[6rem] text-sm leading-tight lg:mt-0 lg:text-base lg:leading-tight">{texto}</dt>
                  <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight text-secondary lg:text-[2.25rem]">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {mostrarClientes && (
        <div className="bg-white py-7">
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
