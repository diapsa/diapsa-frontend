import Image from "next/image";
import Link from "next/link";
import datos from "@/data/industrias.json";
import detalles from "@/data/inicio-industrias.json";
import { getIndustria } from "@/lib/industrias";

/**
 * InicioIndustrias
 * Las industrias que atiende DIAPSA en un mosaico de fotos: las once a la
 * vista y cada una lleva a su página. Sustituye a la lista con una sola foto
 * (2026-12-24): se veía un giro a la vez y la foto quedaba casi vacía.
 *
 * Con cursor, al pasar por una se leen sus equipos críticos. En pantallas
 * táctiles va solo el nombre: esos datos están en la página de la industria.
 *
 * El nombre y el orden salen de data/industrias.json, la foto de la página de
 * cada industria (lib/industrias.ts) y los equipos de
 * data/inicio-industrias.json. El id "industrias" lo usan las migas de las
 * páginas de industria.
 */

const FICHAS = datos.industrias.flatMap(({ nombre, slug }) => {
  const foto = getIndustria(slug)?.hero.foto;
  const equipos = (detalles as unknown as Record<string, { equipos: string[] }>)[slug]?.equipos;
  return foto && equipos ? [{ nombre, slug, foto, equipos }] : [];
});

/**
 * Once fotos sin huecos: en 2, 3 y 4 columnas la primera ocupa dos lugares
 * (12 casillas); en 5 columnas la primera ocupa cuatro y la última dos (15).
 */
const lugar = (i: number) =>
  i === 0 ? "col-span-2 xl:row-span-2" : i === FICHAS.length - 1 ? "xl:col-span-2" : "";

export default function InicioIndustrias() {
  return (
    <section id="industrias" className="w-full scroll-mt-24 bg-white py-12 lg:py-16" aria-labelledby="inicio-industrias">
      <div className="mx-auto max-w-7xl px-6">
        <h2 id="inicio-industrias" className="text-3xl font-extrabold leading-tight text-primary lg:text-4xl">
          CONOCEMOS <span className="text-secondary">TU INDUSTRIA</span>
        </h2>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-tertiary">
          Cada giro tiene sus equipos críticos y sus modos de falla. Entra al tuyo.
        </p>
        <ul className="mt-7 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] md:grid-cols-3 lg:grid-cols-4 xl:auto-rows-[12rem] xl:grid-cols-5">
          {FICHAS.map((f, i) => (
            <li key={f.slug} className={lugar(i)}>
              <Link
                href={`/industrias/${f.slug}`}
                prefetch={false}
                className="group relative flex h-full flex-col justify-end overflow-hidden rounded-lg bg-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <Image
                  src={f.foto.src}
                  alt=""
                  fill
                  sizes={
                    i === 0
                      ? "(min-width: 1280px) 490px, (min-width: 1024px) 50vw, (min-width: 768px) 66vw, 100vw"
                      : "(min-width: 1280px) 340px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  }
                  className="object-cover object-[70%_50%] motion-safe:transition-transform motion-safe:duration-500 visor:motion-safe:group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#001526]/90 via-[#001526]/25 to-transparent" aria-hidden="true" />
                <span
                  className="absolute inset-0 hidden bg-[#001526]/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 visor:block"
                  aria-hidden="true"
                />
                <span className="relative block p-3 sm:p-4">
                  <span className={`block font-extrabold leading-tight text-white ${i === 0 ? "text-xl xl:text-3xl" : "text-base sm:text-lg"}`}>
                    {f.nombre}
                  </span>
                  <span className="hidden grid-rows-[0fr] opacity-0 transition-all duration-300 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none visor:grid">
                    <span className="block overflow-hidden">
                      {f.equipos.map((e) => (
                        <span key={e} className={`block font-medium leading-snug text-white first:pt-2 ${i === 0 ? "text-base" : "text-sm"}`}>
                          {e}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
