import Image from "next/image";
import type { CSSProperties } from "react";
import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import ValvulaCerrada from "./valvula";

/** Ancho y alto de cada imagen: la columna de cada una va en proporción, y así quedan del mismo alto. */
const MEDIDAS: [number, number][] = [
  [1000, 882],
  [900, 567],
  [250, 210],
];
const COLUMNAS = MEDIDAS.map(([an, al]) => `minmax(0,${(an / al).toFixed(3)}fr)`).join(" ");

/** Un caso real y corto, con el desenlace en el título. */
export default function Caso({ caso }: { caso: ServiceTermo["caso"] }) {
  return (
    <section id="rastro" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-11 max-lg:[&_h2]:text-balance lg:[&_h2>span]:block lg:[&_h2>span]:w-fit" aria-labelledby="tm-caso-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-caso-t" titulo={caso.titulo} resalte={caso.resalte} />
        <div className="mt-4 items-start gap-x-10 lg:mt-6 lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
          <div className="text-lg leading-snug lg:text-xl lg:leading-snug">
            <p>{caso.texto}</p>
            <p className="mt-3 border-l-4 border-secondary pl-4 font-extrabold lg:mt-5 lg:text-2xl lg:leading-tight lg:tracking-tight">{caso.resuelve}</p>
          </div>
          <div data-despeja className="max-lg:mt-5">
            <ol className="grid gap-3 lg:[grid-template-columns:var(--columnas)]" style={{ "--columnas": COLUMNAS } as CSSProperties}>
              {caso.pasos.map((p, i) => (
                <li key={p.pie}>
                  <figure className="max-lg:grid max-lg:grid-cols-2 max-lg:items-center max-lg:gap-x-4">
                    {p.src ? (
                      <Image src={p.src} alt={p.alt} width={MEDIDAS[i][0]} height={MEDIDAS[i][1]} sizes="(min-width: 64rem) 22rem, 50vw" className="block h-auto w-full" />
                    ) : (
                      <ValvulaCerrada id="tm-v" titulo={p.alt} className="h-auto w-full" />
                    )}
                    <figcaption className="flex items-start gap-2.5 text-lg font-extrabold leading-tight tracking-tight lg:mt-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-base leading-none" aria-hidden="true">{i + 1}</span>
                      <span className="mt-0.5 text-balance">{p.pie}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm leading-snug text-gray-600">{caso.rotulo}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
