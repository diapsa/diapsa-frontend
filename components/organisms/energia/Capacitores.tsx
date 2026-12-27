import Link from "next/link";
import type { ServiceEnergia } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EnMovimiento from "../vibraciones/EnMovimiento";
import EnchufaBanco from "./EnchufaBanco";
import css from "./energia.module.css";
import { Columpio, CurvaResonancia, EscenaBanco, Tamano } from "./Resonancia";

const TAMANOS = [250, 500, 750];

/** El giro: comprar capacitores sin medir puede empeorar la onda, y por qué. */
export default function Capacitores({ banco }: { banco: ServiceEnergia["banco"] }) {
  const { columpio, tamano, ya, ingeniero } = banco;
  return (
    <section id="capacitores" className="w-full scroll-mt-16 bg-primary pt-6 text-white lg:pt-6 [&_h2]:text-balance" aria-labelledby="en-capacitores">
      <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-6 lg:pb-5">
        <Titulo id="en-capacitores" titulo={banco.titulo} resalte={banco.resalte} claro />
        <p className="mt-2 text-[1.0625rem] leading-snug lg:text-xl">{banco.texto}</p>
        <EnchufaBanco banco={{ posiciones: banco.posiciones, lecturas: banco.lecturas, texto: banco.texto }}>
          <div className="sm:hidden">
            <EscenaBanco banco="sin" forma="chica" titulo={banco.alt} />
          </div>
          <div className="max-sm:hidden">
            <EscenaBanco banco="sin" titulo={banco.alt} />
          </div>
        </EnchufaBanco>

        <div data-despeja className="mt-3 items-center gap-x-12 border-t border-white/25 pt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-4 lg:grid-cols-[11rem_minmax(0,1fr)] xl:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-x-6">
            <EnMovimiento sobre="marino" className="lg:pl-12" boton="left-0 top-0 max-lg:left-9 max-lg:top-full">
              <Columpio />
            </EnMovimiento>
            <div>
              <h3 className="text-[1.375rem] font-extrabold leading-tight tracking-tight lg:text-[1.75rem] lg:leading-tight">{columpio.titulo}</h3>
              <p className="mt-1 text-base leading-snug lg:text-[1.0625rem] lg:leading-snug">
                {columpio.texto} <strong className="font-extrabold text-secondary">{columpio.fuerte}.</strong>
              </p>
            </div>
          </div>
          {/* en celular se pliega */}
          <details className={`${css.pliega} group max-lg:mt-3 max-lg:border-t max-lg:border-white/25`}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold focus-visible:outline-3 focus-visible:outline-white lg:min-h-0 lg:text-[1.75rem] lg:font-extrabold lg:leading-tight lg:tracking-tight [&::-webkit-details-marker]:hidden">
              {tamano.titulo}
              <span aria-hidden="true" className="text-2xl font-extrabold leading-none text-secondary transition-transform duration-200 group-open:rotate-45 lg:hidden">
                +
              </span>
            </summary>
            <div className="grid items-center gap-x-6 gap-y-2 max-lg:pb-4 sm:max-lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <p className="text-base leading-snug lg:text-[1.0625rem] lg:leading-snug">
                {tamano.texto} {tamano.nota}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {TAMANOS.map((k) => (
                  <Tamano key={k} kvar={k} />
                ))}
              </div>
            </div>
          </details>
        </div>

        <div data-despeja className="items-center gap-x-10 border-t border-white/25 pt-3 lg:mt-2 lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
          <p className="text-[2.1rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:whitespace-nowrap lg:text-[2.75rem]">
            {banco.remate[0]} <span className="text-secondary max-lg:block">{banco.remate[1]}</span>
          </p>
          <div className="mt-2.5 space-y-1 text-base leading-snug lg:mt-0">
            <p>{banco.justicia}</p>
            <p>
              <strong className="font-extrabold">{ya.fuerte}</strong> {ya.texto}{" "}
              <Link href={ya.enlace.href} prefetch={false} className="inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                {ya.enlace.texto}
              </Link>
            </p>
          </div>
        </div>

        <details className="group mt-3 border-y border-white/25">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold focus-visible:outline-3 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
            {ingeniero.titulo}
            <span aria-hidden="true" className="text-2xl font-extrabold leading-none text-secondary transition-transform duration-200 group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="items-center gap-x-12 gap-y-4 pb-5 pt-1 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="space-y-2.5 text-base leading-snug lg:text-lg lg:leading-snug">
              {ingeniero.textos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="max-lg:mt-4">
              <div className="sm:hidden">
                <CurvaResonancia forma="alta" titulo="Cuántas veces crece cada armónico con el banco solo y con reactor" />
              </div>
              <div className="max-sm:hidden">
                <CurvaResonancia titulo="Cuántas veces crece cada armónico con el banco solo y con reactor" />
              </div>
            </div>
          </div>
        </details>
        <p className="mt-3 text-sm leading-snug text-white/80">{banco.rotulo}</p>
      </div>
    </section>
  );
}
