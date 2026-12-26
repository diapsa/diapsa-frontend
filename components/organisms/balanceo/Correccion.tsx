import Link from "next/link";
import type { ServiceBalanceo } from "@/types/servicio";
import ClipDron from "../dron/ClipDron";
import ConPausa from "./ConPausa";
import GiraYCompensa from "./GiraYCompensa";
import Titulo from "./Titulo";

/* Los videos traen su propio marco; aquí solo se enseña la parte que importa,
   de 48.4 % de ancho por 64.4 % de alto, para que se lea sin acercarse. */
const AUMENTO = 1.552;
function acercar({ x, y }: { x: number; y: number }) {
  const inicio = x > 25 ? 25 : 0;
  return {
    encuadre: inicio ? "100% 50%" : "0% 50%",
    acercar: `scale(${AUMENTO}) translate(${(-(x - inicio) / 0.75).toFixed(2)}%, ${-y}%)`,
  };
}

/** Cómo se corrige cada causa, en el mismo orden en que se presentaron. */
export default function Correccion({ correccion }: { correccion: ServiceBalanceo["correccion"] }) {
  return (
    <section id="como-se-corrige" className="w-full scroll-mt-20 bg-primary py-10 text-white lg:py-14" aria-labelledby="bal-correccion">
      <div className="mx-auto max-w-7xl">
        <div className="px-5 sm:px-6">
          <Titulo id="bal-correccion" titulo={correccion.titulo} resalte={correccion.resalte} claro />
        </div>
        <ol className="mt-6 grid gap-9 px-5 sm:px-6 lg:mt-8 lg:grid-cols-3 lg:gap-8">
          {correccion.items.map((c) => (
            <li key={c.id} className="sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-center sm:max-lg:gap-x-7">
              <div className="relative aspect-[6/5] overflow-hidden bg-white">
                {c.video ? (
                  <ClipDron clip={{ src: `${c.video.src}.mp4`, poster: `${c.video.src}.jpg`, alt: `${c.descripcion}. Ejemplo con datos ilustrativos` }} sizes="(min-width: 64rem) 820px, 170vw" {...acercar(c.video.recorte)} />
                ) : (
                  <ConPausa>
                    <GiraYCompensa alt={`${c.descripcion}. Ejemplo con datos ilustrativos`} />
                  </ConPausa>
                )}
              </div>
              <div>
                <h3 className="mt-4 text-base font-bold leading-tight text-secondary lg:text-lg">{c.servicio}</h3>
                <p className="mt-1 text-[1.5rem] font-extrabold leading-[1.1] tracking-tight lg:min-h-[2.2em] lg:text-[1.75rem]">{c.frase}</p>
                <p className="mt-2 text-base leading-snug text-white/90 lg:min-h-[4.5rem] lg:text-[1.0625rem]">{c.texto}</p>
                <p className="mt-3 border-t border-white/25 pt-3 text-base leading-snug lg:min-h-[3.75rem] text-white/90">
                  <strong className="font-extrabold text-white">Para:</strong> {c.para}
                </p>
                <Link href={c.guia.href} prefetch={false} className="mt-1 inline-flex min-h-11 items-center self-start font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary">
                  {c.guia.texto}
                </Link>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 px-5 text-sm text-white/80 sm:px-6">{correccion.rotulo}</p>
      </div>
    </section>
  );
}
