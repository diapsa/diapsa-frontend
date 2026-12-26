import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ClavePiezaBalanceo, ServiceBalanceo } from "@/types/servicio";
import EligePieza from "./EligePieza";
import { EnSuBase } from "./Maquinas";
import { CUADRO, CUADRO_BOTON, EnTaller, MEDIDAS, Marcas, SurtidoPiezas } from "./Piezas";
import Titulo from "./Titulo";

const Puntos = ({ puntos }: { puntos: string[] }) => (
  <ul className="mt-3 space-y-1.5">
    {puntos.map((p) => (
      <li key={p} className="flex gap-2 text-base leading-snug text-primary sm:gap-3 lg:text-[1.0625rem]">
        <span className="mt-[.45em] h-2 w-2 shrink-0 bg-secondary" aria-hidden="true" />
        {p}
      </li>
    ))}
  </ul>
);

/**
 * SitioTaller
 * Dónde se balancea: el mismo ventilador montado en su base, que es lo normal,
 * y suelto en taller. Después, qué piezas se pueden montar en la máquina.
 */
export default function SitioTaller({ lugar }: { lugar: ServiceBalanceo["lugar"] }) {
  const marcas = Object.fromEntries((Object.keys(MEDIDAS) as ClavePiezaBalanceo[]).map((k) => [k, <Marcas key={k} pieza={k} />])) as Record<ClavePiezaBalanceo, React.ReactNode>;
  return (
    <section id="sitio-o-taller" className="w-full scroll-mt-20 bg-white pt-10 lg:pt-14" aria-labelledby="bal-lugar">
      <SurtidoPiezas />
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="bal-lugar" titulo={lugar.titulo} resalte={lugar.resalte} />
        <div className="mt-4 grid grid-cols-2 gap-x-7 pb-8 sm:gap-x-14 lg:mt-6 lg:gap-x-20 lg:pb-10">
          {[
            { ...lugar.base, dibujo: <EnSuBase /> },
            { ...lugar.taller, dibujo: <EnTaller /> },
          ].map((o, i) => (
            <div key={o.titulo} className={`relative ${i ? "before:absolute before:inset-y-4 before:-left-3.5 before:w-px before:bg-gray-300 sm:before:-left-7 lg:before:-left-10" : ""}`}>
              <div role="img" aria-label={o.alt} className="mx-auto flex aspect-[1.656] max-w-[27rem] items-end">
                {o.dibujo}
              </div>
              <h3 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-tight text-primary">{o.titulo}</h3>
              <p className="mt-1 text-base leading-snug text-gray-700 lg:text-lg">{o.texto}</p>
              <Puntos puntos={o.puntos} />
            </div>
          ))}
        </div>
      </div>

      <div id="piezas-de-taller" className="scroll-mt-16 bg-[#eaf2f9] py-8 lg:py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <h3 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2.25rem]">{lugar.piezasTitulo}</h3>
          <p className="mt-1 text-base leading-snug text-gray-700 lg:text-lg">{lugar.piezasTexto}</p>
          <EligePieza
            grupos={lugar.grupos}
            limite={lugar.limite}
            whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`}
            cuadro={CUADRO}
            cuadroBoton={CUADRO_BOTON}
            marcas={marcas}
          />
          {lugar.salida && (
            <p className="mt-7 border-t border-primary/20 pt-4 text-base text-primary lg:text-lg">
              {lugar.salida.pregunta}{" "}
              <Link href={lugar.salida.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
                {lugar.salida.enlace}
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
