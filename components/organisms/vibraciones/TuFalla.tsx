import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ClaveFallaVibracion, ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Caratula from "./Caratula";
import EligeFalla, { type Equipo } from "./EligeFalla";
import { nivel } from "./espectros";
import { Huella } from "./Espectro";
import { EscalaIso } from "./Indicadores";
import Maquina from "./maquinas";
import css from "./vibraciones.module.css";

/** El momento fuerte: se elige la falla y cambian la gráfica, la máquina y lo que se hace. */
export default function TuFalla({ fallas }: { fallas: ServiceVibraciones["fallas"] }) {
  const { lista, puente, tambien } = fallas;
  const equipos = Object.fromEntries(
    lista.map((f) => [
      f.id,
      {
        maquina: <Maquina falla={f.id} titulo={`Máquina con ${f.tiene}. Se mueve: ${f.mueve}`} />,
        caratula: <Caratula falla={f.id} />,
        /* los dientes pegan en cada vuelta aunque el reductor esté bien */
        sana: <Caratula falla={f.id === "engranes" ? "engranes" : "sana"} sana />,
      } satisfies Equipo,
    ]),
  ) as Record<ClaveFallaVibracion, Equipo>;
  const iguales = fallas.iguales.map((id) => ({ id, nombre: lista.find((f) => f.id === id)?.nombre, valor: nivel(id) }));

  return (
    <section id="fallas" className="w-full scroll-mt-16 bg-primary py-10 text-white lg:py-8 [&_h2]:text-balance" aria-labelledby="vb-fallas">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-fallas" titulo={fallas.titulo} resalte={fallas.resalte} claro />
        <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{fallas.texto}</p>
        <EligeFalla fallas={fallas} equipos={equipos} whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`} />

        <div className="mt-6 items-center gap-x-12 gap-y-6 border-t border-white/25 pt-6 md:grid md:grid-cols-2">
          <ul className="grid grid-cols-4 gap-x-2 gap-y-4 max-[24rem]:grid-cols-2 lg:gap-x-5">
            {iguales.map((f) => (
              <li key={f.id} className="text-center">
                <Huella falla={f.id} className="mx-auto h-auto w-full max-w-28 lg:max-w-none" />
                <p className="mt-1.5 text-[1.75rem] font-extrabold leading-none tracking-tight lg:text-[2.25rem]">{f.valor.toFixed(1)}</p>
                <p className="mt-1 text-sm font-semibold leading-tight max-sm:tracking-tight lg:text-base">{f.nombre}</p>
              </li>
            ))}
          </ul>
          <div data-despeja className="mt-6 md:mt-0">
            <p className="text-[1.875rem] font-extrabold leading-[1.08] tracking-[-.025em] lg:text-[2.625rem]">
              {fallas.remate[0]} <span className="block text-secondary">{fallas.remate[1]}</span>
            </p>
            {/* las cuatro caen en el mismo lugar de la norma */}
            <div className="mt-3 max-w-[34rem] bg-white max-md:hidden px-4 pb-3 pt-2 text-primary">
              <p className="text-base font-semibold">Cuatro fallas, la misma lectura:</p>
              <EscalaIso valor={iguales[0].valor} />
            </div>
          </div>
        </div>

        <div data-despeja className="mt-6 grid gap-x-10 gap-y-3 border-t border-white/25 pt-4 text-base leading-snug lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1.25fr)]">
          <p className="font-bold">{fallas.confirma}</p>
          {/* en celular se pliega; siempre está en el HTML */}
          <details className={`${css.pliega} group`}>
            <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-extrabold focus-visible:outline-3 focus-visible:outline-white lg:py-0 [&::-webkit-details-marker]:hidden">
              {tambien.fuerte}
              <span className="text-2xl leading-none text-secondary transition-transform group-open:rotate-45 lg:hidden" aria-hidden="true">
                +
              </span>
            </summary>
            <p>{tambien.texto}</p>
          </details>
          <p className="text-xl font-bold leading-snug max-lg:mt-2">
            {puente.texto}{" "}
            <Link href="#medicion" className="underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
              {puente.enlace}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
