import Image from "next/image";
import type { ServiceDron } from "@/types/servicio";

/**
 * DondeVuela
 * Qué se inspecciona y qué se encuentra en cada lugar, sobre su imagen. Las
 * dos más grandes son fotos reales; las demás son ilustraciones y lo dicen.
 */

// La primera ocupa los dos renglones; arriba van dos más y abajo tres.
const LUGAR = [
  "col-span-2 h-72 lg:col-span-4 lg:row-span-2 lg:h-auto",
  "col-span-2 h-56 lg:col-span-3 lg:h-auto",
  "h-64 lg:col-span-3 lg:h-auto",
  "h-64 lg:col-span-2 lg:h-auto",
  "h-64 lg:col-span-2 lg:h-auto",
  "h-64 lg:col-span-2 lg:h-auto",
];

export default function DondeVuela({ donde }: { donde: ServiceDron["donde"] }) {
  return (
    <section className="w-full bg-white py-10 lg:py-14" aria-labelledby="dron-donde">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 id="dron-donde" className="text-[2.2rem] font-extrabold uppercase leading-[.98] tracking-[-.025em] text-primary max-lg:px-1 lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
          {donde.titulo} <span className="block text-secondary">{donde.resalte}</span>
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-2 lg:mt-8 lg:auto-rows-[17.5rem] lg:grid-cols-10">
          {donde.lugares.map((l, i) => (
            <li key={l.nombre} className={`relative overflow-hidden bg-primary ${LUGAR[i]}`}>
              <Image
                src={l.foto.src}
                alt={l.foto.alt}
                fill
                sizes={i < 2 ? "(min-width: 64rem) 40vw, 100vw" : "(min-width: 64rem) 36vw, 75vw"}
                className="object-cover"
                style={{ objectPosition: l.encuadre }}
              />
              <div className={`absolute inset-0 bg-gradient-to-t from-primary to-transparent ${i === 0 ? "via-primary/85 via-26% to-52%" : "via-primary/85 via-50% to-88%"}`} aria-hidden="true" />
              {l.ilustracion && <span className="absolute left-0 top-0 bg-primary px-2 py-1 text-sm font-semibold leading-tight text-white">Imagen ilustrativa</span>}
              <div className="absolute inset-x-0 bottom-0 p-3 text-white lg:p-5">
                <h3 className={`font-extrabold leading-[1.05] tracking-tight ${i === 0 ? "text-[1.75rem] lg:text-[2.25rem]" : "text-lg lg:text-[1.375rem]"}`}>{l.nombre}</h3>
                <p className={`mt-1.5 leading-snug ${i === 0 ? "text-base lg:text-lg" : "text-sm lg:text-base lg:leading-snug"}`}>{l.fallas}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
