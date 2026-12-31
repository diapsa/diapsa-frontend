import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import datos from "@/data/diapsa-start.json";
import Titulo from "../balanceo/Titulo";
import { Historial, Lista, Tablero } from "./Papeles";

const { queda: q } = datos;
type Pieza = (typeof q.piezas)[number];
const de = (id: string) => q.piezas.find((p) => p.id === id)!;

function Foto({ pieza, sizes, className }: { pieza: Pieza; sizes: string; className?: string }) {
  return <Image src={pieza.foto!.src} alt={pieza.foto!.alt} fill sizes={sizes} className={`object-cover ${className ?? ""}`} />;
}
/** Una pieza: lo que se ve y su título debajo. */
function Figura({ titulo, children, className }: { titulo: string; children: ReactNode; className: string }) {
  return (
    <figure className={`flex flex-col ${className}`}>
      <div className="relative flex-1 overflow-hidden">{children}</div>
      <figcaption className="mt-2 text-lg font-bold leading-tight lg:mt-2.5 lg:text-xl lg:leading-tight">{titulo}</figcaption>
    </figure>
  );
}

/** Lo que la planta conserva: su gente, midiendo de verdad, y sus papeles. */
export default function Queda() {
  const chica = "max-lg:w-[78%] max-lg:max-w-[22rem] max-lg:shrink-0 max-lg:snap-start";
  return (
    <section id="queda" aria-labelledby="st-queda" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:py-11">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="st-queda" titulo={q.titulo} resalte={q.resalte} claro />
        <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[17.5rem_17.5rem] lg:gap-x-5 lg:gap-y-5">
          <Figura titulo={de("gente").titulo} className="max-lg:aspect-[5/4] lg:row-span-2">
            <Foto pieza={de("gente")} sizes="(min-width: 64rem) 28rem, 100vw" className="object-[50%_35%]" />
          </Figura>
          <div role="region" aria-label={q.grupo} tabIndex={0} className="focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:-mx-5 max-lg:mt-5 max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-5 max-lg:gap-4 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-4 sm:max-lg:-mx-6 sm:max-lg:scroll-px-6 sm:max-lg:px-6 lg:contents">
            <Figura titulo={de("lista").titulo} className={`${chica} max-lg:h-66`}>
              <Lista filas={de("lista").filas as string[][]} lector={de("lista").lector!} />
            </Figura>
            <Figura titulo={de("ruta").titulo} className={`${chica} max-lg:h-66`}>
              <Foto pieza={de("ruta")} sizes="(min-width: 64rem) 25rem, 78vw" />
            </Figura>
            <Figura titulo={de("historial").titulo} className={`${chica} max-lg:h-66`}>
              <Historial rotulos={de("historial").rotulos!} lector={de("historial").lector!} />
            </Figura>
            <Figura titulo={de("tablero").titulo} className={`${chica} max-lg:h-66`}>
              <Tablero filas={de("tablero").filas as unknown as Parameters<typeof Tablero>[0]["filas"]} meta={de("tablero").meta!} lector={de("tablero").lector!} />
            </Figura>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 lg:mt-5 lg:flex-row-reverse lg:items-baseline lg:justify-between">
          <p className="text-sm leading-none text-white/90">{q.rotulo}</p>
          <p className="text-lg leading-snug lg:text-xl lg:leading-tight">
            {q.idap.texto}{" "}
            <Link href={q.idap.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
              {q.idap.enlace}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
