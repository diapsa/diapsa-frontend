"use client";

import type { CasoContinuo, ServiceContinuo } from "@/types/servicio";
import Precaucion from "../acusticos/Precaucion";
import Titulo from "../balanceo/Titulo";
import AlVer from "../sensores/AlVer";
import { NBSP } from "../ultrasonido/textos";
import { useElegido } from "./memoria";
import css from "./continuo.module.css";

/** La forma cambia con lo grave que es, no solo el color. */
const Signo = ({ estado }: { estado: CasoContinuo["estado"] }) => (
  <svg viewBox="-23 -23 46 46" className="h-9 w-9 shrink-0 lg:h-11 lg:w-11" aria-hidden="true">
    <path d={estado === "Crítico" ? "M-8.6 -20.6H8.6L20.6 -8.6V8.6L8.6 20.6H-8.6L-20.6 8.6V-8.6z" : "M0 -21L21 0L0 21L-21 0z"} fill={estado === "Crítico" ? "#002e46" : "#fff"} stroke="#002e46" strokeWidth="3.4" strokeLinejoin="round" />
    <path d="M0 -9V2M0 8.6V8.7" fill="none" stroke={estado === "Crítico" ? "#fff" : "#002e46"} strokeWidth="4.8" strokeLinecap="round" />
  </svg>
);

const llena = (molde: string, v: Record<string, string>) => molde.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** Un número suelto contra lo que de verdad sirve: qué es, qué tan grave y qué hacer. Cambia con el equipo elegido. */
export default function Aviso({ aviso: a }: { aviso: ServiceContinuo["aviso"] }) {
  const elegido = useElegido();
  // Si basta la ruta, el ejemplo es de otro equipo: dos bombas seguidas se confunden.
  const c = (elegido && a.casos[elegido]) || (elegido === "respaldo" && a.casos.tablero) || a.casos.bomba;
  return (
    <section id="aviso" aria-labelledby="ct-aviso" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ct-aviso" titulo={a.titulo} resalte={a.resalte} claro />
        <p className="mt-1.5 text-xl font-bold leading-snug lg:mt-2 lg:text-2xl">{a.texto}</p>
        <p className="sr-only">{llena(a.lee, { ...c })}</p>
        <AlVer parte={0.25} className="mt-4 max-lg:-mx-3 lg:mt-6">
          <div aria-hidden="true" className="grid lg:grid-cols-[14.5rem_3.5rem_minmax(0,1fr)] lg:items-center">
            {/* lo que manda el sensor, solo */}
            <div className="bg-[#c3d1da] px-4 py-3 text-primary max-lg:grid max-lg:grid-cols-[auto_minmax(0,1fr)] max-lg:items-center max-lg:gap-x-5 lg:px-5 lg:py-5">
              <p className="text-base font-bold leading-tight max-lg:col-span-2">{a.antes.titulo}</p>
              <p className="mt-1 lg:mt-4">
                <span className="block text-base leading-tight">{a.antes.que}</span>
                <strong className="block whitespace-nowrap text-[2.25rem] font-extrabold leading-none tracking-[-.03em] lg:mt-1 lg:text-[3rem]">{NBSP(c.valor)}</strong>
              </p>
              <p className="text-pretty text-lg font-bold leading-tight lg:mt-4 lg:text-xl lg:leading-tight">{a.antes.duda}</p>
            </div>
            <div className="relative z-10 flex h-3 items-center justify-center lg:h-auto">
              <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0 max-lg:rotate-90 lg:h-12 lg:w-12">
                <circle cx="20" cy="20" r="18.4" fill="#fc9f01" stroke="#002338" strokeWidth="2.8" />
                <path d="M11 20H28M21 12.6L28.6 20L21 27.4" fill="none" stroke="#002e46" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {/* lo que te llega */}
            <div className={`${css.llega} bg-white text-primary`}>
              <div data-despeja className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-secondary px-3.5 py-2.5 lg:flex-nowrap lg:gap-x-4 lg:px-6">
                <Signo estado={c.estado} />
                <strong className="text-2xl font-extrabold leading-none tracking-tight lg:text-[1.75rem]">{c.estado}</strong>
                <span className="text-base font-bold leading-tight max-lg:w-full lg:ml-auto lg:text-right lg:text-xl lg:leading-tight">
                  {c.equipo}
                  <span className="ml-3 whitespace-nowrap font-medium lg:ml-4">{c.cuando}</span>
                </span>
              </div>
              <p className="px-3.5 pt-3 text-base leading-tight lg:px-6 lg:pt-4">{a.despues.titulo}</p>
              <div className="grid lg:grid-cols-3">
                {(["es", "grave", "hacer"] as const).map((k) => (
                  <div key={k} className={`px-3.5 pb-3 lg:px-6 lg:pb-5 ${k === "hacer" ? "bg-[#fff0d3] pt-3 lg:-mt-9 lg:pt-[2.875rem]" : "pt-2 lg:pt-2.5"} ${k === "grave" ? "lg:border-l-2 lg:border-primary/20" : ""}`}>
                    <p className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{a.despues[k]}</p>
                    <p className="mt-1 text-pretty text-lg leading-snug lg:mt-1.5 lg:text-xl lg:leading-snug">{NBSP(c[k])}</p>
                  </div>
                ))}
              </div>
              <p className="border-t-2 border-primary/20 px-3.5 py-2.5 text-base leading-snug lg:px-6 lg:text-lg">
                {a.despues.quien}: <strong className="font-bold">{c.quien.replace("Categoría III", "Categoría\u00a0III")}</strong>
              </p>
            </div>
          </div>
        </AlVer>
        <p className="mt-2 text-base leading-snug text-white/90">{elegido === "respaldo" ? a.rotuloOtro : a.rotulo}</p>
        <div className="mt-5 grid gap-x-12 gap-y-5 lg:grid-cols-2 lg:items-center">
          <p className="text-pretty text-xl font-bold leading-snug lg:text-[1.375rem] lg:leading-snug">{NBSP(a.dato)}</p>
          <p data-despeja className="flex items-center gap-4 border-y-2 border-secondary py-3 text-pretty text-lg leading-snug lg:gap-5 lg:text-xl lg:leading-snug">
            <Precaucion className="h-10 w-10 lg:h-12 lg:w-12" />
            <span>
              {a.grave[0]} <strong className="font-extrabold">{a.grave[1]}</strong>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
