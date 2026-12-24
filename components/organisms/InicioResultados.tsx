import Image from "next/image";
import Link from "next/link";
import type { SuccessCase } from "@/types/post";
import { PORTADAS_CASOS } from "@/lib/portadas-casos";

/**
 * InicioResultados
 * La prueba, justo debajo del hero (2026-12-21): una franja compacta con las
 * cifras de los casos de éxito destacados del CMS y el enlace a cada uno.
 *
 * Por qué: el visor completo de casos (CasosDestacados) empieza a más de la
 * mitad de la portada y en Clarity la gente baja en promedio al 24 %, así
 * que casi nadie veía los resultados documentados. Aquí va lo esencial de
 * cada caso; la historia completa está en su página. Desde el 2026-12-23 el
 * visor ya no va en la portada: repetía estos mismos casos.
 *
 * De cada caso salen dos cifras: primero la de dinero y después la de
 * porcentaje. Solo entran los casos que tienen al menos una cifra de dinero
 * o de porcentaje: un caso cuyas cifras son "4 etapas" o "3 disciplinas" no
 * es un resultado y bajo este título se leía raro; en cuanto el CMS le
 * capture un ahorro o un porcentaje, entra solo. Las cifras son las que
 * están en el CMS; aquí no se escribe ninguna.
 *
 * Cada ficha lleva de fondo la portada de su caso (la misma que usa el visor
 * de casos: la propia de lib/portadas-casos o la del CMS), a la derecha y
 * fundida hacia el azul para que las cifras se lean sobre fondo liso.
 */

// Orden de las cifras: dinero, porcentaje, lo demás.
const peso = (numero: string) => (/USD|MXN|\$/i.test(numero) ? 0 : numero.includes("%") ? 1 : 2);

function Flecha() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function InicioResultados({ casos }: { casos: SuccessCase[] }) {
  const lista = casos.filter((c) => (c.success_case?.metrics ?? []).some((m) => peso(m.number) < 2)).slice(0, 3);
  if (lista.length === 0) return null;

  return (
    <section className="w-full bg-white" aria-labelledby="inicio-resultados">
      <div className="mx-auto max-w-7xl px-6 pt-8 lg:pt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">Resultados documentados</p>
            <h2 id="inicio-resultados" className="mt-1 text-xl font-extrabold leading-snug text-primary max-md:sr-only lg:text-2xl">
              Lo que encontramos y lo que se ahorró, medido en cada planta
            </h2>
          </div>
          <Link
            href="/casos-exito"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 transition-colors hover:text-secondary-dark"
          >
            Ver todos los casos <Flecha />
          </Link>
        </div>

        <ul className={`grid grid-cols-1 gap-3 md:gap-4 ${lista.length === 2 ? "md:grid-cols-2" : lista.length === 1 ? "" : "md:grid-cols-3"}`}>
          {lista.map((c) => {
            const sc = c.success_case;
            const [principal, segunda] = [...(sc.metrics ?? [])].sort((a, b) => peso(a.number) - peso(b.number));
            const propia = PORTADAS_CASOS[c.slug];
            const foto = propia?.src ?? c.cover_image;
            return (
              <li key={c.id}>
                <Link
                  href={`/casos-exito/${c.slug}`}
                  prefetch={false}
                  aria-label={`${sc.industry}: ${principal.number}, ${principal.label}. Ver el caso`}
                  className="group relative block h-full overflow-hidden rounded-sm bg-primary text-white shadow-md transition-shadow hover:shadow-xl"
                >
                  {foto && (
                    <span className="absolute inset-y-0 right-0 w-full md:w-[56%]" aria-hidden="true">
                      <Image
                        src={foto}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className={`object-cover transition-transform duration-700 group-hover:scale-105 ${propia?.posicion ?? ""}`}
                      />
                      <span className="absolute inset-0 bg-primary/85 md:bg-transparent md:bg-gradient-to-r md:from-primary md:via-primary/75 md:to-primary/25" />
                    </span>
                  )}
                  {/* Celular: una fila por caso, para que los tres quepan en
                      media pantalla y "cómo empezar" no se vaya muy abajo. */}
                  <span className="relative flex items-center justify-between gap-4 p-4 md:hidden">
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-widest text-secondary">{sc.industry}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-white/75">{principal.label}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-xl font-extrabold text-white">{principal.number}</span>
                  </span>

                  {/* Tableta y escritorio: tarjeta con dos cifras */}
                  <span className="relative hidden h-full flex-col p-5 md:flex">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">{sc.industry}</span>
                    <span className="mt-2 break-words text-3xl font-extrabold leading-none text-white lg:text-4xl">{principal.number}</span>
                    <span className="mt-1 text-sm leading-snug text-white/75">{principal.label}</span>
                    {segunda && (
                      <span className="mt-3 border-t border-white/15 pt-3 text-sm leading-snug text-white/75">
                        <span className="font-extrabold text-secondary">{segunda.number}</span> {segunda.label.toLowerCase()}
                      </span>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-secondary transition-transform group-hover:translate-x-1">
                      Ver el caso <Flecha />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
