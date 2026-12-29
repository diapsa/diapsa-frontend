import type { ServiceAcusticos, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import Cambio from "./Cambio";
import { Pastilla } from "./controles";
import Junta from "./Junta";

/** Sin JavaScript no hay botones ni sonido: las dos respuestas se leen completas y el año queda en marzo. */
const SIN_JS = ".au-js{display:none!important}.au-todo{display:block!important;margin-bottom:1rem}.au-sin{display:block!important}";

/**
 * CuerpoAcusticos
 * Sensores Acústicos contada desde el problema de quien depende de un
 * transformador: si se apaga, se para todo; entre prueba y prueba no sabe cómo
 * está; y cuando algo cambia, tiene que decidir y justificarlo. Lo que oye el
 * sensor sale una sola vez, como prueba. Lo técnico va en las preguntas.
 */
export default function CuerpoAcusticos({ service, acusticos }: { service: Servicio; acusticos: ServiceAcusticos }) {
  const { sonido, cambio } = acusticos;
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={acusticos.apertura} />
      <Cambio cambio={cambio} />
      <Junta junta={acusticos.junta} meses={cambio.meses} sonido={sonido} />
      <div data-despeja className="[&_h2]:text-balance [&_p:empty]:hidden">
        <Cierre cierre={acusticos.cierre} faq={service.faq ?? []} />
      </div>
      <Pastilla textos={sonido} />
    </>
  );
}
