import Link from "next/link";
import type { ReactNode } from "react";
import type { ServiceAcusticos } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Dias from "./Dias";
import { LIGA } from "./estilos";
import Mes from "./Mes";
import Precaucion from "./Precaucion";
import Prueba from "./Prueba";
import css from "./acusticos.module.css";

const DICE = "text-[1.4rem] font-extrabold leading-[1.12] tracking-tight lg:text-[1.65rem] lg:leading-[1.12]";

/** Un renglón de la hoja: la pregunta que te hacen, lo que hoy puedes decir, tachado, y la respuesta. */
function Renglon({ pregunta, antes, children }: { pregunta: string; antes: string; children: ReactNode }) {
  return (
    <div className="border-t border-primary/25 py-3.5 lg:grid lg:grid-cols-[9.5rem_minmax(0,1fr)] xl:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-x-6 lg:py-4">
      <dt className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg font-bold leading-tight lg:block">
        {pregunta} <del className={`${css.tacha} text-base font-semibold text-gray-700 lg:mt-1 lg:block lg:w-fit`}>{antes}</del>
      </dt>
      <dd className="max-lg:mt-1.5">{children}</dd>
    </div>
  );
}

/** La hoja que se lleva a la junta: con qué pedir el paro, o con qué seguir. */
export default function Junta({ junta, meses, sonido }: { junta: ServiceAcusticos["junta"]; meses: string[]; sonido: ServiceAcusticos["sonido"] }) {
  const { hoja, quien, seguridad } = junta;
  const { desde, crece, sabes, hacemos } = hoja;
  return (
    <section id="junta" className="w-full scroll-mt-16 overflow-hidden bg-[#002338] py-9 text-white lg:scroll-mt-20 lg:py-11 [&_h2>span]:block" aria-labelledby="au-junta-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="gap-x-12 lg:grid xl:gap-x-14 lg:grid-cols-[minmax(0,1fr)_35rem] xl:grid-cols-[minmax(0,1fr)_44rem] lg:grid-rows-[auto_1fr]">
          <div>
            <Titulo id="au-junta-t" titulo={junta.titulo} resalte={junta.resalte} claro />
            <p className="mt-3 text-lg leading-snug text-white/90 lg:text-xl lg:leading-snug">{junta.texto}</p>
          </div>

          <div className="max-lg:mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <article data-despeja aria-label={hoja.nombre} className={`${css.hoja} relative bg-white px-4 pb-4 pt-5 text-primary sm:px-6 lg:px-8 lg:pb-5 lg:pt-7`}>
              <h3 className="pb-3 text-[min(1.6rem,6.6vw)] font-extrabold leading-none tracking-tight lg:text-[2rem] lg:leading-none">{hoja.nombre}</h3>
              <dl>
                <Renglon {...desde}><p className={DICE}><Mes texto={desde.respuesta} meses={meses} /></p></Renglon>
                <Renglon {...crece}>
                  <div className="items-end gap-x-6 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <p className={`${DICE} sm:self-start`}>{crece.respuesta}</p>
                    <div className="max-sm:mt-2"><Dias cuenta={crece.cuenta} textos={crece.dias} titulo={crece.alt} /></div>
                  </div>
                </Renglon>
                <Renglon {...hacemos}>
                  <p className={DICE}>{hacemos.respuesta}</p>
                  <p className="mt-1 text-lg leading-snug">{hacemos.texto}</p>
                </Renglon>
                <Renglon {...sabes}><Prueba sabes={sabes} sonido={sonido} /></Renglon>
              </dl>
              <p className="border-t-2 border-primary pt-3 text-base font-bold leading-snug">{hoja.pie}</p>
            </article>
            <p className="mt-4 text-sm leading-snug text-white/80">{junta.rotulo[0]} <span className="au-js">{junta.rotulo[1]}</span></p>
          </div>

          <div data-despeja className="mt-6 lg:mt-9 lg:flex lg:flex-col lg:items-start">
            <h3 className="text-[1.45rem] font-extrabold leading-tight tracking-tight lg:text-[1.75rem] lg:leading-tight">{quien.titulo}</h3>
            <p className="mt-1.5 text-lg leading-snug text-white/90">
              {quien.texto} <Link href={quien.liga.href} prefetch={false} className={`${LIGA} inline-block py-1`}>{quien.liga.texto}</Link>
            </p>
            <a href="#contacto" className="mt-3 inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-12 text-lg font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-sm:w-full lg:mb-7">
              {junta.boton}
            </a>
            {/* un crujido desde dentro no espera a ningún aviso */}
            <p className="mt-7 flex items-center gap-4 border-y-2 border-secondary py-3 text-base leading-snug lg:mb-9 lg:mt-auto lg:text-lg lg:leading-snug">
              <Precaucion className="h-10 w-10" />
              <span><strong className="font-extrabold">{seguridad[0]}</strong> {seguridad[1]}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
