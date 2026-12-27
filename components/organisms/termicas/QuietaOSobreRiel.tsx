import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceRiel } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { BandaConQuietas, CORTA, LARGA, SurtidoBandaLarga } from "./BandaLarga";
import Dudas from "./Dudas";
import MueveRodillo from "./MueveRodillo";
import { BandaConRiel, RielDeCerca, SurtidoRiel } from "./SobreRiel";

const TRAMOS = [
  { tramo: LARGA, clase: "max-sm:hidden lg:contents" },
  /* en celular, más corta: los rodillos se distinguen */
  { tramo: CORTA, clase: "sm:hidden" },
];

/**
 * QuietaOSobreRiel
 * La misma banda dos veces y un solo rodillo dañado que el lector mueve:
 * arriba dos cámaras quietas, abajo una que la recorre. En computadora el
 * control y las dos bandas caben juntos en la pantalla. Solo se monta si el
 * servicio trae ese dato.
 */
export default function QuietaOSobreRiel({ riel }: { riel: ServiceRiel }) {
  const { quieta, sobreRiel, cotizar } = riel;
  return (
    <section id="toda-la-banda" className="w-full scroll-mt-16 bg-primary py-10 text-white" aria-labelledby="cam-banda">
      <SurtidoBandaLarga />
      <SurtidoRiel tramos={[LARGA, CORTA]} />
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:grid lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] lg:items-end lg:gap-x-12">
          {/* en un renglón, para que quepan juntos el control y las dos bandas */}
          <div className="lg:[&_h2]:text-[clamp(2.2rem,3.6vw,3.07rem)]">
            <Titulo id="cam-banda" titulo={riel.titulo} resalte={riel.resalte} claro />
            <p className="mt-2 text-lg leading-snug text-white/90">{riel.texto}</p>
          </div>
          {TRAMOS.map(({ tramo, clase }) => (
            <div key={tramo.id} className={clase}>
              <MueveRodillo
                id={tramo.id}
                estaciones={tramo.estaciones}
                control={riel.control}
                alt={riel.alt}
                quieta={quieta}
                movil={sobreRiel}
                dibujoQuieta={<BandaConQuietas tramo={tramo} />}
                dibujoMovil={<BandaConRiel tramo={tramo} />}
              />
            </div>
          ))}
        </div>
        <p className="mt-1 text-sm leading-snug text-white/80">{riel.rotulo}</p>

        <div className="mt-5 grid grid-cols-1 gap-x-12 gap-y-6 border-t border-white/25 pt-5 md:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.85fr)_minmax(0,1.2fr)] lg:gap-x-10">
          <div className="self-center">
            <RielDeCerca tramo={LARGA} lleva={riel.lleva} />
          </div>
          <ul className="flex flex-col justify-center gap-4">
            {riel.lleva.map((p) => (
              <li key={p.id} className="border-l-4 border-secondary pl-3 text-base leading-snug lg:text-[1.0625rem]">
                <strong className="block text-xl font-extrabold leading-tight tracking-tight">{p.nombre}</strong>
                {p.encuentra}
              </li>
            ))}
          </ul>
          <div className="contents lg:flex lg:flex-col lg:justify-center lg:gap-4">
            <div>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight">{quieta.cuando}</h3>
              <p className="mt-1 text-base leading-snug">{quieta.conviene}</p>
            </div>
            <div>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-secondary">{sobreRiel.cuando}</h3>
              <p className="mt-1 text-base leading-snug">
                {sobreRiel.conviene} {sobreRiel.comprueba}
              </p>
              <p className="mt-2 text-base font-bold leading-snug">{sobreRiel.limite}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-x-8 gap-y-3 lg:flex-row lg:items-center">
          <a
            href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(cotizar.mensaje)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {cotizar.boton}
          </a>
          <p className="text-base leading-snug lg:text-lg">{cotizar.manda}</p>
        </div>
        <div className="mt-5">
          <Dudas dudas={riel.pie} claro />
        </div>
      </div>
    </section>
  );
}
