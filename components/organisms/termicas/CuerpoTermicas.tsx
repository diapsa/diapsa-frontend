import type { ServiceCamaras, Servicio } from "@/types/servicio";
import Alerta from "./Alerta";
import Apertura from "./Apertura";
import Cierre from "./Cierre";
import { SurtidoTermicas } from "./Escenas";
import FallaOCalor from "./FallaOCalor";
import QuietaOSobreRiel from "./QuietaOSobreRiel";
import TuEquipo from "./TuEquipo";

/**
 * CuerpoTermicas
 * Cámaras Térmicas Fijas contada como una sola historia: la ronda se va y algo
 * se calienta, qué equipo lo justifica, cámara quieta o sobre riel, cómo se
 * distingue una falla de una tarde de calor y qué dice la alerta. Todo lo del
 * riel depende de `camaras.riel`; sin ese dato la página se lee completa.
 */
export default function CuerpoTermicas({ service, camaras }: { service: Servicio; camaras: ServiceCamaras }) {
  return (
    <>
      <Apertura service={service} apertura={camaras.apertura} riel={camaras.riel?.enApertura} />
      <SurtidoTermicas />
      <TuEquipo equipos={camaras.equipos} enBanda={camaras.riel?.enBanda} />
      {camaras.riel && <QuietaOSobreRiel riel={camaras.riel} />}
      <FallaOCalor falla={camaras.falla} enBanda={camaras.riel?.enFalla} />
      <Alerta alerta={camaras.alerta} mostrarClientes={service.mostrarClientes} />
      {service.faq && <Cierre cierre={camaras.cierre} faq={service.faq} cambio={camaras.riel?.enCierre} />}
    </>
  );
}
