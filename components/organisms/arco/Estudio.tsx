import Link from "next/link";
import type { ServiceArcoElectrico } from "@/types/servicio";
import AlAparecer from "../aceite/AlAparecer";
import Titulo from "../balanceo/Titulo";
import Sello, { type ClaseSello } from "../sensores/sellos";
import Clientes from "../termografia/Clientes";
import css from "./arco.module.css";
import { AZUL, Junto, NARANJA } from "./piezas";

type Datos = ServiceArcoElectrico["estudio"];
type Accion = Datos["acciones"][number]["id"];

/** El color es el de sus puertas: naranja solo donde hace falta ropa contra arco. */
const FONDO: Record<Accion, string> = { ajustar: "bg-secondary", vestirse: "bg-secondary", algodon: "bg-[#c9d8e2]", noAbrir: "bg-primary/10" };

/** El sello repite la orden para quien no ve el color. */
const SELLO: Record<Accion, [ClaseSello, string]> = {
  ajustar: ["precaucion", "Atender primero."],
  vestirse: ["precaucion", "Con ropa contra arco."],
  algodon: ["bien", "Sin ropa contra arco."],
  noAbrir: ["descartado", "Ninguno."],
};

/** Todos iguales por fuera; al aparecer, se pintan los que piden ropa contra arco. */
function Fila({ total, marcados }: { total: number; marcados: number }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-8 gap-x-1.5 gap-y-3 bg-[#e8f1f8] px-4 pt-4 lg:grid-cols-[repeat(24,minmax(0,1fr))] lg:gap-x-2 lg:px-6">
      {Array.from({ length: total }, (_, i) => (
        <svg key={i} viewBox="0 0 48 74" className="h-auto w-full border-b-[5px] border-primary">
          {[false, true].map((pintado) =>
            pintado && i >= marcados ? null : (
              <g key={String(pintado)} className={pintado ? css.marcado : undefined}>
                <path d="M40 4L45 8V74H40Z" fill={pintado ? "#b45f00" : "#8aa3b3"} stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />
                <rect x="3" y="4" width="37" height="70" fill={pintado ? NARANJA : "#c9d8e2"} stroke={AZUL} strokeWidth="2.2" />
                <rect x="8" y="10" width="27" height="54" fill={pintado ? "#ffc35a" : "#eef4f8"} stroke={AZUL} strokeWidth="1.4" />
                <path d="M30 34V42" stroke={AZUL} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M20 19L26 29H14Z" fill={pintado ? "#fff" : "#ffd23f"} stroke={AZUL} strokeWidth="1.5" strokeLinejoin="round" />
              </g>
            ),
          )}
        </svg>
      ))}
    </div>
  );
}

