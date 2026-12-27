import type { ReactNode } from "react";
import { SITE_CONFIG } from "@/lib/constants";
import type { ClaveEquipoSensor, ServiceSensores } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Dudas from "../termicas/Dudas";
import EligeEquipo from "./EligeEquipo";
import EquipoConSensores, { IconoEquipo } from "./equipos";

/** Los seis equipos, cada uno con sus sensores donde van, donde no, y lo que hay que mandar para cotizar. */
export default function TuEquipo({ equipos }: { equipos: ServiceSensores["equipos"] }) {
  const { lista } = equipos;
  const por = (dibuja: (id: ClaveEquipoSensor, nombre: string) => ReactNode) => Object.fromEntries(lista.map((e) => [e.id, dibuja(e.id, e.nombre)])) as Record<ClaveEquipoSensor, ReactNode>;
  return (
    <section id="tu-equipo" className="w-full scroll-mt-16 bg-[#eaf2f9] py-10" aria-labelledby="sv-equipos">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="sv-equipos" titulo={equipos.titulo} resalte={equipos.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{equipos.texto}</p>
        <EligeEquipo
          equipos={equipos}
          iconos={por((id) => <IconoEquipo id={id} className="h-auto w-full max-w-[6rem] lg:max-w-[8rem]" />)}
          dibujos={por((id, nombre) => <EquipoConSensores id={id} titulo={`${nombre} con sus sensores de vibración`} />)}
          whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`}
        />
        <div className="mt-5">
          <Dudas dudas={equipos.pie} />
        </div>
      </div>
    </section>
  );
}
