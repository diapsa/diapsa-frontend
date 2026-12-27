import Link from "next/link";
import type { ServiceTierras } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { DibujoEstatica } from "./casos";
import { DibujoPlano } from "./plano";
import { IconoPunto } from "./puntos";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark";

/**
 * Norma
 * Si le toca y qué registro le pueden pedir: es el único apartado que habla de
 * la norma. La hoja trae el croquis que se abre en el siguiente.
 */
export default function Norma({ norma, plano }: { norma: ServiceTierras["norma"]; plano: ServiceTierras["resultado"] }) {
  const { hoja, margen, pararrayos, dictamen } = norma;
  return (
    <section id="norma" className="w-full scroll-mt-16 bg-white py-10 text-primary lg:py-12" aria-labelledby="tf-norma">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="[&_span]:inline-block">
          <Titulo id="tf-norma" titulo={norma.titulo} resalte={norma.resalte} />
        </div>
        <div className="mt-2 grid grid-cols-1 gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
          <div>
            <p className="max-w-[34rem] text-balance text-lg leading-snug text-gray-700">{norma.texto}</p>
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-x-3 lg:gap-x-5">
              {norma.casos.map((c, i) => (
                <div key={c.id} className={i ? "col-start-3" : ""}>
                  <div className="flex h-[8rem] items-end justify-center lg:h-[10.5rem]">{c.id === "inflamables" ? <IconoPunto punto="tanque" className="h-full w-auto max-w-full" /> : <DibujoEstatica className="h-full w-auto max-w-full" />}</div>
                  <h3 className="mt-3 text-lg font-extrabold leading-tight tracking-tight lg:text-xl lg:leading-tight">{c.titulo}</h3>
                  <p className="mt-1 text-base leading-snug text-gray-700">{c.texto}</p>
                </div>
              ))}
              <p className="col-start-2 row-start-1 mt-[3.25rem] flex h-10 w-10 items-center justify-center self-start rounded-full bg-primary text-lg font-extrabold text-white lg:mt-[4.25rem]">o</p>
            </div>
            <div className="mt-6 space-y-2 border-t border-primary/20 pt-4 text-base leading-snug lg:text-[1.0625rem]">
              {[pararrayos, dictamen].map((d) => (
                <p key={d.pregunta}>
                  <strong className="font-extrabold">{d.pregunta}</strong> {d.texto}
                </p>
              ))}
              <p className="pt-1">
                <Link href={norma.enlace.href} prefetch={false} className={LIGA}>
                  {norma.enlace.texto}
                </Link>
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{hoja.subtitulo}</h3>
            <p className="mt-1 text-base leading-snug text-gray-700">{hoja.nota}</p>
            <div className="relative mt-4">
              {/* las hojas de abajo */}
              <div className="absolute inset-0 translate-x-2 translate-y-2 border border-primary/30 bg-[#dde8f0]" aria-hidden="true" />
              <div className="relative border border-primary/40 bg-white">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 bg-primary px-4 py-3 text-white lg:px-6">
                  <p className="text-lg font-extrabold leading-tight">{hoja.titulo}</p>
                  <p className="text-sm font-semibold">{hoja.norma}</p>
                </div>
                <ol className="divide-y divide-primary/15 px-4 lg:px-6">
                  {hoja.renglones.map((r, i) => (
                    <li key={r} className="flex items-center gap-4 py-2.5 text-base leading-snug lg:text-[1.0625rem]">
                      <span className="w-4 shrink-0 text-lg font-extrabold" aria-hidden="true">
                        {i + 1}
                      </span>
                      {i === hoja.croquis.renglon ? (
                        <a href={hoja.croquis.href} className="group flex flex-1 items-center justify-between gap-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                          <span>
                            {r}. <span className={`${LIGA} inline-block group-hover:text-secondary-dark`}>{hoja.croquis.texto}</span>
                          </span>
                          <span className="block w-[7.5rem] shrink-0 border border-primary/40 lg:w-[10rem]">
                            <DibujoPlano formato="ancho" mini puntos={plano.puntos} zonas={plano.zonas} sinLectura="" />
                          </span>
                        </a>
                      ) : (
                        r
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <ul className="mt-6 grid gap-x-6 gap-y-2.5 text-base leading-snug sm:grid-cols-3">
              {margen.map(([fuerte, resto]) => (
                <li key={fuerte} className="border-l-4 border-primary pl-3">
                  <strong className="font-extrabold">{fuerte}</strong> {resto}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 text-sm leading-snug text-gray-600">{norma.aviso}</p>
      </div>
    </section>
  );
}