/** Con qué te quedas: qué hacer con cada tablero y qué contestar cuando te pregunten. */
export default function Estudio({ estudio, mostrarClientes }: { estudio: Datos; mostrarClientes?: boolean }) {
  const { acciones, idap, tuyo } = estudio;
  const total = acciones.reduce((n, a) => n + a.cuantos, 0);
  const marcados = acciones.filter((a) => a.id === "ajustar" || a.id === "vestirse").reduce((n, a) => n + a.cuantos, 0);
  return (
    <section id="estudio" className={`${css.renglon} w-full scroll-mt-16 bg-white py-9 text-primary lg:py-8 max-lg:[&_h2]:text-balance`} aria-labelledby="ar-estudio">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ar-estudio" titulo={estudio.titulo} resalte={estudio.resalte} />

        <div data-despeja className="mt-4 border-2 border-t-[10px] border-primary lg:mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-0.5 px-4 pb-3 pt-2.5 lg:px-6">
            <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">
              {estudio.hoja} <span className="ml-1.5 text-sm max-lg:ml-0 max-lg:block font-normal tracking-normal text-gray-600">{estudio.rotulo}</span>
            </h3>
            <p className="text-lg font-extrabold leading-snug tracking-tight lg:text-xl">{estudio.cuenta}</p>
          </div>
          <AlAparecer>
            <Fila total={total} marcados={marcados} />
          </AlAparecer>
          <ol className="lg:grid lg:grid-cols-4 lg:px-6 lg:pb-4 lg:pt-3.5">
            {acciones.map((a) => (
              <li key={a.id} className="max-lg:grid max-lg:grid-cols-[4rem_minmax(0,1fr)] max-lg:gap-x-2 max-lg:border-primary/20 max-lg:px-4 max-lg:py-3.5 max-lg:not-first:border-t lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:content-start lg:items-center lg:gap-x-2 lg:pr-3 xl:gap-x-3 xl:pr-5">
                <p className={`text-[3.25rem] font-extrabold leading-none tracking-[-.05em] tabular-nums max-lg:row-span-2 lg:text-[2.75rem] lg:leading-none xl:text-[3.5rem] xl:leading-none ${a.cuantos ? "" : "text-[#5b7284]"}`}>{a.cuantos}</p>
                <h4 className="flex items-center gap-2.5 whitespace-nowrap text-[1.75rem] font-extrabold leading-none tracking-[-.035em] lg:gap-1.5 lg:text-[1.375rem] lg:leading-none xl:gap-2.5 xl:text-[1.875rem] xl:leading-none">
                  <span className={`inline-block px-2.5 py-1.5 ${FONDO[a.id]}`}>{a.accion}</span>
                  <Sello clase={SELLO[a.id][0]} className="h-8 w-8" />
                  <span className="sr-only">{SELLO[a.id][1]}</span>
                </h4>
                <div className="lg:col-span-2">
                  <p className="mt-2 text-lg font-extrabold leading-tight tracking-tight lg:mt-3 lg:text-xl lg:leading-tight">{a.equipo}</p>
                  <p className="mt-1 text-pretty text-base font-semibold leading-snug lg:text-lg lg:leading-snug"><Junto>{a.hacer}</Junto></p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div data-despeja className="mt-5 grid gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <div>
            <h3 className="text-2xl font-extrabold leading-tight tracking-tight">{estudio.preguntan}</h3>
            <dl className="mt-2.5 grid gap-x-8 gap-y-5 text-lg leading-snug lg:grid-cols-[1.35fr_1fr] lg:text-xl lg:leading-snug">
              {estudio.respuestas.map((r) => (
                <div key={r.pregunta} className="flex flex-col gap-3">
                  <dt className="relative max-w-[92%] self-start bg-primary px-4 py-2.5 font-bold text-white after:absolute after:-bottom-2 after:left-5 after:border-x-8 after:border-t-8 after:border-x-transparent after:border-t-primary">{r.pregunta}</dt>
                  <dd className="relative max-w-[92%] self-end bg-secondary px-4 py-2.5 font-bold after:absolute after:-bottom-2 after:right-5 after:border-x-8 after:border-t-8 after:border-x-transparent after:border-t-secondary"><Junto>{r.respuesta}</Junto></dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="self-stretch border-2 border-dashed border-primary/60 px-5 py-4 lg:flex lg:flex-col lg:justify-center">
            <h3 className="text-2xl font-extrabold leading-tight tracking-tight">{tuyo.titulo}</h3>
            <p className="mt-1.5 text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{tuyo.texto}</p>
          </div>
        </div>
        <div data-despeja className="mt-6 flex items-center gap-x-8 gap-y-3 max-lg:flex-col max-lg:items-stretch lg:mt-5">
          <a
            href="#contacto"
            className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {estudio.cotiza}
          </a>
          <p className="text-pretty text-base leading-snug lg:text-lg lg:leading-snug">
            <Junto>{estudio.norma}</Junto>
          </p>
          <p className="text-base leading-snug lg:ml-auto lg:shrink-0 lg:text-lg lg:leading-snug">
            {idap.antes}
            <Link href={idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {idap.texto}
            </Link>
            {idap.sigue}
          </p>
        </div>
        {mostrarClientes && <Clientes titulo={estudio.clientes} />}
      </div>
    </section>
  );
}
