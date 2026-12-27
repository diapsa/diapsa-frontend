import Image from "next/image";
import type { ServiceTierras } from "@/types/servicio";
import Dudas from "../termicas/Dudas";
import { CARRIL, DibujoCaida, Pantalla } from "./caida";
import MueveEstaca from "./MueveEstaca";

/**
 * Medicion
 * El registro B, medido. Quien lee mueve la estaca y ve por qué una sola
 * lectura puede salir falsa.
 */
export default function Medicion({ medicion }: { medicion: ServiceTierras["medicion"] }) {
  const { titulo, resalte, texto, control, lecturas, rotulo, rotulos, pantalla, foto } = medicion;
  return (
    <section id="medicion" className="w-full scroll-mt-16 overflow-hidden bg-primary py-10 text-white lg:py-12" aria-labelledby="tf-medicion">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <MueveEstaca
          medicion={{ titulo, resalte, texto, control, lecturas, rotulo }}
          carril={CARRIL}
          ancho={<DibujoCaida formato="ancho" rotulos={rotulos} pantalla={pantalla} />}
          alto={<DibujoCaida formato="alto" rotulos={rotulos} pantalla={pantalla} />}
          pantalla={<Pantalla rotulos={rotulos} pantalla={pantalla} />}
        />
        <div className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start">
          <figure className="flex items-center gap-4 lg:block">
            <Image src={foto.src} alt={foto.alt} width={416} height={229} sizes="208px" className="h-auto w-[10.5rem] shrink-0 lg:w-full" />
            <figcaption className="text-sm font-semibold leading-snug lg:mt-2">{foto.pie}</figcaption>
          </figure>
          <div>
            <Dudas dudas={medicion.ideas} claro />
            <p className="mt-5 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{medicion.puente}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
