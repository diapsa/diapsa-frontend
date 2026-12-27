import Image from "next/image";
import Link from "next/link";
import clientes from "@/data/clients.json";
import type { ServiceBalanceo } from "@/types/servicio";
import Titulo from "./Titulo";

/** Las mismas cifras de ServiceProof. */
export const CIFRAS = [
  ["+50,000", "fallas detectadas"],
  ["+1,500", "servicios realizados"],
  ["+20", "años de trayectoria"],
];
export const CON_LOGO = (clientes.clients as { name: string; logo: string | null }[]).filter((c): c is { name: string; logo: string } => Boolean(c.logo));

/** La vibración de la apertura, que aquí se apaga: cada golpe es menor que el anterior. */
const APAGADA = `M0 60${Array.from({ length: 26 }, (_, k) => {
  const a = k < 5 ? 1 : Math.max(0.04, 0.8 ** (k - 4));
  return `q15 ${(-74 * a).toFixed(1)} 30 0q15 ${(58 * a).toFixed(1)} 30 0`;
}).join("")}H2400`;

/**
 * Prueba
 * Cierra la historia que abrió la primera pantalla: se vuelve a medir y la
 * ficha enseña el antes y el después del mismo equipo.
 */
export default function Prueba({ prueba, mostrarClientes }: { prueba: ServiceBalanceo["prueba"]; mostrarClientes?: boolean }) {
  const { ficha } = prueba;
  return (
    <section id="resultado" className="w-full scroll-mt-20" aria-labelledby="bal-prueba">
      <div className="relative overflow-hidden bg-primary py-10 text-white lg:py-14">
        <svg className="absolute left-0 top-[8.1rem] h-[120px] w-[2400px] max-w-none max-lg:top-[10.75rem]" viewBox="0 0 2400 120" fill="none" aria-hidden="true">
          <path d={APAGADA} stroke="var(--secondary)" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
        <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="bal-prueba" titulo={prueba.titulo} resalte={prueba.resalte} claro />
          <p className="mt-2 max-w-[38rem] text-lg leading-snug text-white/90 lg:text-xl">{prueba.texto}</p>

          <div className="mt-28 grid grid-cols-1 gap-8 lg:mt-[5.75rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
            <div className="bg-white text-primary shadow-[0_24px_60px_-20px_rgba(0,14,24,.8)]">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-4 border-secondary px-4 py-4 lg:px-8">
                <div>
                  <h3 className="text-base font-bold leading-tight text-gray-600">{ficha.etiqueta}</h3>
                  <p className="mt-0.5 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{ficha.equipo}</p>
                </div>
                <p className="bg-[#1a7f4b] px-3 py-1.5 text-base font-bold leading-tight text-white">{ficha.estado}</p>
              </div>
              <table className="w-full text-left">
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Medición</th>
                    <th scope="col">Antes</th>
                    <th scope="col">Después</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="align-baseline">
                    <th scope="row" className="py-5 pl-4 pr-1 text-base font-bold leading-tight lg:pl-8 lg:text-lg">{ficha.principal.concepto}</th>
                    <td className="whitespace-nowrap px-1 py-5 text-right lg:px-2">
                      <span className="block text-sm font-semibold text-gray-600">Antes</span>
                      <span className="text-[2rem] font-extrabold leading-none tracking-tight text-[#c2410c] lg:text-[3.25rem]">{ficha.principal.antes}</span>
                      <span className="ml-1 text-sm font-semibold text-gray-600 max-sm:hidden">{ficha.principal.unidad}</span>
                    </td>
                    <td className="whitespace-nowrap py-5 pl-2 pr-4 text-right lg:pr-8">
                      <span className="block text-sm font-semibold text-gray-600">Después</span>
                      <span className="text-[2.75rem] font-extrabold leading-none tracking-tight text-[#1a7f4b] lg:text-[5rem]">{ficha.principal.despues}</span>
                      <span className="ml-1 text-sm font-semibold text-gray-600">{ficha.principal.unidad}</span>
                    </td>
                  </tr>
                  {ficha.filas.map((f) => (
                    <tr key={f.concepto} className="border-t border-gray-200 text-[.9375rem] lg:text-[1.0625rem]">
                      <th scope="row" className="py-2.5 pl-4 pr-1 font-medium leading-tight lg:pl-8">{f.concepto}</th>
                      <td className="whitespace-nowrap px-1 py-2.5 text-right lg:px-2 text-gray-600">{f.antes}</td>
                      <td className="whitespace-nowrap py-2.5 pl-2 pr-4 text-right font-extrabold lg:pr-8">{f.despues}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-gray-200 px-4 py-3 text-sm leading-snug text-gray-600 lg:px-8">
                <strong className="font-bold text-primary">{ficha.rotulo}</strong> {ficha.nota}
              </p>
            </div>

            <div className="flex flex-col">
              <div className="relative min-h-[14rem] flex-1 overflow-hidden">
                <Image src={prueba.foto.src} alt={prueba.foto.alt} fill sizes="(min-width: 64rem) 34rem, 100vw" className="object-cover object-[50%_60%]" />
              </div>
              <ul className="mt-5 space-y-3">
                {prueba.puntos.map((p) => (
                  <li key={p.texto} className="flex gap-3 text-base leading-snug lg:text-[1.0625rem]">
                    <span className="mt-[.45em] h-2 w-2 shrink-0 bg-secondary" aria-hidden="true" />
                    <span>
                      {p.texto}{" "}
                      {p.enlace && (
                        <Link href={p.enlace.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary">
                          {p.enlace.texto}
                        </Link>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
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
            <Link href="/casos-exito" prefetch={false} className="inline-flex min-h-11 items-center self-start font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary lg:self-auto">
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
