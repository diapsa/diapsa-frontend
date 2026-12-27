import type { ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { Sintoma } from "./caso";
import { Ruido, Tibio } from "./piezas";
import Sospechosa from "./Sospechosa";

const Pista = ({ cual }: { cual: "ruido" | "calor" }) => (
  <svg viewBox="-40 -40 80 80" className="h-12 w-12 shrink-0 lg:h-14 lg:w-14" aria-hidden="true">
    {cual === "ruido" ? <Ruido en={[0, 34]} k={0.82} /> : <Tibio id="vbpista" en={[0, 0]} rx={34} ry={36} />}
  </svg>
);

/**
 * PorFuera
 * El mismo dibujo, con el mismo ruido, bajo el nombre de seis fallas: por fuera
 * no hay manera de saber cuál es. Cada uno abre su huella más abajo.
 */
export default function PorFuera({ fuera, fallas }: { fuera: ServiceVibraciones["fuera"]; fallas: ServiceVibraciones["fallas"]["lista"] }) {
  return (
    <section id="pistas" className="w-full scroll-mt-16 bg-white py-10 text-primary lg:py-9 [&_h2]:text-balance" aria-labelledby="vb-fuera">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="gap-x-10 md:grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:gap-x-14">
          <div>
            <Titulo id="vb-fuera" titulo={fuera.titulo} resalte={fuera.resalte} />
            <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{fuera.texto}</p>
            <ul data-despeja className="mt-4 grid gap-3 lg:mt-6 lg:gap-5">
              {fuera.pistas.map((p) => (
                <li key={p.id} className="flex items-center gap-3 text-lg leading-snug">
                  <Pista cual={p.id} />
                  <span>
                    <strong className="font-extrabold">{p.fuerte}</strong> {p.texto}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 md:mt-0">
            <p className="text-xl font-bold leading-tight tracking-tight lg:text-2xl">{fuera.podria}</p>
            <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-4 sm:gap-x-5 lg:gap-x-6">
              {fuera.nombres.map((id) => (
                <li key={id}>
                  <Sospechosa falla={id} nombre={fallas.find((f) => f.id === id)?.nombre ?? ""}>
                    <Sintoma />
                  </Sospechosa>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-gray-600">{fuera.rotulo}</p>
          </div>
        </div>
        <figure data-despeja className="mt-5 border-t-4 border-secondary pt-4 lg:flex lg:items-end lg:justify-between lg:gap-10">
          <blockquote className="max-w-[56rem] text-balance text-[1.875rem] font-extrabold leading-[1.08] tracking-[-.025em] lg:text-[2.75rem]">“{fuera.frase}”</blockquote>
          <figcaption className="mt-3 max-w-[13rem] shrink-0 text-balance text-base font-semibold leading-snug max-lg:max-w-none lg:mt-0 lg:pb-1.5">{fuera.credito}</figcaption>
        </figure>
      </div>
    </section>
  );
}
