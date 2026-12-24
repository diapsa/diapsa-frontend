import Image from "next/image";
import Link from "next/link";
import { getStorageUrl } from "@/lib/api/config";
import type { Blog } from "@/types/post";
import temas from "@/data/inicio-blog.json";

/**
 * InicioBlog
 * El blog en la portada.
 *
 * Por qué así (2026-09-27): antes salía solo la entrada destacada del CMS
 * (una) en una rejilla de tres, con mucho hueco. Ahora: la entrada más
 * reciente en grande y las siguientes en una lista compacta con foto. Si el
 * CMS no responde, la sección no aparece.
 *
 * 2026-12-24: una guía por tema (data/inicio-blog.json). Salían juntas las
 * tres últimas, todas de vibraciones, y sus fotos parecían la misma.
 *
 * 2026-12-21: se quitó la ficha "Próximo webinar en línea", que llevaba a
 * /webinar con una fecha ya pasada (6 de octubre de 2026). Cuando haya
 * webinar nuevo, vuelve con su fecha.
 */

const fecha = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : null;

const TEMA = new Map(
  Object.entries(temas).flatMap(([tema, slugs]) => (Array.isArray(slugs) ? slugs.map((s) => [s, tema] as const) : [])),
);

/** La más nueva de cada tema; si faltan, se completa con las siguientes. */
function unaPorTema(guias: Blog[], cuantas: number) {
  const vistos = new Set<string>();
  const elegidas = guias.filter((g) => {
    const tema = TEMA.get(g.slug) ?? g.slug;
    return !vistos.has(tema) && vistos.add(tema);
  });
  return [...elegidas, ...guias.filter((g) => !elegidas.includes(g))].slice(0, cuantas);
}

function Flecha() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function InicioBlog({ entradas }: { entradas: Blog[] }) {
  // Las publicadas primero y de la más reciente a la más antigua.
  const lista = unaPorTema(
    [...entradas]
      .filter((e) => e.slug && e.title)
      .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? "")),
    4,
  );
  if (lista.length === 0) return null;
  const [principal, ...resto] = lista;
  const portada = (e: Blog) => getStorageUrl(e.cover_image) || "/images/fondo-mantenimiento.webp";

  return (
    // Fondo blanco (2026-11-15): con la portada recortada, el blog queda
    // justo después de los casos y las fotos de campo, las dos en gris, y
    // las tres franjas se leían como una sola.
    <section className="w-full bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Blog</span>
            <h2 className="text-3xl font-extrabold text-primary lg:text-4xl">
              GUÍAS TÉCNICAS <span className="text-secondary">DE CAMPO</span>
            </h2>
            <p className="mt-3 text-justify text-tertiary">
              Lo que aprendemos midiendo equipos, escrito para quien toma las decisiones de mantenimiento.
            </p>
          </div>
          <Link prefetch={false}
            href="/blog"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xs bg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-secondary hover:text-primary lg:self-auto"
          >
            Ver todo el blog <Flecha />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
          {/* La más reciente, en grande */}
          <Link prefetch={false}
            href={`/blog/${principal.slug}`}
            className="group relative flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-sm shadow-lg"
          >
            <Image
              src={portada(principal)}
              alt={principal.title}
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
            <div className="relative p-6 sm:p-8">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">Lo más reciente</span>
              {fecha(principal.published_at) && <p className="mt-4 text-sm text-white/70">{fecha(principal.published_at)}</p>}
              <h3 className="mt-1 text-2xl font-extrabold leading-tight text-white transition-colors group-hover:text-secondary lg:text-3xl">
                {principal.title}
              </h3>
              {principal.excerpt && <p className="mt-3 line-clamp-2 text-justify text-white/80">{principal.excerpt}</p>}
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-secondary">
                Leer la guía <Flecha />
              </span>
            </div>
          </Link>

          <div className="flex flex-col gap-4">
            {/* Las siguientes, en lista */}
            {resto.map((e) => (
              <Link prefetch={false}
                key={e.slug}
                href={`/blog/${e.slug}`}
                className="group flex min-h-32 flex-1 overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/10 transition-shadow hover:shadow-md"
              >
                <div className="relative w-32 shrink-0 overflow-hidden sm:w-52 lg:w-48">
                  <Image src={portada(e)} alt="" fill sizes="(min-width: 640px) 208px, 128px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex min-w-0 flex-col justify-center p-4">
                  {TEMA.has(e.slug) && <p className="text-sm font-bold text-secondary-dark">{TEMA.get(e.slug)}</p>}
                  <h3 className="mt-1 line-clamp-3 font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
                    {e.title}
                  </h3>
                </div>
              </Link>
            ))}

          </div>
        </div>
      </div>
    </section>
  );
}
