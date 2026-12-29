import Image from "next/image";
import Link from "next/link";
import type { ServiceAceite } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Sello, { type ClaseSello } from "../sensores/sellos";
import Clientes from "../termografia/Clientes";
import Frasco from "./Frasco";
import css from "./aceite.module.css";

type Datos = ServiceAceite["informe"];

/** Lo urgente va primero; el sello lo repite para quien no lo ve. */
const URGENCIA: [ClaseSello, string][] = [
  ["alarma", "Atender primero."],
  ["precaucion", "Programar."],
  ["precaucion", "Programar."],
  ["bien", "Bien."],
];

/** Cuatro frascos en su repisa, cada uno con su etiqueta: la orden se lee antes que la máquina. */
function Repisa({ frascos }: { frascos: Datos["frascos"] }) {
  return (
    <ol className="lg:grid lg:grid-cols-4 lg:px-6 lg:pb-5 lg:pt-4">
      {frascos.map((f, i) => (
        <li key={f.equipo} className="max-lg:grid max-lg:grid-cols-[4.75rem_minmax(0,1fr)] max-lg:items-center max-lg:gap-x-4 max-lg:border-t max-lg:border-primary/20 max-lg:px-4 max-lg:py-3.5">
          <div className="lg:border-b-[10px] lg:border-primary lg:bg-[linear-gradient(to_top,#e8f1f8,#fff_85%)] lg:pl-2">
            <Frasco caso={f.caso} chico className="h-auto w-full lg:h-[11rem] lg:w-auto" />
          </div>
          <div className="lg:pr-5">
            <h4 className="flex items-center gap-2.5 text-[1.75rem] font-extrabold leading-none tracking-[-.035em] lg:-mt-1 lg:text-[2rem] lg:leading-none">
              <span className="inline-block bg-secondary px-3 py-1.5 lg:pb-2.5 lg:pt-2">{f.accion}</span>
              <Sello clase={URGENCIA[i][0]} className="h-8 w-8 lg:mt-2.5" />
              <span className="sr-only">{URGENCIA[i][1]}</span>
            </h4>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-base leading-tight lg:mt-3.5 lg:block">
              <strong className="text-lg font-extrabold leading-tight lg:block lg:text-xl lg:leading-tight">{f.equipo}</strong> <span className="text-gray-600">{f.tiene}</span>
            </p>
            <p className="mt-1 text-pretty text-base font-semibold leading-snug lg:mt-2 lg:text-lg lg:leading-snug">{f.hacer}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** El resumen de un informe de verdad. Va plegado y siempre en el HTML. */
function HojaReal({ real }: { real: Datos["real"] }) {
  return (
    <details className="group border-t-2 border-primary">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 text-lg font-extrabold leading-tight tracking-tight transition-colors hover:bg-primary/5 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary lg:px-6 [&::-webkit-details-marker]:hidden">
        {real.abre}
        <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="gap-x-12 px-4 pb-5 pt-2 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:px-6">
        <div>
          <p className="flex items-center gap-3">
            <Sello clase="precaucion" className="h-10 w-10" />
            <span className="text-base leading-tight text-gray-600">
              <strong className="block text-2xl font-extrabold leading-tight tracking-tight text-primary">{real.condicion}</strong> {real.equipo}
            </span>
          </p>
          <p className="mt-3 text-lg font-medium leading-snug lg:text-xl lg:leading-snug">{real.diagnostico}</p>
          <p className="mt-4 text-base font-bold text-secondary-dark">{real.historialTitulo}</p>
          <ol className="mt-1.5 flex flex-wrap gap-1.5 text-base font-bold tabular-nums">
            {real.historial.map((h, i) => (
              <li key={h} className={`px-2 py-1 ${i === real.historial.length - 1 ? "bg-secondary" : "bg-primary/10"}`}>{h}</li>
            ))}
          </ol>
        </div>
        <div className="max-lg:mt-5">
          <h4 className="text-base font-bold text-secondary-dark">{real.hacerTitulo}</h4>
          <ul className="mt-1.5 divide-y divide-primary/20 border-y border-primary/20 text-lg leading-snug">
            {real.hacer.map((h) => (
              <li key={h} className="py-2.5">{h}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-snug text-gray-600">{real.rotulo}</p>
        </div>
      </div>
    </details>
  );
}

/** Con qué se queda: una orden por equipo, no números que interpretar. */
export default function Informe({ informe, mostrarClientes }: { informe: Datos; mostrarClientes?: boolean }) {
  const { foto, idap } = informe;
  return (
    <section id="informe" className={`${css.renglon} w-full scroll-mt-16 bg-white py-9 lg:py-8 text-primary max-lg:[&_h2]:text-balance`} aria-labelledby="ac-informe">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ac-informe" titulo={informe.titulo} resalte={informe.resalte} />
        <p className="mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{informe.texto}</p>

        <div data-despeja className="mt-4 border-2 border-t-[10px] border-primary lg:mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-0.5 px-4 pb-3 pt-2.5 lg:border-b lg:border-primary/20 lg:px-6">
            <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">
              {informe.hoja} <span className="ml-1.5 text-sm font-normal tracking-normal text-gray-600">{informe.rotulo}</span>
            </h3>
            <p className="text-base font-bold leading-snug lg:text-lg">{informe.cuenta}</p>
          </div>
          <Repisa frascos={informe.frascos} />
          <HojaReal real={informe.real} />
        </div>

        <div data-despeja className="mt-5 grid items-center gap-x-10 gap-y-4 lg:grid-cols-[19rem_minmax(0,1fr)_auto]">
          <Image src={foto.src} alt={foto.alt} width={896} height={672} sizes="(min-width: 64rem) 304px, 92vw" className="h-[13.5rem] w-full object-cover object-[50%_78%] md:max-lg:h-[22rem] lg:h-full xl:row-span-2 lg:object-[72%_50%]" />
          <div className="space-y-2.5 text-pretty text-base leading-snug lg:text-lg lg:leading-snug">
            <p className="text-xl font-extrabold leading-snug tracking-tight lg:text-[1.375rem] lg:leading-snug">{informe.quien}</p>
            <p>{informe.aviso}</p>
            <p>
              {idap.antes}
              <Link href={idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                {idap.texto}
              </Link>
              {idap.sigue}
            </p>
          </div>
          <a
            href="#contacto"
            className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {informe.cotiza}
          </a>
          {mostrarClientes && (
            <div className="min-w-0 lg:col-span-full lg:[&>div]:mt-1 xl:col-span-2 xl:col-start-2">
              <Clientes titulo={informe.clientes} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
