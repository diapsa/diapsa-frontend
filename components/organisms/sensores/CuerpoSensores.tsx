import type { ServiceSensores, Servicio } from "@/types/servicio";
import Apertura from "./Apertura";
import Caso from "./Caso";
import Cierre from "./Cierre";
import DespejaEsquina from "./DespejaEsquina";
import { SurtidoEquipos } from "./equipos";
import Limite from "./Limite";
import Oferta from "./Oferta";
import TuEquipo from "./TuEquipo";

/**
 * CuerpoSensores
 * Sensores de Vibración contada con una máquina y una semana: seis alarmas y
 * ninguna es la falla, mover el límite no lo arregla y configurarlo sí. Eso, y
 * lo demás que no cabe en la caja, es la oferta. Luego quien lee elige su
 * equipo, ve un caso real y cotiza.
 */
export default function CuerpoSensores({ service, sensores }: { service: Servicio; sensores: ServiceSensores }) {
  return (
    <>
      <SurtidoEquipos />
      <DespejaEsquina />
      <Apertura service={service} apertura={sensores.apertura} />
      <Limite limite={sensores.limite} equipo={sensores.apertura.equipo} />
      <Oferta oferta={sensores.oferta} equipo={sensores.apertura.equipo} rotulo={sensores.apertura.rotulo} />
      <TuEquipo equipos={sensores.equipos} />
      {service.tendenciaIntervencion && <Caso caso={sensores.caso} tendencia={service.tendenciaIntervencion} mostrarClientes={service.mostrarClientes} />}
      <Cierre cierre={sensores.cierre} faq={service.faq ?? []} />
    </>
  );
}
