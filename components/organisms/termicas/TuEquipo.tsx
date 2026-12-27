import { SITE_CONFIG } from "@/lib/constants";
import type { ClaveEquipoTermico, ServiceCamaras, ServiceRiel } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Dudas from "./Dudas";
import EligeEquipo from "./EligeEquipo";
import { CUADRO, CUADRO_BOTON, Etiquetas } from "./Escenas";

/**
 * TuEquipo
 * Ocho equipos: dónde se queda la cámara en cada uno, qué encuentra y qué
 * mandar para cotizar. `enBanda` solo llega si se ofrece la cámara sobre riel.
 */
export default function TuEquipo({ equipos, enBanda }: { equipos: ServiceCamaras["equipos"]; enBanda?: ServiceRiel["enBanda"] }) {
  const etiquetas = Object.fromEntries(
    equipos.grupos.flatMap((g) => g.equipos).map((e) => [e.id, <Etiquetas key={e.id} equipo={e.id} camara={e.rotuloCamara ?? equipos.rotuloCamara} hallazgo={e.rotuloHallazgo ?? equipos.rotuloHallazgo} />]),
  ) as Record<ClaveEquipoTermico, React.ReactNode>;
  return (
    <section id="tu-equipo" className="w-full scroll-mt-16 bg-[#eaf2f9] py-10 lg:py-12" aria-labelledby="cam-equipos">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="cam-equipos" titulo={equipos.titulo} resalte={equipos.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700">{equipos.texto}</p>
        <EligeEquipo grupos={equipos.grupos} etiquetas={etiquetas} cuadro={CUADRO} cuadroBoton={CUADRO_BOTON} whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`} rotulo={equipos.rotulo} enBanda={enBanda} />
        <div className="mt-6">
          <Dudas dudas={equipos.pie} />
        </div>
      </div>
    </section>
  );
}
