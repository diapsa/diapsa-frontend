import Link from "next/link";
import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EligeEquipo from "./EligeEquipo";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Qué se decide en cada equipo de la planta con el informe en la mano. */
export default function TuEquipo({ equipos }: { equipos: ServiceTermo["equipos"] }) {
  const { seguridad, tambien } = equipos;
  return (
    <section id="equipos" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:py-11 max-lg:[&_h2>span]:block" aria-labelledby="tm-equipos-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-equipos-t" titulo={equipos.titulo} resalte={equipos.resalte} claro />
        <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{equipos.texto}</p>
        <EligeEquipo lista={equipos.lista} />
        <p className="mt-2 text-sm leading-snug text-white/80">{equipos.rotulo}</p>

        <div data-despeja className="mt-5 space-y-2 border-t border-white/25 pt-4 text-base leading-snug lg:mt-6 lg:pt-5 lg:text-lg lg:leading-snug">
          <p>
            {seguridad.antes}
            <Link href={seguridad.href} prefetch={false} className={LIGA}>
              {seguridad.texto}
            </Link>
            {seguridad.despues}
          </p>
          <p>
            {tambien.map((t) => (
              <span key={t.href} className="max-lg:block max-lg:not-first:mt-2">
                {t.pregunta}{" "}
                <Link href={t.href} prefetch={false} className={LIGA}>
                  {t.texto}
                </Link>
                .{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
