import Link from "next/link";
import type { EquipoContinuo, ServiceContinuo } from "@/types/servicio";
import { NBSP } from "../ultrasonido/textos";
import css from "./continuo.module.css";

/** Lo que contesta la página: qué se pierde, con qué se vigila y a dónde seguir. `molde` solo aparta el lugar. */
export default function Respuesta({ planta, id, molde }: { planta: ServiceContinuo["planta"]; id?: EquipoContinuo; molde?: boolean }) {
  const r = planta.respuestas[id ?? "vacio"];
  const dos = (r.con?.length ?? 0) > 1;
  const quieto = molde ? -1 : undefined;
  return (
    <div className={`col-start-1 row-start-1 flex flex-col px-3.5 py-4 lg:px-7 lg:py-6 ${molde ? "invisible max-lg:hidden" : ""}`} aria-hidden={molde || undefined} aria-live={molde ? undefined : "polite"}>
      <div key={id ?? "vacio"} className={`${molde ? "" : css.entra} flex flex-1 flex-col ${id ? "" : "lg:justify-center"}`}>
        <p className={`text-balance font-extrabold leading-[1.05] tracking-[-.03em] ${id ? "text-[1.75rem] lg:text-[2.125rem]" : "text-[2rem] lg:text-[3rem] lg:leading-none"}`}>{NBSP(r.grande)}</p>
        <div className={id ? "mt-1.5 lg:mt-2.5" : "mt-2.5 flex items-center gap-3.5 lg:mt-4 lg:gap-4"}>
          {!id && (
            <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0 max-lg:rotate-90 lg:h-13 lg:w-13" aria-hidden="true">
              <circle cx="20" cy="20" r="20" fill="#fc9f01" />
              <path d="M29 20H12M19 12.6L11.4 20L19 27.4" fill="none" stroke="#002e46" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <p className={`text-pretty text-lg leading-snug ${id ? "" : "lg:text-xl lg:leading-snug"}`}>{NBSP(r.texto)}</p>
        </div>
        {!id && (
          <div className="mt-4 lg:mt-7">
            <p className="text-base font-bold leading-tight">{planta.directo.titulo}</p>
            <ul className="mt-1.5 divide-y divide-primary/20 border-y border-primary/20">
              {planta.directo.enlaces.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} prefetch={false} className="flex min-h-11 items-center justify-between gap-3 text-lg font-bold leading-tight tracking-tight transition-colors hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-primary">
                    {e.texto}
                    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-secondary-dark" aria-hidden="true">
                      <path d="M7.5 3.5L14 10L7.5 16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {r.con && (
          <div className="mt-3 border-t-2 border-primary/25 pt-2.5 lg:mt-5 lg:pt-4">
            <p className="text-base font-bold leading-tight">{r.etiqueta}</p>
            <div className={dos ? "mt-1.5 grid grid-cols-2 gap-x-4 lg:gap-x-5" : "mt-0.5"}>
              {r.con.map((c) => (
                <div key={c.nombre} className={`flex flex-col ${dos ? "border-l-4 border-secondary pl-2.5" : ""}`}>
                  <p className={`font-extrabold leading-tight tracking-tight ${dos ? "text-xl leading-[1.1]" : "text-2xl lg:text-[1.75rem]"}`}>{c.nombre}</p>
                  <p className={`mt-1 text-pretty leading-snug ${dos ? "text-base leading-snug" : "text-base lg:text-lg lg:leading-snug"}`}>{NBSP(c.donde)}</p>
                  <Link href={c.href} prefetch={false} tabIndex={quieto} className="mt-auto inline-flex min-h-9 items-center self-start pt-1 text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:text-lg lg:leading-tight">
                    {c.enlace}
                  </Link>
                </div>
              ))}
            </div>
            {r.nota && (
              <p className="mt-2 text-pretty text-base leading-snug lg:mb-3">{NBSP(r.nota)}{" "}
                {r.notaEnlace && (
                  <Link href={r.notaEnlace.href} prefetch={false} tabIndex={quieto} className="whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    {r.notaEnlace.texto}
                  </Link>
                )}
              </p>
            )}
          </div>
        )}
        {r.boton && (
          <a href="#contacto" tabIndex={quieto} data-cotiza className="mt-3 inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:mt-auto lg:self-start">
            {r.boton}
          </a>
        )}
      </div>
    </div>
  );
}
